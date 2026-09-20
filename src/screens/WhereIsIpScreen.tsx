import { View, TouchableOpacity, SafeAreaView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Text } from '../components/StudioUI';

const WhereIsIpScreen = () => {
  const navigation = useNavigation();

  return (
    <SafeAreaView className="flex-1 bg-gray-100 dark:bg-gray-900">
      <View className="flex-1 justify-center items-center p-8">
        <Text className="text-2xl font-bold text-gray-800 dark:text-gray-100 text-center mt-5">
          So findest du die IP-Adresse deines Druckers
        </Text>
        <Text className="text-base text-gray-600 dark:text-gray-300 text-center mt-4 leading-6">
          Öffne am Centauri Carbon die Einstellungen und anschließend oben den
          Bereich Netzwerk. Dort wird die IP-Adresse angezeigt.
        </Text>
        <Text className="text-base text-gray-600 dark:text-gray-300 text-center mt-4 leading-6">
          Telefon und Drucker müssen mit demselben WLAN verbunden sein.
        </Text>
      </View>
      <View className="p-4">
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          className="bg-blue-500 rounded-lg py-4"
        >
          <Text className="text-white text-center font-bold text-lg">
            Drucker hinzufügen
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default WhereIsIpScreen;
