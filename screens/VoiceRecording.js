import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert, Pressable } from 'react-native';
import { Audio } from 'expo-av';
import { Colors } from '../constants/colors';

export default function VoiceRecording() {
  const [recording, setRecording] = useState(null);
  const [sound, setSound] = useState(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [recordingUri, setRecordingUri] = useState(null);
  const [transcription, setTranscription] = useState('');

  async function startRecording() {
    try {
      console.log('Requesting permissions..');
      await Audio.requestPermissionsAsync();
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      console.log('Starting recording..');
      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );
      setRecording(recording);
      setIsRecording(true);
      console.log('Recording started');
    } catch (err) {
      console.error('Failed to start recording', err);
      Alert.alert('Error', 'Failed to start recording');
    }
  }

  async function stopRecording() {
    console.log('Stopping recording..');
    setIsRecording(false);
    setRecording(null);

    if (recording) {
      await recording.stopAndUnloadAsync();
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
      });
      const uri = recording.getURI();
      setRecordingUri(uri);
      console.log('Recording stopped and stored at', uri);
      
      // Simulate transcription
      setTranscription('Audio recorded successfully! (Transcription would appear here)');
    }
  }

  async function playRecording() {
    if (recordingUri) {
      try {
        console.log('Loading Sound');
        const { sound } = await Audio.Sound.createAsync({ uri: recordingUri });
        setSound(sound);
        setIsPlaying(true);

        console.log('Playing Sound');
        await sound.playAsync();
        
        sound.setOnPlaybackStatusUpdate((status) => {
          if (status.didJustFinish) {
            setIsPlaying(false);
            sound.unloadAsync();
            setSound(null);
          }
        });
      } catch (error) {
        console.error('Error playing sound:', error);
        Alert.alert('Error', 'Failed to play recording');
      }
    }
  }

  async function stopPlaying() {
    if (sound) {
      await sound.stopAsync();
      await sound.unloadAsync();
      setSound(null);
      setIsPlaying(false);
    }
  }

  const clearRecording = () => {
    setRecordingUri(null);
    setTranscription('');
    if (sound) {
      sound.unloadAsync();
      setSound(null);
    }
    setIsPlaying(false);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🎤 Voice Recording App</Text>
      
      <View style={styles.controlsContainer}>
        {!isRecording ? (
          <Pressable 
            style={({ pressed }) => [styles.button, styles.recordButton, pressed && styles.pressed]}
            onPress={startRecording}
          >
            <Text style={styles.buttonText}>🎤 Start Recording</Text>
          </Pressable>
        ) : (
          <Pressable 
            style={({ pressed }) => [styles.button, styles.stopButton, pressed && styles.pressed]}
            onPress={stopRecording}
          >
            <Text style={styles.buttonText}>⏹ Stop Recording</Text>
          </Pressable>
        )}

        {recordingUri && (
          <View style={styles.playbackContainer}>
            <Text style={styles.successText}>✅ Recording saved!</Text>
            
            {!isPlaying ? (
              <Pressable 
                style={({ pressed }) => [styles.button, styles.playButton, pressed && styles.pressed]}
                onPress={playRecording}
              >
                <Text style={styles.buttonText}>▶️ Play Recording</Text>
              </Pressable>
            ) : (
              <Pressable 
                style={({ pressed }) => [styles.button, styles.stopButton, pressed && styles.pressed]}
                onPress={stopPlaying}
              >
                <Text style={styles.buttonText}>⏹ Stop Playing</Text>
              </Pressable>
            )}

            <Pressable 
              style={({ pressed }) => [styles.button, styles.clearButton, pressed && styles.pressed]}
              onPress={clearRecording}
            >
              <Text style={styles.buttonText}>🗑 Clear Recording</Text>
            </Pressable>
          </View>
        )}
      </View>

      {transcription && (
        <View style={styles.transcriptionContainer}>
          <Text style={styles.transcriptionTitle}>Transcription:</Text>
          <Text style={styles.transcriptionText}>{transcription}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.gray700,
    padding: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 40,
    textAlign: 'center',
  },
  controlsContainer: {
    width: '100%',
    alignItems: 'center',
    gap: 20,
  },
  playbackContainer: {
    width: '100%',
    alignItems: 'center',
    gap: 15,
    marginTop: 20,
    padding: 20,
    backgroundColor: Colors.primary800,
    borderRadius: 10,
  },
  successText: {
    color: '#2ed573',
    fontSize: 16,
    fontWeight: 'bold',
  },
  button: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    marginVertical: 6,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  recordButton: {
    backgroundColor: '#ff4757',
  },
  stopButton: {
    backgroundColor: '#747d8c',
  },
  playButton: {
    backgroundColor: '#5352ed',
  },
  clearButton: {
    backgroundColor: '#ff6348',
  },
  pressed: {
    opacity: 0.7,
    transform: [{ scale: 0.95 }],
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  transcriptionContainer: {
    width: '100%',
    marginTop: 30,
    padding: 20,
    backgroundColor: Colors.primary100,
    borderRadius: 10,
  },
  transcriptionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.primary800,
    marginBottom: 10,
  },
  transcriptionText: {
    fontSize: 14,
    color: Colors.primary700,
    lineHeight: 20,
  },
});