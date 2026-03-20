import React, {
  createContext,
  useState,
  useEffect,
  useContext,
  ReactNode,
  useRef,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppState, AppStateStatus, Alert } from 'react-native';
import { Printer, ConnectionStatus, PrinterStatus, getPrintStatus } from '../types';
import {
  initializeNotifications,
  sendPrintCompleteNotification,
} from '../utils/NotificationUtils';

interface PrinterConnectionsContextType {
  printers: Printer[];
  addPrinter: (printerName: string, ipAddress: string) => void;
  removePrinter: (id: string) => void;
  reconnectAll: () => void;
  sendCommand: (printerId: string, command: any) => void;
}

const PrinterConnectionsContext = createContext<
  PrinterConnectionsContextType | undefined
>(undefined);

// A simple ID generator to avoid external dependencies.
const generateId = () => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

const CONNECTION_TIMEOUT = 3000; // 3 seconds
const STATUS_UPDATE_INTERVAL = 31000; // 30 seconds

// Helper function to get readable command names
const getCommandName = (cmdCode: number): string => {
  switch (cmdCode) {
    case 129:
      return 'Pause Print';
    case 130:
      return 'Stop Print';
    case 131:
      return 'Resume Print';
    case 386:
      return 'Enable Video';
    case 403:
      return 'Change Setting';
    default:
      return `Command ${cmdCode}`;
  }
};

