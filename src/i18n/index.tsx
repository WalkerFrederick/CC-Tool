import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type Language = 'de' | 'en' | 'fr' | 'uk' | 'ru' | 'zh' | 'es' | 'it';
export const languages: { code: Language; name: string }[] = [
  { code: 'de', name: 'Deutsch' },
  { code: 'en', name: 'English' },
  { code: 'fr', name: 'Français' },
  { code: 'uk', name: 'Українська' },
  { code: 'ru', name: 'Русский' },
  { code: 'zh', name: '简体中文' },
  { code: 'es', name: 'Español' },
  { code: 'it', name: 'Italiano' },
];

type Messages = Record<string, string>;
const en: Messages = {
  'Ein neuer Druck ist erst möglich, wenn der Drucker verbunden und bereit ist.':
    'A new print can only start when the printer is connected and ready.',
  'Keine Treffer': 'No matches',
  'Versuche einen anderen Suchbegriff.': 'Try another search term.',
  Gestartet: 'Started',
  Filament: 'Filament',
  'Nicht gemeldet': 'Not reported',
  'Erneut drucken': 'Print again',
  USB: 'USB',
  Zurück: 'Back',
  Einstellungen: 'Settings',
  Darstellung: 'Appearance',
  Systemeinstellung: 'System setting',
  Hell: 'Light',
  Dunkel: 'Dark',
  Sprache: 'Language',
  'Lokal verbunden': 'Local connection',
  'Die App verbindet sich direkt mit deinem Drucker im WLAN. Heruntergeladene Timelapses bleiben im App-Speicher und können über „Teilen“ exportiert werden. Beim Deinstallieren werden diese lokalen Kopien entfernt.':
    'The app connects directly to your printer over Wi-Fi. Downloaded timelapses stay in app storage and can be exported with Share. Uninstalling removes these local copies.',
  'CC-Tool Quellprojekt & Lizenz': 'CC-Tool source project & license',
  'Weiterentwicklung von CC-Tool (MIT). Protokollreferenzen:':
    'Built on CC-Tool (MIT). Protocol references:',
  'Deine Werkstatt.': 'Your workshop.',
  'Alles für deinen nächsten Druck. Direkt im WLAN.':
    'Everything for your next print. Directly over Wi-Fi.',
  'Von der Datei\nzum fertigen Druck.': 'From file\nto finished print.',
  'Dateien · Drucke · Timelapses': 'Files · Prints · Timelapses',
  'Deine Drucker': 'Your printers',
  'Drucker hinzufügen': 'Add printer',
  'Dein Drucker fehlt noch': 'No printer connected',
  'Verbinde deinen Centauri Carbon über seine IP-Adresse. Dein Handy und Drucker müssen im selben Netzwerk sein.':
    'Connect your Centauri Carbon using its IP address. Your phone and printer must be on the same network.',
  Bauraum: 'Chamber',
  Offline: 'Offline',
  'Verbindet …': 'Connecting …',
  'Drucker verbinden': 'Connect printer',
  'Dein Centauri Carbon und dein Handy müssen im selben WLAN sein.':
    'Your Centauri Carbon and phone must be on the same Wi-Fi network.',
  'Name in der App': 'Name in app',
  Druckername: 'Printer name',
  'IP-Adresse': 'IP address',
  'Die IP-Adresse findest du am Drucker unter Einstellungen → Netzwerk. Bei Bedarf kannst du einen Port ergänzen, zum Beispiel :3030.':
    'Find the IP address on the printer under Settings → Network. You can add a port if needed, for example :3030.',
  Verbinden: 'Connect',
  Übersicht: 'Overview',
  Dateien: 'Files',
  Verlauf: 'History',
  Timelapses: 'Timelapses',
  Aktualisieren: 'Refresh',
  'Keine Live-Verbindung. Gespeicherte Videos bleiben verfügbar.':
    'No live connection. Saved videos remain available.',
  'Neu verbinden': 'Reconnect',
  'Anfrage läuft …': 'Request in progress …',
  'läuft …': 'in progress …',
  Pausieren: 'Pause',
  Fortsetzen: 'Resume',
  Abbrechen: 'Cancel',
  'Druck abbrechen?': 'Cancel print?',
  'Der aktuelle Druck wird beendet.': 'The current print will be stopped.',
  Weiterdrucken: 'Keep printing',
  Druckabbruch: 'Print cancellation',
  'Live-Kamera': 'Live camera',
  'Live-Kamera aktivieren': 'Enable live camera',
  'Kamera aus · spart Bandbreite. Die Steuerung bleibt verfügbar.':
    'Camera off · saves bandwidth. Controls remain available.',
  'Drucker offline': 'Printer offline',
  'Kamera wird verbunden …': 'Connecting camera …',
  'Kamerabild im Vollbild öffnen': 'Open camera fullscreen',
  Bauraumbeleuchtung: 'Chamber light',
  Vollbild: 'Fullscreen',
  'Vollbild schließen': 'Close fullscreen',
  Ein: 'On',
  Aus: 'Off',
  Temperaturen: 'Temperatures',
  Düse: 'Nozzle',
  Druckbett: 'Print bed',
  Ziel: 'Target',
  Ändern: 'Change',
  Sensor: 'Sensor',
  Steuerung: 'Controls',
  Druckgeschwindigkeit: 'Print speed',
  Modelllüfter: 'Model fan',
  Zusatzlüfter: 'Auxiliary fan',
  Bauraumlüfter: 'Chamber fan',
  'Die Timelapse-Aufnahme stellst du vor dem Start in den Druckoptionen ein.':
    'Enable timelapse recording in print options before starting.',
  Druckerinformationen: 'Printer information',
  Modell: 'Model',
  Firmware: 'Firmware',
  'Freier Speicher': 'Free storage',
  'Neuer Druckername': 'New printer name',
  'Am Drucker umbenennen': 'Rename on printer',
  'Name am Drucker geändert.': 'Printer renamed.',
  'Drucker entfernen': 'Remove printer',
  'Drucker entfernen?': 'Remove printer?',
  'Nur die Verbindung wird aus der App entfernt. Dateien bleiben auf dem Drucker.':
    'Only the connection is removed from the app. Files remain on the printer.',
  Entfernen: 'Remove',
  Behalten: 'Keep',
  'Deine letzten Drucke': 'Your recent prints',
  'Momente in Bewegung': 'Moments in motion',
  'Dateiname suchen …': 'Search filenames …',
  'Druckname suchen …': 'Search prints …',
  Intern: 'Internal',
  'Neueste ↓': 'Newest ↓',
  'Ordner öffnen': 'Open folder',
  Druckoptionen: 'Print options',
  Alle: 'All',
  Abgeschlossen: 'Completed',
  Abgebrochen: 'Cancelled',
  Fehlgeschlagen: 'Failed',
  'Dateien werden geladen': 'Loading files',
  'Dateien nicht erreichbar': 'Files unavailable',
  'Noch keine Dateien': 'No files yet',
  'G-Code-Dateien auf diesem Speicher erscheinen hier.':
    'G-code files on this storage appear here.',
  'Druckdetails werden geladen': 'Loading print details',
  'Verlauf nicht erreichbar': 'History unavailable',
  'Keine Drucke gefunden': 'No prints found',
  'Abgeschlossene und abgebrochene Drucke erscheinen hier mit ihren Details.':
    'Completed and cancelled prints appear here with details.',
  'Noch keine Timelapses': 'No timelapses yet',
  'Timelapses werden geladen': 'Loading timelapses',
  'Aktiviere „Timelapse aufnehmen“ im Druckdialog. Fertige Videos kannst du hier ansehen und offline speichern.':
    'Enable “Record timelapse” in print setup. Finished videos can be watched and saved offline here.',
  Ansehen: 'Watch',
  Teilen: 'Share',
  Herunterladen: 'Download',
  'Offline gespeichert': 'Saved offline',
  'Offline verfügbar': 'Available offline',
  'Der Drucker erstellt das Video noch. Aktualisiere die Liste später.':
    'The printer is still creating the video. Refresh later.',
  'Für diesen Druck steht aktuell kein Video zum Download bereit.':
    'No video is currently available for this print.',
  'Download abbrechen': 'Cancel download',
  Druckdetails: 'Print details',
  Druckdauer: 'Print duration',
  Schichten: 'Layers',
  'Zur Timelapse': 'Open timelapse',
  'Originaldatei wird geprüft …': 'Checking original file …',
  'Datei nicht mehr vorhanden': 'File no longer available',
  'Die Originaldatei muss zuerst wieder auf den Drucker übertragen werden.':
    'The original file must be transferred to the printer again first.',
  'Wiedergabe und Vollbild steuerst du direkt im Videoplayer.':
    'Use the video player controls for playback and fullscreen.',
  Schließen: 'Close',
  'Druck vorbereiten': 'Prepare print',
  DATEIGRÖSSE: 'FILE SIZE',
  SCHICHTEN: 'LAYERS',
  DRUCKZEIT: 'PRINT TIME',
  'Automatische Nivellierung': 'Automatic leveling',
  'Druckbett vor dem Start vermessen.':
    'Measure the print bed before starting.',
  'Timelapse aufnehmen': 'Record timelapse',
  'Nach dem Druck unter Timelapses ansehen.':
    'Watch it under Timelapses after printing.',
  Startschicht: 'Start layer',
  '0 startet den vollständigen Druck. Andere Werte sind für die gezielte Wiederaufnahme.':
    '0 starts the full print. Other values resume at a specific layer.',
  'Druckplatte: aktuelle Druckereinstellung wird übernommen.':
    'Build plate: the current printer setting is used.',
  'Druck starten': 'Start print',
  'Warte auf Bestätigung …': 'Waiting for confirmation …',
  'Druck starten?': 'Start print?',
  'Druckbett frei und Filament eingelegt?':
    'Is the print bed clear and filament loaded?',
  'Video wird geladen …': 'Loading video …',
  'Video kann nicht abgespielt werden. Versuche es über „Herunterladen“.':
    'Video cannot be played. Try Download.',
  'Suche löschen': 'Clear search',
  'Erneut laden': 'Retry',
  Übernehmen: 'Apply',
  Zielwert: 'Target value',
  'Ungültiger Wert': 'Invalid value',
  'Einstellung bestätigt.': 'Setting confirmed.',
  'Datum nicht verfügbar': 'Date unavailable',
  Bereit: 'Ready',
  Druckt: 'Printing',
  Pausiert: 'Paused',
  Gestoppt: 'Stopped',
  Fertig: 'Complete',
  Vorbereitung: 'Preparing',
  Unbekannt: 'Unknown',
  'Nicht aufgenommen': 'Not recorded',
  'Video gelöscht': 'Video deleted',
  'Wird erstellt': 'Creating',
  'Erstellung fehlgeschlagen': 'Creation failed',
  'Status unbekannt': 'Unknown status',
  Referenzfahrt: 'Homing',
  'Wird pausiert': 'Pausing',
  'Wird gestoppt': 'Stopping',
  'Datei wird geprüft': 'Checking file',
  Druckerprüfung: 'Printer check',
  'Wird fortgesetzt': 'Resuming',
  Druckerfehler: 'Printer error',
  Bettnivellierung: 'Bed leveling',
  Aufheizen: 'Heating',
  Resonanztest: 'Resonance test',
  'Druck startet': 'Starting print',
  'Nivellierung abgeschlossen': 'Leveling complete',
  Aufgeheizt: 'Heated',
  'Referenzfahrt abgeschlossen': 'Homing complete',
  'Resonanztest abgeschlossen': 'Resonance test complete',
  'Status wird geladen': 'Loading status',
};

