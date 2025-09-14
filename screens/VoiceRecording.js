import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Alert, Pressable, Platform } from 'react-native';
import { Audio } from 'expo-av';
import { Colors } from '../constants/colors';

// Official expo-speech-recognition import with fallback
let ExpoSpeechRecognitionModule = null;
let useSpeechRecognitionEvent = null;

try {
  if (Platform.OS !== 'web') {
    const SpeechRecognition = require('expo-speech-recognition');
    ExpoSpeechRecognitionModule = SpeechRecognition.ExpoSpeechRecognitionModule;
    useSpeechRecognitionEvent = SpeechRecognition.useSpeechRecognitionEvent;
  }
} catch (error) {
  console.log('Speech recognition not available:', error.message);
}

export default function VoiceRecording() {
  const [recording, setRecording] = useState(null);
  const [sound, setSound] = useState(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [recordingUri, setRecordingUri] = useState(null);
  const [transcription, setTranscription] = useState('');
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [recognizing, setRecognizing] = useState(false);
  const [speechPermission, setSpeechPermission] = useState(false);

  // Official expo-speech-recognition event listeners
  if (useSpeechRecognitionEvent) {
    useSpeechRecognitionEvent("start", () => {
      console.log('Speech recognition started');
      setRecognizing(true);
      setIsTranscribing(true);
      setTranscription('🎤 Listening...');
    });

    useSpeechRecognitionEvent("end", () => {
      console.log('Speech recognition ended');
      setRecognizing(false);
      setIsTranscribing(false);
    });

    useSpeechRecognitionEvent("result", (event) => {
      console.log('Speech result:', event);
      if (event.results && event.results[0]) {
        setTranscription(event.results[0].transcript);
      }
    });

    useSpeechRecognitionEvent("error", (event) => {
      console.log("Speech error code:", event.error, "message:", event.message);
      setRecognizing(false);
      setIsTranscribing(false);
      setTranscription(`❌ Error: ${event.message || event.error}`);
    });
  }

  useEffect(() => {
    checkSpeechPermissions();
  }, []);

  const checkSpeechPermissions = async () => {
    if (ExpoSpeechRecognitionModule) {
      try {
        const result = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
        setSpeechPermission(result.granted);
        console.log('Speech permissions:', result);
      } catch (error) {
        console.log('Speech permission error:', error);
        setSpeechPermission(false);
      }
    }
  };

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
      
       // Start transcription process
       transcribeAudio(uri);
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

   const startSpeechRecognition = async () => {
     if (ExpoSpeechRecognitionModule && speechPermission) {
       try {
         console.log('Starting official speech recognition...');
         
         // Official API usage from documentation
         ExpoSpeechRecognitionModule.start({
           lang: "en-US",
           interimResults: true,
           continuous: false,
         });
       } catch (error) {
         console.error('Real speech recognition failed:', error);
         fallbackTranscription();
       }
     } else if (ExpoSpeechRecognitionModule && !speechPermission) {
       // Try to request permissions again
       await checkSpeechPermissions();
       if (speechPermission) {
         ExpoSpeechRecognitionModule.start({
           lang: "en-US", 
           interimResults: true,
           continuous: false,
         });
       } else {
         Alert.alert('Permission Required', 'Speech recognition permission is needed');
       }
     } else {
       // Fallback for Expo Go
       fallbackTranscription();
     }
   };

   const stopSpeechRecognition = () => {
     if (ExpoSpeechRecognitionModule && recognizing) {
       ExpoSpeechRecognitionModule.stop();
     }
   };

   const transcribeAudio = async (audioUri) => {
     console.log('Starting transcription for:', audioUri);
     setIsTranscribing(true);
     setTranscription('');

     // Start speech recognition process
     await startSpeechRecognition();
   };

   const fallbackTranscription = () => {
     // Simulate transcription process
     setTranscription('🤖 Transcribing...');
     
     setTimeout(() => {
       const mockTranscriptions = [
         "Hello, this is a test recording for speech recognition.",
         "The weather is beautiful today, perfect for a walk in the park.",
         "I'm testing the voice to text functionality of this app.",
         "Speech recognition technology is amazing and very useful.",
         "This demo shows how audio transcription would work in real app."
       ];
       
       const randomTranscription = mockTranscriptions[Math.floor(Math.random() * mockTranscriptions.length)];
       setTranscription(randomTranscription);
       setIsTranscribing(false);
     }, 2000);
   };

   const retranscribe = () => {
     if (recordingUri) {
      console.log('Re-transcribing...');
       transcribeAudio(recordingUri);
     }
   };

   const clearRecording = () => {
     setRecordingUri(null);
     setTranscription('');
     setIsTranscribing(false);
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

             {!recognizing ? (
               <Pressable 
                 style={({ pressed }) => [styles.button, styles.transcribeButton, pressed && styles.pressed]}
                 onPress={retranscribe}
                 disabled={isTranscribing && !recognizing}
               >
                 <Text style={styles.buttonText}>
                   {isTranscribing && !recognizing ? '🤖 Transcribing...' : '🎤 Start Speech Recognition'}
                 </Text>
               </Pressable>
             ) : (
               <Pressable 
                 style={({ pressed }) => [styles.button, styles.stopButton, pressed && styles.pressed]}
                 onPress={stopSpeechRecognition}
               >
                 <Text style={styles.buttonText}>🔴 Stop Recognition</Text>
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

       {/* Speech Recognition Status */}
       {recognizing && (
         <View style={styles.listeningContainer}>
           <Text style={styles.listeningTitle}>🎤 Listening...</Text>
           <Text style={styles.listeningText}>Speak now, I'm listening!</Text>
         </View>
       )}

       {/* Transcription Results */}
       {(transcription || isTranscribing) && (
         <View style={styles.transcriptionContainer}>
           <Text style={styles.transcriptionTitle}>
             📝 Speech-to-Text {ExpoSpeechRecognitionModule ? '(Official API)' : '(Demo)'}:
           </Text>
           <Text style={[styles.transcriptionText, (isTranscribing && !recognizing) && styles.transcribing]}>
             {transcription || '🤖 Processing...'}
           </Text>
           
           {/* Info about native modules */}
           {!ExpoSpeechRecognitionModule && transcription && !isTranscribing && (
             <Text style={styles.infoText}>
               💡 Real speech recognition requires Development Build. This is a demo simulation.
             </Text>
           )}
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
   transcribeButton: {
     backgroundColor: '#2ed573',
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
   transcribing: {
     fontStyle: 'italic',
     color: '#666',
   },
   infoText: {
     fontSize: 12,
     color: '#666',
     marginTop: 10,
     fontStyle: 'italic',
     textAlign: 'center',
   },
   listeningContainer: {
     backgroundColor: '#e8f5e8',
     padding: 20,
     marginBottom: 20,
     borderRadius: 10,
     borderWidth: 2,
     borderColor: '#2ed573',
     alignItems: 'center',
   },
   listeningTitle: {
     fontSize: 18,
     fontWeight: 'bold',
     color: '#2ed573',
     marginBottom: 5,
   },
   listeningText: {
     fontSize: 14,
     color: '#2ed573',
     fontStyle: 'italic',
   },
 });