export const PrinterConnectionsProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const [printers, setPrinters] = useState<Printer[]>([]);
  const webSocketsRef = useRef<{ [key: string]: WebSocket }>({});
  const statusTimersRef = useRef<{ [key: string]: NodeJS.Timeout }>({});
  const printersRef = useRef<Printer[]>([]);
  const appStateRef = useRef<AppStateStatus>(AppState.currentState);
  const pendingCommandsRef = useRef<{
    [key: string]: { command: string; timestamp: number };
  }>({});

  useEffect(() => {
    const loadPrinters = async () => {
      try {
        const savedPrintersJSON = await AsyncStorage.getItem('printers');
        console.log('savedPrintersJSON', savedPrintersJSON);
        if (savedPrintersJSON) {
          const savedPrinters = JSON.parse(savedPrintersJSON);
          const loadedPrinters = savedPrinters.map(
            (p: Omit<Printer, 'connectionStatus'>) => ({
              ...p,
              connectionStatus: 'disconnected' as ConnectionStatus,
            })
          );
          setPrinters(loadedPrinters);
          printersRef.current = loadedPrinters;
          console.log('loadedPrinters', loadedPrinters);
          loadedPrinters.forEach((p: Printer) => connectToPrinter(p));
        }
      } catch (e) {
        console.error('Failed to load printers from storage', e);
      }
    };

    loadPrinters();
    initializeNotifications();

    return () => {
      Object.values(webSocketsRef.current).forEach(ws => ws.close());
      Object.values(statusTimersRef.current).forEach(timer =>
        clearInterval(timer)
      );
    };
  }, []);

  // Handle app state changes (background/foreground)
  useEffect(() => {
    const handleAppStateChange = (nextAppState: AppStateStatus) => {
      console.log(
        'App state changed from',
        appStateRef.current,
        'to',
        nextAppState
      );

      if (
        appStateRef.current.match(/inactive|background/) &&
        nextAppState === 'active'
      ) {
        console.log(
          'App came to foreground, reconnecting disconnected printers...'
        );
        // Small delay to ensure app is fully active
        setTimeout(() => {
          reconnectDisconnectedPrinters();
        }, 1000);
      }

      appStateRef.current = nextAppState;
    };

    const subscription = AppState.addEventListener(
      'change',
      handleAppStateChange
    );

    return () => {
      subscription?.remove();
    };
  }, []);

  useEffect(() => {
    const savePrinters = async () => {
      try {
        const printersToSave = printers.map(
          ({ id, printerName, ipAddress }) => ({
            id,
            printerName,
            ipAddress,
          })
        );
        await AsyncStorage.setItem('printers', JSON.stringify(printersToSave));
      } catch (e) {
        console.error('Failed to save printers to storage', e);
      }
    };

    // Only save if printers state has been initialized from storage
    if (printers.length > 0) {
      savePrinters();
    }
  }, [printers]);

  const updatePrinterStatus = (
    id: string,
    connectionStatus: ConnectionStatus
  ) => {
    setPrinters(prevPrinters => {
      const updatedPrinters = prevPrinters.map(p =>
        p.id === id ? { ...p, connectionStatus } : p
      );
      printersRef.current = updatedPrinters;
      return updatedPrinters;
    });
  };

  const updatePrinterData = (id: string, status: PrinterStatus) => {
    // Check for print completion transition before updating state
    const prevPrinter = printersRef.current.find(p => p.id === id);
    if (prevPrinter?.status?.PrintInfo) {
      const prevStatus = getPrintStatus(prevPrinter.status.PrintInfo.Status);
      const newStatus = getPrintStatus(status.PrintInfo.Status);
      if (
        prevStatus !== 'completed' &&
        prevStatus !== 'idle' &&
        newStatus === 'completed'
      ) {
        sendPrintCompleteNotification(prevPrinter.printerName);
      }
    }

    setPrinters(prevPrinters => {
      const updatedPrinters = prevPrinters.map(p =>
        p.id === id ? { ...p, status, lastUpdate: Date.now() } : p
      );
      printersRef.current = updatedPrinters;
      return updatedPrinters;
    });
  };

  const updatePrinterVideoUrl = (id: string, videoUrl: string) => {
    setPrinters(prevPrinters => {
      const updatedPrinters = prevPrinters.map(p =>
        p.id === id ? { ...p, videoUrl } : p
      );
      printersRef.current = updatedPrinters;
      return updatedPrinters;
    });
  };

  const sendStatusRequest = (printer: Printer, ws?: WebSocket) => {
    console.log('Sending status request to printer', printer.printerName);
    const websocket = ws || webSocketsRef.current[printer.id];
    console.log('websocket', websocket);

    if (!websocket) {
      console.log(
        `No WebSocket found for ${printer.printerName}, stopping timer`
      );
      stopStatusTimer(printer.id);
      return;
    }

    if (websocket.readyState === WebSocket.OPEN) {
      const statusRequest = {
        Id: `${printer.printerName}-id-${Date.now()}`,
        Data: {
          Cmd: 0,
          Data: {},
          RequestID: `STATUS_REQUEST`,
          TimeStamp: Date.now(),
          MainboardID: '',
          From: 1,
        },
      };
      console.log(`Sending status request to ${printer.printerName}`);
      websocket.send(JSON.stringify(statusRequest));
    } else {
      console.log(
        `WebSocket not open for ${printer.printerName}, state: ${websocket.readyState}`
      );
      if (
        websocket.readyState === WebSocket.CLOSED ||
        websocket.readyState === WebSocket.CLOSING
      ) {
        console.log(
          `WebSocket closed for ${printer.printerName}, stopping timer`
        );
        stopStatusTimer(printer.id);
        updatePrinterStatus(printer.id, 'disconnected');
      }
    }
  };

  const startStatusTimer = (printer: Printer) => {
    console.log(
      `Starting status timer for ${printer.printerName} (${printer.id})`
    );

    // Clear any existing timer for this printer
    if (statusTimersRef.current[printer.id]) {
      console.log(`Clearing existing timer for ${printer.id}`);
      clearInterval(statusTimersRef.current[printer.id]);
    }

    // Start a new timer
    const timer = setInterval(() => {
      console.log(`Timer tick for ${printer.printerName}`);
      // Check if printer is still connected before sending - use ref to get current state
      const currentPrinter = printersRef.current.find(p => p.id === printer.id);
      console.log('Current printers from ref:', printersRef.current);
      if (currentPrinter && currentPrinter.connectionStatus === 'connected') {
        sendStatusRequest(printer);
      } else {
        console.log(
          `Printer ${printer.printerName} is not connected, stopping timer`
        );
        stopStatusTimer(printer.id);
      }
    }, STATUS_UPDATE_INTERVAL);

    console.log(`Created timer ${timer} for ${printer.id}`);
    statusTimersRef.current[printer.id] = timer;
    console.log(`Updated timers:`, Object.keys(statusTimersRef.current));
  };

  const stopStatusTimer = (printerId: string) => {
    console.log(`Attempting to stop status timer for printer ${printerId}`);
    console.log(`Current status timers:`, Object.keys(statusTimersRef.current));

    if (statusTimersRef.current[printerId]) {
      console.log(`Found timer for ${printerId}, clearing it`);
      clearInterval(statusTimersRef.current[printerId]);
      delete statusTimersRef.current[printerId];
      console.log(
        `Updated timers after removal:`,
        Object.keys(statusTimersRef.current)
      );
    } else {
      console.log(`No timer found for ${printerId}`);
    }
  };

  const connectToPrinter = (printer: Printer) => {
    // If a websocket for this printer already exists, close it before creating a new one.
    if (webSocketsRef.current[printer.id]) {
      webSocketsRef.current[printer.id].close();
    }

    updatePrinterStatus(printer.id, 'connecting');
    const ws = new WebSocket(`ws://${printer.ipAddress}/websocket`);

    const timeout = setTimeout(() => {
      console.log(`Connection to ${printer.printerName} timed out.`);
      updatePrinterStatus(printer.id, 'timeout');
      ws.close();
    }, CONNECTION_TIMEOUT);

    ws.onopen = () => {
      clearTimeout(timeout);
      console.log(`Connected to printer: ${printer.printerName}`);
      updatePrinterStatus(printer.id, 'connected');

      // Set initial lastUpdate when connected
      setPrinters(prevPrinters => {
        const updatedPrinters = prevPrinters.map(p =>
          p.id === printer.id ? { ...p, lastUpdate: Date.now() } : p
        );
        printersRef.current = updatedPrinters;
        return updatedPrinters;
      });

      // Send enable command
      const enableCommand = {
        Id: '',
        Data: {
          Cmd: 386,
          Data: {
            Enable: 1,
          },
          RequestID: 'ENABLE_VIDEO',
          MainboardID: '',
          TimeStamp: Date.now(),
          From: 1,
        },
      };
      console.log(
        `Sending enable command to ${printer.printerName}:`,
        enableCommand
      );
      ws.send(JSON.stringify(enableCommand));

      // Send initial status request using the ws instance directly
      sendStatusRequest(printer, ws);

      // Start periodic status updates
      startStatusTimer(printer);
    };

    ws.onmessage = event => {
      try {
        const data = JSON.parse(event.data);

        console.log('data', data);

        if (data.Status) {
          console.log(
            `Status update from ${printer.printerName}:`,
            data.Status
          );
          updatePrinterData(printer.id, data.Status);
        }

        // Check for ACK response
        if (
          data.Data &&
          data.Data.Data &&
          data.Data.Data.Ack === 0 &&
          data.Data.RequestID !== 'STATUS_REQUEST'
        ) {
          if (data.Data.Data.VideoUrl) {
            console.log('VideoUrl', data.Data.Data.VideoUrl);
            updatePrinterVideoUrl(printer.id, data.Data.Data.VideoUrl);
          }
          console.log(`ACK received from ${printer.printerName}`);
          // Send status request using the ws instance directly
          sendStatusRequest(printer, ws);
        }
        if (data.Data && data.Data.Data && data.Data.Data.Ack > 0) {
          console.log(`ACK non zero received from ${printer.printerName}`);
          const requestId = data.Data.RequestID;
          const commandName =
            pendingCommandsRef.current[requestId]?.command || 'Unknown command';

          // Remove from pending commands
          delete pendingCommandsRef.current[requestId];

          // Show alert to user
          Alert.alert(
            'Command Rejected',
            `The command "${commandName}" was not accepted. The manufacturer has blocked this command while printing.`,
            [{ text: 'OK' }]
          );
        }
      } catch (error) {
        console.log(
          `Error parsing message from ${printer.printerName}:`,
          error
        );
        console.log(`Raw message:`, event.data);
      }
    };

    ws.onerror = (error: unknown) => {
      clearTimeout(timeout);
      console.error(`error for ${printer.printerName}:`, error);
      if (
        error &&
        (error as Error).message === 'Software caused connection abort'
      ) {
        updatePrinterStatus(printer.id, 'disconnected');
      } else {
        updatePrinterStatus(printer.id, 'error');
      }
      stopStatusTimer(printer.id);
    };

    ws.onclose = event => {
      clearTimeout(timeout);
      console.log(
        `Disconnected from printer: ${printer.printerName}, code: ${event.code}, reason: ${event.reason}`
      );
      stopStatusTimer(printer.id);
      setPrinters(prev => {
        const printerToUpdate = prev.find(p => p.id === printer.id);
        if (
          printerToUpdate &&
          (printerToUpdate.connectionStatus === 'connected' ||
            printerToUpdate.connectionStatus === 'connecting')
        ) {
          const updatedPrinters = prev.map(p =>
            p.id === printer.id
              ? { ...p, connectionStatus: 'disconnected' as ConnectionStatus }
              : p
          );
          printersRef.current = updatedPrinters;
          return updatedPrinters;
        }
        return prev;
      });
    };

    webSocketsRef.current[printer.id] = ws;
  };

  const addPrinter = (printerName: string, ipAddress: string) => {
    const newPrinter: Printer = {
      id: generateId(),
      printerName,
      ipAddress,
      connectionStatus: 'connecting',
    };

    setPrinters(prevPrinters => {
      const existingPrinter = prevPrinters.find(p => p.ipAddress === ipAddress);
      if (existingPrinter) {
        // Maybe alert the user that the printer already exists
        console.log('printer already exists', existingPrinter);
        return prevPrinters;
      }
      const updatedPrinters = [...prevPrinters, newPrinter];
      printersRef.current = updatedPrinters;
      return updatedPrinters;
    });

    connectToPrinter(newPrinter);
  };

  const removePrinter = (id: string) => {
    const ws = webSocketsRef.current[id];
    if (ws) {
      ws.close();
      delete webSocketsRef.current[id];
    }
    stopStatusTimer(id);
    console.log('remove printer', id);
    setPrinters(prevPrinters => {
      const updatedPrinters = prevPrinters.filter(p => p.id !== id);
      printersRef.current = updatedPrinters;
      return updatedPrinters;
    });
    // Also remove from AsyncStorage
    AsyncStorage.getItem('printers').then(printersJSON => {
      if (printersJSON) {
        const printers = JSON.parse(printersJSON);
        const filteredPrinters = printers.filter((p: Printer) => p.id !== id);
        AsyncStorage.setItem('printers', JSON.stringify(filteredPrinters));
      }
    });
  };

  const sendCommand = (printerId: string, command: any) => {
    const ws = webSocketsRef.current[printerId];
    if (ws && ws.readyState === WebSocket.OPEN) {
      console.log(`Sending command to printer ${printerId}:`, command);

      // Track the command for ACK response
      const requestId = command.Data?.RequestID;
      if (requestId) {
        const commandName = getCommandName(command.Data?.Cmd);
        pendingCommandsRef.current[requestId] = {
          command: commandName,
          timestamp: Date.now(),
        };

        // Clean up old pending commands (older than 30 seconds)
        const now = Date.now();
        Object.keys(pendingCommandsRef.current).forEach(key => {
          if (now - pendingCommandsRef.current[key].timestamp > 30000) {
            delete pendingCommandsRef.current[key];
          }
        });
      }

      ws.send(JSON.stringify(command));
    } else {
      console.error(
        `Cannot send command: WebSocket not connected for printer ${printerId}`
      );
    }
  };

  const reconnectAll = () => {
    console.log('Reconnecting to all printers...');
    printers.forEach(connectToPrinter);
  };

  const reconnectDisconnectedPrinters = () => {
    console.log('Reconnecting only disconnected printers...');
    console.log(
      'Current printer statuses:',
      printersRef.current.map(p => `${p.printerName}: ${p.connectionStatus}`)
    );

    const disconnectedPrinters = printersRef.current.filter(
      p =>
        p.connectionStatus === 'disconnected' ||
        p.connectionStatus === 'error' ||
        p.connectionStatus === 'timeout'
    );

    if (disconnectedPrinters.length > 0) {
      console.log(
        `Found ${disconnectedPrinters.length} disconnected printers, reconnecting...`
      );
      disconnectedPrinters.forEach(printer => {
        console.log(
          `Attempting to reconnect to ${printer.printerName} (${printer.connectionStatus})`
        );
        connectToPrinter(printer);
      });
    } else {
      console.log('All printers are connected, no need to reconnect');
    }
  };

  return (
    <PrinterConnectionsContext.Provider
      value={{ printers, addPrinter, removePrinter, reconnectAll, sendCommand }}
    >
      {children}
    </PrinterConnectionsContext.Provider>
  );
};

export const usePrinterConnections = () => {
  const context = useContext(PrinterConnectionsContext);
  if (context === undefined) {
    throw new Error(
      'usePrinterConnections must be used within a PrinterConnectionsProvider'
    );
  }
  return context;
};