Object.assign(en, {
  'IP-Adresse oder Hostname': 'IP address or hostname',
  'Zur Druckerliste': 'Back to printer list',
  'Drucker nicht gefunden': 'Printer not found',
  'Bitte zur Druckerliste zurückgehen.': 'Please return to the printer list.',
  Löschen: 'Delete',
  'Datei löschen?': 'Delete file?',
  'Datei gelöscht.': 'File deleted.',
  'Anfrage fehlgeschlagen': 'Request failed',
  'Speichern fehlgeschlagen': 'Save failed',
  'Druckerliste nicht lesbar': 'Printer list unreadable',
  'Bitte den Drucker erneut hinzufügen.': 'Please add the printer again.',
  'Dieses Video ist bereits offline gespeichert.':
    'This video is already saved offline.',
  'Download abgebrochen.': 'Download cancelled.',
  'Der Download enthält keine Videodaten.':
    'The download contains no video data.',
  'Der Drucker hat kein Video zurückgegeben.': 'The printer returned no video.',
  'Teilen ist auf diesem Gerät nicht verfügbar.':
    'Sharing is unavailable on this device.',
  'Druckauftrag bestätigt.': 'Print job confirmed.',
  'Kamera nicht erreichbar. Bitte erneut einschalten.':
    'Camera unavailable. Turn it off and on again.',
  'Kamera nicht erreichbar. Aus- und Einschalten versucht es erneut.':
    'Camera unavailable. Toggle it off and on to retry.',
  'Kamera nicht erreichbar. Bitte schließen und erneut öffnen.':
    'Camera unavailable. Close and reopen it.',
  'Keine Kamera-Adresse vom Drucker erhalten.':
    'No camera address received from the printer.',
  'Die Kamera hat einen Fehler gemeldet.': 'The camera reported an error.',
  'Der Drucker meldet keinen Videopfad für diesen Druck.':
    'The printer reports no video path for this print.',
  'Der Drucker konnte das Video nicht freigeben. Bitte später erneut versuchen.':
    'The printer could not release the video. Try again later.',
  'Die Video-Adresse wird nicht unterstützt.':
    'The video address is not supported.',
  'Video offline in der App gespeichert. Über „Teilen“ kannst du es exportieren.':
    'Video saved offline in the app. Use Share to export it.',
  'Die aktuell gedruckte Datei kann nicht gelöscht werden.':
    'The file currently being printed cannot be deleted.',
  'Der Drucker ist inzwischen beschäftigt. Bitte den aktuellen Druck prüfen.':
    'The printer is now busy. Check the current print.',
  'Bitte eine druckbare G-Code-Datei auswählen.':
    'Select a printable G-code file.',
  'Die Startschicht muss zwischen 0 und der letzten Schicht liegen.':
    'The start layer must be between 0 and the final layer.',
  'Der Drucker hat keine lesbare Dateiliste geliefert. Bitte erneut laden.':
    'The printer returned no readable file list. Reload it.',
  'Der Drucker hat keinen lesbaren Verlauf geliefert.':
    'The printer returned no readable history.',
  'Druckdetails konnten nicht gelesen werden.':
    'Print details could not be read.',
  'Drucker offline. Bitte im selben WLAN verbinden und erneut versuchen.':
    'Printer offline. Connect to the same Wi-Fi and try again.',
  'Keine Bestätigung vom Drucker. Der Befehl könnte angekommen sein. Bitte den Druckerstatus prüfen, bevor du erneut sendest.':
    'No confirmation from the printer. The command may have arrived. Check printer status before trying again.',
  'Der Drucker antwortet nicht auf diese Anfrage. Bitte erneut laden.':
    'The printer is not responding. Reload and try again.',
  'Die Verbindung wurde unterbrochen.': 'The connection was interrupted.',
  'Verbindung wird neu aufgebaut.': 'Reconnecting.',
  'Datei nicht gefunden. Bitte die Dateiliste aktualisieren.':
    'File not found. Refresh the file list.',
  'Netzwerkfehler. Bitte die Druckerverbindung prüfen.':
    'Network error. Check the printer connection.',
  'Die Verbindung zum Drucker wurde getrennt.':
    'The printer connection was closed.',
  'Verbindung beendet.': 'Connection ended.',
  'Bitte eine gültige IP-Adresse oder einen Hostnamen eingeben.':
    'Enter a valid IP address or hostname.',
  'Dieser Drucker ist bereits gespeichert.': 'This printer is already saved.',
  'Drucker entfernt.': 'Printer removed.',
  'Die Druckerliste konnte nicht gespeichert werden.':
    'The printer list could not be saved.',
  'Bildschirmdrehung konnte nicht aktiviert werden.':
    'Screen rotation could not be enabled.',
  'Das Video konnte nicht gespeichert werden. Bitte die Verbindung und den freien Speicher prüfen und erneut versuchen.':
    'The video could not be saved. Check the connection and available storage, then try again.',
  'So findest du die IP-Adresse deines Druckers':
    'How to find your printer’s IP address',
  'Öffne am Centauri Carbon die Einstellungen und anschließend oben den Bereich Netzwerk. Dort wird die IP-Adresse angezeigt.':
    'On the Centauri Carbon, open Settings and then Network at the top. The IP address is shown there.',
  'Telefon und Drucker müssen mit demselben WLAN verbunden sein.':
    'Your phone and printer must be connected to the same Wi-Fi network.',
  'Drucker hinzufügen': 'Add printer',
  'Zielwert von': 'Target from',
  bis: 'to',
  'Offline gespeichert ·': 'Saved offline ·',
  '· Timelapse:': '· Timelapse:',
  '. 0 schaltet die Heizung aus.': '. 0 turns the heater off.',
});

