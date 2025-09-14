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
