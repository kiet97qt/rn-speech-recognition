import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Alert, Pressable, Platform } from 'react-native';
import { Audio } from 'expo-av';
import { Colors } from '../constants/colors';
import { BedrockService } from '../services/bedrock';
import { AWS_CONFIG } from '../config/aws-config';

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
  const [sound, setSound] = useState(null);
  const [transcription, setTranscription] = useState('');
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [recognizing, setRecognizing] = useState(false);
  const [speechPermission, setSpeechPermission] = useState(false);
  
  // AWS Bedrock states
  const [bedrockResult, setBedrockResult] = useState(null);
  const [processingWithBedrock, setProcessingWithBedrock] = useState(false);
  const [bedrockEnabled, setBedrockEnabled] = useState(false);
  
  const bedrockService = useRef(new BedrockService()).current;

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
        const transcript = event.results[0].transcript;
        setTranscription(transcript);
        
        // Process with Bedrock when we have final results
        if (event.isFinal && transcript && bedrockEnabled) {
          processWithBedrock(transcript);
        }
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
    initializeBedrockService();
  }, []);

  const initializeBedrockService = () => {
    if (AWS_CONFIG.accessKeyId && AWS_CONFIG.secretAccessKey) {
      try {
        bedrockService.initialize(AWS_CONFIG);
        setBedrockEnabled(true);
        console.log('✅ Bedrock service initialized from config.');
      } catch (error) {
        console.log('⚠️ Bedrock service initialization failed:', error.message);
        setBedrockEnabled(false);
      }
    } else {
      setBedrockEnabled(false);
      console.log('⚠️ Bedrock service not initialized. AWS credentials missing in config.');
    }
  };

  const processWithBedrock = async (text) => {
    if (!bedrockEnabled) {
      console.log('⚠️ Bedrock not enabled. Skipping AI processing.');
      return;
    }
    
    setProcessingWithBedrock(true);
    setBedrockResult(null);
    
    try {
      console.log('🧠 Sending transcription to Bedrock for processing...');
      const result = await bedrockService.processTranscription(text);
      setBedrockResult(result);
      console.log('✅ Bedrock processing complete:', result);
    } catch (error) {
      console.error('❌ Bedrock processing failed:', error);
      setBedrockResult({ 
        error: error.message,
        raw_response: `Failed to process with Bedrock: ${error.message}`
      });
    } finally {
      setProcessingWithBedrock(false);
    }
  };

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

   const transcribeAudio = async () => {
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
       
       // Also process with Bedrock in demo mode
       if (bedrockEnabled) {
         processWithBedrock(randomTranscription);
       }
     }, 2000);
   };

   const retranscribe = () => {
      console.log('Re-transcribing...');
       transcribeAudio();
   };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🎤 Speech to Text + AI</Text>
      
      {/* AWS Bedrock Status */}
      <View style={styles.bedrockStatusContainer}>
        <Text style={styles.bedrockStatusText}>
          🤖 AWS Bedrock AI: {bedrockEnabled ? '✅ Enabled' : '❌ Disabled'}
        </Text>
        {!bedrockEnabled && (
          <Text style={styles.credentialsNote}>
            💡 Set AWS credentials in config/aws-config.js to enable AI processing
          </Text>
        )}
      </View>
      
      <View style={styles.controlsContainer}>
        <View style={styles.playbackContainer}> 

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
        </View>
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

       {/* Bedrock Processing Status */}
       {processingWithBedrock && (
         <View style={styles.bedrockProcessingContainer}>
           <Text style={styles.bedrockProcessingText}>🧠 AI Processing with Claude 3...</Text>
         </View>
       )}

       {/* Bedrock AI Results */}
       {bedrockResult && (
         <View style={styles.bedrockResultContainer}>
           <Text style={styles.bedrockResultTitle}>🧠 Claude 3 AI Analysis:</Text>
           <Text style={styles.bedrockResultText}>
             {bedrockResult.error ? 
               `❌ Error: ${bedrockResult.error}` : 
               JSON.stringify(bedrockResult, null, 2)
             }
           </Text>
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
   // AWS Bedrock Styles
   bedrockStatusContainer: {
     backgroundColor: 'rgba(52, 152, 219, 0.1)',
     padding: 15,
     marginBottom: 20,
     borderRadius: 10,
     borderWidth: 1,
     borderColor: '#3498db',
     alignItems: 'center',
   },
   bedrockStatusText: {
     fontSize: 16,
     fontWeight: 'bold',
     color: '#3498db',
     textAlign: 'center',
     marginBottom: 5,
   },
   credentialsNote: {
     fontSize: 12,
     color: '#7fb3d3',
     textAlign: 'center',
     fontStyle: 'italic',
   },
   bedrockProcessingContainer: {
     backgroundColor: 'rgba(255, 193, 7, 0.1)',
     padding: 15,
     marginTop: 15,
     borderRadius: 10,
     borderWidth: 1,
     borderColor: '#ffc107',
     alignItems: 'center',
   },
   bedrockProcessingText: {
     fontSize: 14,
     fontWeight: 'bold',
     color: '#856404',
     textAlign: 'center',
   },
   bedrockResultContainer: {
     backgroundColor: 'rgba(46, 213, 115, 0.1)',
     padding: 15,
     marginTop: 15,
     borderRadius: 10,
     borderWidth: 1,
     borderColor: '#2ed573',
     width: '100%',
   },
   bedrockResultTitle: {
     fontSize: 16,
     fontWeight: 'bold',
     color: '#2ed573',
     marginBottom: 10,
   },
   bedrockResultText: {
     fontSize: 12,
     color: '#2ed573',
     lineHeight: 18,
     fontFamily: 'monospace', // For better JSON display
   },
 });