const fr: Messages = {
  Zurück: 'Retour',
  Einstellungen: 'Paramètres',
  Darstellung: 'Apparence',
  Systemeinstellung: 'Système',
  Hell: 'Clair',
  Dunkel: 'Sombre',
  Sprache: 'Langue',
  'Deine Werkstatt.': 'Votre atelier.',
  'Deine Drucker': 'Vos imprimantes',
  'Drucker hinzufügen': 'Ajouter une imprimante',
  Übersicht: 'Aperçu',
  Dateien: 'Fichiers',
  Verlauf: 'Historique',
  Timelapses: 'Timelapses',
  Aktualisieren: 'Actualiser',
  'Live-Kamera': 'Caméra en direct',
  Bauraumbeleuchtung: 'Éclairage de la chambre',
  Vollbild: 'Plein écran',
  'Vollbild schließen': 'Fermer le plein écran',
  Temperaturen: 'Températures',
  Düse: 'Buse',
  Druckbett: 'Plateau',
  Bauraum: 'Chambre',
  Steuerung: 'Commandes',
  Druckgeschwindigkeit: 'Vitesse d’impression',
  Modelllüfter: 'Ventilateur modèle',
  Zusatzlüfter: 'Ventilateur auxiliaire',
  Bauraumlüfter: 'Ventilateur chambre',
  Ein: 'Activé',
  Aus: 'Désactivé',
  Ansehen: 'Regarder',
  Teilen: 'Partager',
  Herunterladen: 'Télécharger',
  Schließen: 'Fermer',
  Abbrechen: 'Annuler',
  Druckoptionen: 'Options d’impression',
  'Druck starten': 'Lancer l’impression',
  'Automatische Nivellierung': 'Nivellement automatique',
  'Timelapse aufnehmen': 'Enregistrer un timelapse',
  Startschicht: 'Couche de départ',
  Bereit: 'Prêt',
  Druckt: 'Impression',
  Pausiert: 'En pause',
  Offline: 'Hors ligne',
  Verbinden: 'Connecter',
  'Alles für deinen nächsten Druck. Direkt im WLAN.':
    'Tout pour votre prochaine impression, directement en Wi-Fi.',
  'Von der Datei\nzum fertigen Druck.': 'Du fichier\nà l’impression terminée.',
  'Dateien · Drucke · Timelapses': 'Fichiers · Impressions · Timelapses',
  'Drucker verbinden': 'Connecter l’imprimante',
  'Dein Centauri Carbon und dein Handy müssen im selben WLAN sein.':
    'Votre imprimante et votre téléphone doivent être sur le même réseau Wi-Fi.',
  'Name in der App': 'Nom dans l’application',
  'IP-Adresse oder Hostname': 'Adresse IP ou nom d’hôte',
  'Lokal verbunden': 'Connexion locale',
  'Kamera aus · spart Bandbreite. Die Steuerung bleibt verfügbar.':
    'Caméra désactivée · économise la bande passante. Les commandes restent disponibles.',
  'Kamera wird verbunden …': 'Connexion de la caméra…',
  'Drucker offline': 'Imprimante hors ligne',
  'Druck vorbereiten': 'Préparer l’impression',
  'Deine letzten Drucke': 'Vos dernières impressions',
  'Dateiname suchen …': 'Rechercher un fichier…',
  'Druckname suchen …': 'Rechercher une impression…',
  Intern: 'Interne',
  'Neueste ↓': 'Plus récentes ↓',
  'Ordner öffnen': 'Ouvrir le dossier',
  Schichten: 'Couches',
  'Keine Drucke gefunden': 'Aucune impression trouvée',
  'Noch keine Dateien': 'Aucun fichier',
  'Noch keine Timelapses': 'Aucun timelapse',
  'Erneut laden': 'Réessayer',
  Übernehmen: 'Appliquer',
  Löschen: 'Supprimer',
  Druckerinformationen: 'Informations imprimante',
  'Freier Speicher': 'Stockage libre',
};
const uk: Messages = {
  Zurück: 'Назад',
  Einstellungen: 'Налаштування',
  Darstellung: 'Вигляд',
  Systemeinstellung: 'Системна',
  Hell: 'Світла',
  Dunkel: 'Темна',
  Sprache: 'Мова',
  'Deine Werkstatt.': 'Ваша майстерня.',
  'Deine Drucker': 'Ваші принтери',
  'Drucker hinzufügen': 'Додати принтер',
  Übersicht: 'Огляд',
  Dateien: 'Файли',
  Verlauf: 'Історія',
  Timelapses: 'Таймлапси',
  Aktualisieren: 'Оновити',
  'Live-Kamera': 'Камера наживо',
  Bauraumbeleuchtung: 'Освітлення камери',
  Vollbild: 'На весь екран',
  'Vollbild schließen': 'Закрити',
  Temperaturen: 'Температури',
  Düse: 'Сопло',
  Druckbett: 'Стіл',
  Bauraum: 'Камера',
  Steuerung: 'Керування',
  Druckgeschwindigkeit: 'Швидкість друку',
  Modelllüfter: 'Вентилятор моделі',
  Zusatzlüfter: 'Допоміжний вентилятор',
  Bauraumlüfter: 'Вентилятор камери',
  Ein: 'Увімк.',
  Aus: 'Вимк.',
  Ansehen: 'Переглянути',
  Teilen: 'Поділитися',
  Herunterladen: 'Завантажити',
  Schließen: 'Закрити',
  Abbrechen: 'Скасувати',
  Druckoptionen: 'Параметри друку',
  'Druck starten': 'Почати друк',
  'Automatische Nivellierung': 'Автовирівнювання',
  'Timelapse aufnehmen': 'Записувати таймлапс',
  Startschicht: 'Початковий шар',
  Bereit: 'Готовий',
  Druckt: 'Друк',
  Pausiert: 'Призупинено',
  Offline: 'Офлайн',
  Verbinden: 'Підключити',
  'Alles für deinen nächsten Druck. Direkt im WLAN.':
    'Усе для наступного друку через Wi-Fi.',
  'Von der Datei\nzum fertigen Druck.': 'Від файлу\nдо готового друку.',
  'Dateien · Drucke · Timelapses': 'Файли · Друки · Таймлапси',
  'Drucker verbinden': 'Підключити принтер',
  'Dein Centauri Carbon und dein Handy müssen im selben WLAN sein.':
    'Принтер і телефон мають бути в одній мережі Wi-Fi.',
  'Name in der App': 'Назва в застосунку',
  'IP-Adresse oder Hostname': 'IP-адреса або ім’я хоста',
  'Lokal verbunden': 'Локальне підключення',
  'Kamera aus · spart Bandbreite. Die Steuerung bleibt verfügbar.':
    'Камеру вимкнено · керування доступне.',
  'Kamera wird verbunden …': 'Підключення камери…',
  'Drucker offline': 'Принтер офлайн',
  'Druck vorbereiten': 'Підготувати друк',
  'Deine letzten Drucke': 'Останні друки',
  'Dateiname suchen …': 'Пошук файлу…',
  'Druckname suchen …': 'Пошук друку…',
  Intern: 'Внутрішня',
  'Neueste ↓': 'Найновіші ↓',
  'Ordner öffnen': 'Відкрити папку',
  Schichten: 'Шари',
  'Keine Drucke gefunden': 'Друків не знайдено',
  'Noch keine Dateien': 'Файлів немає',
  'Noch keine Timelapses': 'Таймлапсів немає',
  'Erneut laden': 'Повторити',
  Übernehmen: 'Застосувати',
  Löschen: 'Видалити',
  Druckerinformationen: 'Інформація про принтер',
  'Freier Speicher': 'Вільне місце',
};
const ru: Messages = {
  Zurück: 'Назад',
  Einstellungen: 'Настройки',
  Darstellung: 'Оформление',
  Systemeinstellung: 'Системная',
  Hell: 'Светлая',
  Dunkel: 'Тёмная',
  Sprache: 'Язык',
  'Deine Werkstatt.': 'Ваша мастерская.',
  'Deine Drucker': 'Ваши принтеры',
  'Drucker hinzufügen': 'Добавить принтер',
  Übersicht: 'Обзор',
  Dateien: 'Файлы',
  Verlauf: 'История',
  Timelapses: 'Таймлапсы',
  Aktualisieren: 'Обновить',
  'Live-Kamera': 'Камера',
  Bauraumbeleuchtung: 'Освещение камеры',
  Vollbild: 'На весь экран',
  'Vollbild schließen': 'Закрыть',
  Temperaturen: 'Температуры',
  Düse: 'Сопло',
  Druckbett: 'Стол',
  Bauraum: 'Камера',
  Steuerung: 'Управление',
  Druckgeschwindigkeit: 'Скорость печати',
  Modelllüfter: 'Обдув модели',
  Zusatzlüfter: 'Доп. вентилятор',
  Bauraumlüfter: 'Вентилятор камеры',
  Ein: 'Вкл.',
  Aus: 'Выкл.',
  Ansehen: 'Смотреть',
  Teilen: 'Поделиться',
  Herunterladen: 'Скачать',
  Schließen: 'Закрыть',
  Abbrechen: 'Отмена',
  Druckoptionen: 'Параметры печати',
  'Druck starten': 'Начать печать',
  'Automatische Nivellierung': 'Автовыравнивание',
  'Timelapse aufnehmen': 'Записывать таймлапс',
  Startschicht: 'Начальный слой',
  Bereit: 'Готов',
  Druckt: 'Печать',
  Pausiert: 'Пауза',
  Offline: 'Офлайн',
  Verbinden: 'Подключить',
  'Alles für deinen nächsten Druck. Direkt im WLAN.':
    'Всё для следующей печати через Wi-Fi.',
  'Von der Datei\nzum fertigen Druck.': 'От файла\nдо готовой печати.',
  'Dateien · Drucke · Timelapses': 'Файлы · Печать · Таймлапсы',
  'Drucker verbinden': 'Подключить принтер',
  'Dein Centauri Carbon und dein Handy müssen im selben WLAN sein.':
    'Принтер и телефон должны быть в одной сети Wi-Fi.',
  'Name in der App': 'Имя в приложении',
  'IP-Adresse oder Hostname': 'IP-адрес или имя хоста',
  'Lokal verbunden': 'Локальное подключение',
  'Kamera aus · spart Bandbreite. Die Steuerung bleibt verfügbar.':
    'Камера выключена · управление доступно.',
  'Kamera wird verbunden …': 'Подключение камеры…',
  'Drucker offline': 'Принтер офлайн',
  'Druck vorbereiten': 'Подготовить печать',
  'Deine letzten Drucke': 'Последние задания',
  'Dateiname suchen …': 'Поиск файла…',
  'Druckname suchen …': 'Поиск задания…',
  Intern: 'Внутренняя',
  'Neueste ↓': 'Сначала новые ↓',
  'Ordner öffnen': 'Открыть папку',
  Schichten: 'Слои',
  'Keine Drucke gefunden': 'Задания не найдены',
  'Noch keine Dateien': 'Файлов нет',
  'Noch keine Timelapses': 'Таймлапсов нет',
  'Erneut laden': 'Повторить',
  Übernehmen: 'Применить',
  Löschen: 'Удалить',
  Druckerinformationen: 'Информация о принтере',
  'Freier Speicher': 'Свободное место',
};
const zh: Messages = {
  Zurück: '返回',
  Einstellungen: '设置',
  Darstellung: '外观',
  Systemeinstellung: '跟随系统',
  Hell: '浅色',
  Dunkel: '深色',
  Sprache: '语言',
  'Deine Werkstatt.': '你的工作室。',
  'Deine Drucker': '你的打印机',
  'Drucker hinzufügen': '添加打印机',
  Übersicht: '概览',
  Dateien: '文件',
  Verlauf: '历史',
  Timelapses: '延时摄影',
  Aktualisieren: '刷新',
  'Live-Kamera': '实时摄像头',
  Bauraumbeleuchtung: '腔体照明',
  Vollbild: '全屏',
  'Vollbild schließen': '关闭全屏',
  Temperaturen: '温度',
  Düse: '喷嘴',
  Druckbett: '热床',
  Bauraum: '腔体',
  Steuerung: '控制',
  Druckgeschwindigkeit: '打印速度',
  Modelllüfter: '模型风扇',
  Zusatzlüfter: '辅助风扇',
  Bauraumlüfter: '腔体风扇',
  Ein: '开',
  Aus: '关',
  Ansehen: '观看',
  Teilen: '分享',
  Herunterladen: '下载',
  Schließen: '关闭',
  Abbrechen: '取消',
  Druckoptionen: '打印选项',
  'Druck starten': '开始打印',
  'Automatische Nivellierung': '自动调平',
  'Timelapse aufnehmen': '录制延时摄影',
  Startschicht: '起始层',
  Bereit: '就绪',
  Druckt: '打印中',
  Pausiert: '已暂停',
  Offline: '离线',
  Verbinden: '连接',
  'Alles für deinen nächsten Druck. Direkt im WLAN.':
    '通过 Wi-Fi 完成下一次打印所需的一切。',
  'Von der Datei\nzum fertigen Druck.': '从文件\n到成品打印。',
  'Dateien · Drucke · Timelapses': '文件 · 打印 · 延时摄影',
  'Drucker verbinden': '连接打印机',
  'Dein Centauri Carbon und dein Handy müssen im selben WLAN sein.':
    '打印机和手机必须连接同一 Wi-Fi。',
  'Name in der App': '应用内名称',
  'IP-Adresse oder Hostname': 'IP 地址或主机名',
  'Lokal verbunden': '本地连接',
  'Kamera aus · spart Bandbreite. Die Steuerung bleibt verfügbar.':
    '摄像头已关闭，控制仍可使用。',
  'Kamera wird verbunden …': '正在连接摄像头…',
  'Drucker offline': '打印机离线',
  'Druck vorbereiten': '准备打印',
  'Deine letzten Drucke': '最近打印',
  'Dateiname suchen …': '搜索文件名…',
  'Druckname suchen …': '搜索打印任务…',
  Intern: '内部存储',
  'Neueste ↓': '最新 ↓',
  'Ordner öffnen': '打开文件夹',
  Schichten: '层',
  'Keine Drucke gefunden': '未找到打印记录',
  'Noch keine Dateien': '暂无文件',
  'Noch keine Timelapses': '暂无延时摄影',
  'Erneut laden': '重试',
  Übernehmen: '应用',
  Löschen: '删除',
  Druckerinformationen: '打印机信息',
  'Freier Speicher': '可用存储',
};
const es: Messages = {
  Zurück: 'Atrás',
  Einstellungen: 'Ajustes',
  Darstellung: 'Apariencia',
  Systemeinstellung: 'Sistema',
  Hell: 'Claro',
  Dunkel: 'Oscuro',
  Sprache: 'Idioma',
  'Deine Werkstatt.': 'Tu taller.',
  'Deine Drucker': 'Tus impresoras',
  'Drucker hinzufügen': 'Añadir impresora',
  Übersicht: 'Resumen',
  Dateien: 'Archivos',
  Verlauf: 'Historial',
  Timelapses: 'Timelapses',
  Aktualisieren: 'Actualizar',
  'Live-Kamera': 'Cámara en vivo',
  Bauraumbeleuchtung: 'Luz de la cámara',
  Vollbild: 'Pantalla completa',
  'Vollbild schließen': 'Cerrar pantalla completa',
  Temperaturen: 'Temperaturas',
  Düse: 'Boquilla',
  Druckbett: 'Cama',
  Bauraum: 'Cámara',
  Steuerung: 'Controles',
  Druckgeschwindigkeit: 'Velocidad de impresión',
  Modelllüfter: 'Ventilador de modelo',
  Zusatzlüfter: 'Ventilador auxiliar',
  Bauraumlüfter: 'Ventilador de cámara',
  Ein: 'Encendido',
  Aus: 'Apagado',
  Ansehen: 'Ver',
  Teilen: 'Compartir',
  Herunterladen: 'Descargar',
  Schließen: 'Cerrar',
  Abbrechen: 'Cancelar',
  Druckoptionen: 'Opciones de impresión',
  'Druck starten': 'Iniciar impresión',
  'Automatische Nivellierung': 'Nivelación automática',
  'Timelapse aufnehmen': 'Grabar timelapse',
  Startschicht: 'Capa inicial',
  Bereit: 'Lista',
  Druckt: 'Imprimiendo',
  Pausiert: 'En pausa',
  Offline: 'Sin conexión',
  Verbinden: 'Conectar',
  'Alles für deinen nächsten Druck. Direkt im WLAN.':
    'Todo para tu próxima impresión por Wi-Fi.',
  'Von der Datei\nzum fertigen Druck.':
    'Del archivo\na la impresión terminada.',
  'Dateien · Drucke · Timelapses': 'Archivos · Impresiones · Timelapses',
  'Drucker verbinden': 'Conectar impresora',
  'Dein Centauri Carbon und dein Handy müssen im selben WLAN sein.':
    'La impresora y el teléfono deben estar en la misma red Wi-Fi.',
  'Name in der App': 'Nombre en la aplicación',
  'IP-Adresse oder Hostname': 'Dirección IP o nombre de host',
  'Lokal verbunden': 'Conexión local',
  'Kamera aus · spart Bandbreite. Die Steuerung bleibt verfügbar.':
    'Cámara apagada · los controles siguen disponibles.',
  'Kamera wird verbunden …': 'Conectando cámara…',
  'Drucker offline': 'Impresora sin conexión',
  'Druck vorbereiten': 'Preparar impresión',
  'Deine letzten Drucke': 'Impresiones recientes',
  'Dateiname suchen …': 'Buscar archivo…',
  'Druckname suchen …': 'Buscar impresión…',
  Intern: 'Interno',
  'Neueste ↓': 'Más recientes ↓',
  'Ordner öffnen': 'Abrir carpeta',
  Schichten: 'Capas',
  'Keine Drucke gefunden': 'No se encontraron impresiones',
  'Noch keine Dateien': 'Aún no hay archivos',
  'Noch keine Timelapses': 'Aún no hay timelapses',
  'Erneut laden': 'Reintentar',
  Übernehmen: 'Aplicar',
  Löschen: 'Eliminar',
  Druckerinformationen: 'Información de la impresora',
  'Freier Speicher': 'Espacio libre',
};
const it: Messages = {
  Zurück: 'Indietro',
  Einstellungen: 'Impostazioni',
  Darstellung: 'Aspetto',
  Systemeinstellung: 'Sistema',
  Hell: 'Chiaro',
  Dunkel: 'Scuro',
  Sprache: 'Lingua',
  'Deine Werkstatt.': 'Il tuo laboratorio.',
  'Deine Drucker': 'Le tue stampanti',
  'Drucker hinzufügen': 'Aggiungi stampante',
  Übersicht: 'Panoramica',
  Dateien: 'File',
  Verlauf: 'Cronologia',
  Timelapses: 'Timelapse',
  Aktualisieren: 'Aggiorna',
  'Live-Kamera': 'Videocamera live',
  Bauraumbeleuchtung: 'Luce camera',
  Vollbild: 'Schermo intero',
  'Vollbild schließen': 'Chiudi schermo intero',
  Temperaturen: 'Temperature',
  Düse: 'Ugello',
  Druckbett: 'Piano',
  Bauraum: 'Camera',
  Steuerung: 'Controlli',
  Druckgeschwindigkeit: 'Velocità di stampa',
  Modelllüfter: 'Ventola modello',
  Zusatzlüfter: 'Ventola ausiliaria',
  Bauraumlüfter: 'Ventola camera',
  Ein: 'Acceso',
  Aus: 'Spento',
  Ansehen: 'Guarda',
  Teilen: 'Condividi',
  Herunterladen: 'Scarica',
  Schließen: 'Chiudi',
  Abbrechen: 'Annulla',
  Druckoptionen: 'Opzioni di stampa',
  'Druck starten': 'Avvia stampa',
  'Automatische Nivellierung': 'Livellamento automatico',
  'Timelapse aufnehmen': 'Registra timelapse',
  Startschicht: 'Layer iniziale',
  Bereit: 'Pronta',
  Druckt: 'Stampa',
  Pausiert: 'In pausa',
  Offline: 'Offline',
  Verbinden: 'Connetti',
  'Alles für deinen nächsten Druck. Direkt im WLAN.':
    'Tutto per la prossima stampa via Wi-Fi.',
  'Von der Datei\nzum fertigen Druck.': 'Dal file\nalla stampa finita.',
  'Dateien · Drucke · Timelapses': 'File · Stampe · Timelapse',
  'Drucker verbinden': 'Connetti stampante',
  'Dein Centauri Carbon und dein Handy müssen im selben WLAN sein.':
    'Stampante e telefono devono essere sulla stessa rete Wi-Fi.',
  'Name in der App': 'Nome nell’app',
  'IP-Adresse oder Hostname': 'Indirizzo IP o nome host',
  'Lokal verbunden': 'Connessione locale',
  'Kamera aus · spart Bandbreite. Die Steuerung bleibt verfügbar.':
    'Videocamera spenta · i controlli restano disponibili.',
  'Kamera wird verbunden …': 'Connessione videocamera…',
  'Drucker offline': 'Stampante offline',
  'Druck vorbereiten': 'Prepara stampa',
  'Deine letzten Drucke': 'Stampe recenti',
  'Dateiname suchen …': 'Cerca file…',
  'Druckname suchen …': 'Cerca stampa…',
  Intern: 'Interna',
  'Neueste ↓': 'Più recenti ↓',
  'Ordner öffnen': 'Apri cartella',
  Schichten: 'Layer',
  'Keine Drucke gefunden': 'Nessuna stampa trovata',
  'Noch keine Dateien': 'Nessun file',
  'Noch keine Timelapses': 'Nessun timelapse',
  'Erneut laden': 'Riprova',
  Übernehmen: 'Applica',
  Löschen: 'Elimina',
  Druckerinformationen: 'Informazioni stampante',
  'Freier Speicher': 'Spazio libero',
};

