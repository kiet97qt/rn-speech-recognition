// Polyfills for React Native - MUST be at the very top
import 'react-native-get-random-values';
import 'react-native-url-polyfill/auto';

import { View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import SpeechToText from './screens/VoiceRecording';

export default function App() {
  return (
    <View style={{ flex: 1 }}>
      <StatusBar style="light" />
      <SpeechToText />
    </View>
  );
}