const dictionaries: Record<Language, Messages> = {
  de: {},
  en,
  fr,
  uk,
  ru,
  zh,
  es,
  it,
};
Object.assign(fr, {
  'Die App verbindet sich direkt mit deinem Drucker im WLAN. Heruntergeladene Timelapses bleiben im App-Speicher und können über „Teilen“ exportiert werden. Beim Deinstallieren werden diese lokalen Kopien entfernt.':
    'L’application se connecte directement à l’imprimante en Wi-Fi. Les timelapses téléchargés restent dans l’application et peuvent être exportés avec Partager. La désinstallation supprime ces copies.',
  'Druckbett vor dem Start vermessen.':
    'Mesurer le plateau avant le démarrage.',
  'Nach dem Druck unter Timelapses ansehen.':
    'À regarder dans Timelapses après l’impression.',
  '0 startet den vollständigen Druck. Andere Werte sind für die gezielte Wiederaufnahme.':
    '0 lance l’impression complète. Une autre valeur reprend à une couche précise.',
  'Druckplatte: aktuelle Druckereinstellung wird übernommen.':
    'Plateau : le réglage actuel de l’imprimante est utilisé.',
});
Object.assign(uk, {
  'Die App verbindet sich direkt mit deinem Drucker im WLAN. Heruntergeladene Timelapses bleiben im App-Speicher und können über „Teilen“ exportiert werden. Beim Deinstallieren werden diese lokalen Kopien entfernt.':
    'Застосунок підключається до принтера через Wi-Fi. Завантажені таймлапси зберігаються в застосунку й експортуються через «Поділитися». Видалення застосунку видалить ці копії.',
  'Druckbett vor dem Start vermessen.': 'Виміряти стіл перед запуском.',
  'Nach dem Druck unter Timelapses ansehen.':
    'Перегляньте в розділі таймлапсів після друку.',
  '0 startet den vollständigen Druck. Andere Werte sind für die gezielte Wiederaufnahme.':
    '0 запускає повний друк. Інше значення відновлює друк із певного шару.',
  'Druckplatte: aktuelle Druckereinstellung wird übernommen.':
    'Платформа: використовується поточне налаштування принтера.',
});
Object.assign(ru, {
  'Die App verbindet sich direkt mit deinem Drucker im WLAN. Heruntergeladene Timelapses bleiben im App-Speicher und können über „Teilen“ exportiert werden. Beim Deinstallieren werden diese lokalen Kopien entfernt.':
    'Приложение подключается к принтеру по Wi-Fi. Загруженные таймлапсы хранятся в приложении и экспортируются через «Поделиться». При удалении приложения копии удаляются.',
  'Druckbett vor dem Start vermessen.': 'Измерить стол перед запуском.',
  'Nach dem Druck unter Timelapses ansehen.':
    'Посмотрите в разделе таймлапсов после печати.',
  '0 startet den vollständigen Druck. Andere Werte sind für die gezielte Wiederaufnahme.':
    '0 запускает полную печать. Другое значение возобновляет печать с указанного слоя.',
  'Druckplatte: aktuelle Druckereinstellung wird übernommen.':
    'Платформа: используется текущая настройка принтера.',
});
Object.assign(zh, {
  'Die App verbindet sich direkt mit deinem Drucker im WLAN. Heruntergeladene Timelapses bleiben im App-Speicher und können über „Teilen“ exportiert werden. Beim Deinstallieren werden diese lokalen Kopien entfernt.':
    '应用通过 Wi-Fi 直接连接打印机。下载的延时摄影保存在应用中，可通过“分享”导出。卸载应用会删除这些副本。',
  'Druckbett vor dem Start vermessen.': '开始前测量打印平台。',
  'Nach dem Druck unter Timelapses ansehen.': '打印后可在延时摄影中观看。',
  '0 startet den vollständigen Druck. Andere Werte sind für die gezielte Wiederaufnahme.':
    '0 表示完整打印，其他值表示从指定层继续。',
  'Druckplatte: aktuelle Druckereinstellung wird übernommen.':
    '打印平台：使用打印机当前设置。',
});
Object.assign(es, {
  'Die App verbindet sich direkt mit deinem Drucker im WLAN. Heruntergeladene Timelapses bleiben im App-Speicher und können über „Teilen“ exportiert werden. Beim Deinstallieren werden diese lokalen Kopien entfernt.':
    'La aplicación se conecta directamente a la impresora por Wi-Fi. Los timelapses descargados permanecen en la aplicación y se exportan con Compartir. Al desinstalar se eliminan estas copias.',
  'Druckbett vor dem Start vermessen.': 'Medir la cama antes de comenzar.',
  'Nach dem Druck unter Timelapses ansehen.':
    'Míralo en Timelapses después de imprimir.',
  '0 startet den vollständigen Druck. Andere Werte sind für die gezielte Wiederaufnahme.':
    '0 inicia la impresión completa. Otro valor reanuda desde una capa concreta.',
  'Druckplatte: aktuelle Druckereinstellung wird übernommen.':
    'Placa: se utiliza el ajuste actual de la impresora.',
});
Object.assign(it, {
  'Die App verbindet sich direkt mit deinem Drucker im WLAN. Heruntergeladene Timelapses bleiben im App-Speicher und können über „Teilen“ exportiert werden. Beim Deinstallieren werden diese lokalen Kopien entfernt.':
    'L’app si collega direttamente alla stampante tramite Wi-Fi. I timelapse scaricati restano nell’app e possono essere esportati con Condividi. La disinstallazione elimina queste copie.',
  'Druckbett vor dem Start vermessen.': 'Misura il piano prima di iniziare.',
  'Nach dem Druck unter Timelapses ansehen.':
    'Guardalo nei Timelapse dopo la stampa.',
  '0 startet den vollständigen Druck. Andere Werte sind für die gezielte Wiederaufnahme.':
    '0 avvia la stampa completa. Un altro valore riprende da un layer specifico.',
  'Druckplatte: aktuelle Druckereinstellung wird übernommen.':
    'Piano: viene usata l’impostazione corrente della stampante.',
});
let runtimeLanguage: Language = 'de';
export const translate = (language: Language, text: string) =>
  language === 'de' ? text : dictionaries[language][text] || en[text] || text;
export const tr = (text: string) => translate(runtimeLanguage, text);
export const locale = () =>
  ({
    de: 'de-DE',
    en: 'en-US',
    fr: 'fr-FR',
    uk: 'uk-UA',
    ru: 'ru-RU',
    zh: 'zh-CN',
    es: 'es-ES',
    it: 'it-IT',
  })[runtimeLanguage];
const detect = (): Language => {
  const code = Intl.DateTimeFormat()
    .resolvedOptions()
    .locale.toLowerCase()
    .split(/[-_]/)[0];
  return languages.some(item => item.code === code) ? (code as Language) : 'en';
};
type Context = {
  language: Language;
  setLanguage: (language: Language) => Promise<void>;
};
const LanguageContext = createContext<Context | undefined>(undefined);
export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, update] = useState<Language>(detect);
  runtimeLanguage = language;
  useEffect(() => {
    void AsyncStorage.getItem('language').then(saved => {
      if (languages.some(item => item.code === saved))
        update(saved as Language);
    });
  }, []);
  const setLanguage = async (next: Language) => {
    runtimeLanguage = next;
    update(next);
    await AsyncStorage.setItem('language', next);
  };
  return (
    <LanguageContext.Provider value={{ language, setLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
}
export function useLanguage() {
  const value = useContext(LanguageContext);
  if (!value) throw new Error('useLanguage must be inside LanguageProvider');
  return value;
}
