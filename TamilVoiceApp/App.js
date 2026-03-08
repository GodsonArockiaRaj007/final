import React, { useState, useEffect, useRef } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TouchableOpacity, 
  ActivityIndicator,
  Alert,
  SafeAreaView,
  StatusBar,
  Platform,
  Vibration,
  ScrollView
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';

const removeStopWords = (text) => {
  if (!text) return '';
  const stopWords = [
    'a', 'an', 'the', 'is', 'am', 'are', 'was', 'were', 'be', 'been', 'being',
    'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could', 'should',
    'may', 'might', 'must', 'shall', 'can', 'dare', 'ought',
    'to', 'of', 'in', 'for', 'on', 'with', 'at', 'by', 'from', 'up', 'about',
  ];
  
  return text
    .split(' ')
    .filter(word => !stopWords.includes(word.toLowerCase()))
    .join(' ');
};

export default function App() {
  const [isRecording, setIsRecording] = useState(false);
  const [recognizedText, setRecognizedText] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [cleanedText, setCleanedText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const [permissionGranted, setPermissionGranted] = useState(false);
  const [isSupported, setIsSupported] = useState(true);
  const recognitionRef = useRef(null);
  const translateAbortRef = useRef(null);

  useEffect(() => {
    // Check for Web Speech API support
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      setIsSupported(false);
      Alert.alert(
        'Not Supported',
        'Speech recognition is not supported in this browser. Please use Chrome or Edge.'
      );
      return;
    }

    recognitionRef.current = new SpeechRecognition();
    recognitionRef.current.continuous = false;
    recognitionRef.current.interimResults = false;
    recognitionRef.current.lang = 'ta-IN';
    recognitionRef.current.maxAlternatives = 5;

    recognitionRef.current.onstart = () => {
      setIsRecording(true);
      Vibration.vibrate(50);
    };

    recognitionRef.current.onend = () => {
      setIsRecording(false);
    };

    recognitionRef.current.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map((result) => result[0])
        .map((result) => result.transcript)
        .join('');
      
      setRecognizedText(transcript);
      if (event.results[0].isFinal) {
        Vibration.vibrate(100);
        translateToEnglish(transcript);
      }
    };

    recognitionRef.current.onerror = (event) => {
      console.error('Speech recognition error:', event.error);
      setIsRecording(false);
      
      if (event.error === 'not-allowed') {
        Alert.alert('Permission Denied', 'Please allow microphone access to use voice recognition.');
      } else if (event.error === 'no-speech') {
        Alert.alert('No Speech', 'No speech was detected. Please try again.');
      }
    };

    setPermissionGranted(true);

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (e) {
          // Ignore errors when stopping
        }
      }
    };
  }, []);

  const translateToEnglish = async (tamilText) => {
    const text = (tamilText || '').trim();
    if (!text) {
      setTranslatedText('');
      setCleanedText('');
      return;
    }

    try {
      if (translateAbortRef.current) translateAbortRef.current.abort();
    } catch {}
    
    const controller = new AbortController();
    translateAbortRef.current = controller;

    setIsTranslating(true);
    try {
      const url = 
        'https://api.mymemory.translated.net/get?q=' +
        encodeURIComponent(text) + '&langpair=ta|en';

      const res = await fetch(url, { signal: controller.signal });
      const data = await res.json();

      const translated = data?.responseData?.translatedText || '';
      const cleaned = removeStopWords(translated);
      
      setTranslatedText(translated);
      setCleanedText(cleaned);
      
    } catch (e) {
      if (e?.name !== 'AbortError') {
        console.error('Translate error:', e);
        setTranslatedText('');
        setCleanedText('');
      }
    } finally {
      setIsTranslating(false);
    }
  };

  const toggleRecording = () => {
    if (!isSupported) {
      Alert.alert('Not Supported', 'Speech recognition is not supported in this browser.');
      return;
    }

    if (!permissionGranted) {
      Alert.alert('Permission Required', 'Please grant microphone permission to use voice recognition.');
      return;
    }

    if (isRecording) {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (error) {
          console.error('Error stopping recognition:', error);
        }
      }
    } else {
      setRecognizedText('');
      setTranslatedText('');
      setCleanedText('');
      try {
        recognitionRef.current.start();
      } catch (error) {
        console.error('Error starting recognition:', error);
      }
    }
  };

  const clearText = () => {
    setRecognizedText('');
    setTranslatedText('');
    setCleanedText('');
    Vibration.vibrate(30);
  };

  const copyToClipboard = async () => {
    if (!recognizedText) return;
    
    try {
      await Clipboard.setStringAsync(recognizedText);
      Alert.alert('Copied!', 'Text copied to clipboard');
      Vibration.vibrate(30);
    } catch (error) {
      Alert.alert('Error', 'Could not copy text');
    }
  };

  const addDemoText = () => {
    const tamilTexts = [
      'வணக்கம்',
      'நல்வரவு',
      'முத்தமிழ்',
      'தமிழ் மொழி',
      'இந்தியா',
      'தமிழ்நாடு',
      'சென்னை',
      'விருப்பமுண்டு',
    ];
    const randomText = tamilTexts[Math.floor(Math.random() * tamilTexts.length)];
    setRecognizedText(randomText);
    translateToEnglish(randomText);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#FF6D00" />
      
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <View style={styles.iconContainer}>
            <Ionicons name="mic" size={32} color="#FFF" />
          </View>
          <View style={styles.headerTextContainer}>
            <Text style={styles.title}>தமிழ் குரல்</Text>
            <Text style={styles.subtitle}>Tamil Voice Recognition</Text>
          </View>
        </View>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.statusCard}>
          <View style={styles.statusContainer}>
            <View style={[
              styles.statusDot,
              isRecording ? styles.statusDotRecording : styles.statusDotIdle
            ]} />
            <Text style={styles.statusText}>
              {isRecording ? 'Listening...' : 'Tap microphone to speak'}
            </Text>
          </View>
        </View>

        <View style={styles.micContainer}>
          <TouchableOpacity 
            style={[
              styles.micButton,
              isRecording && styles.micButtonRecording
            ]}
            onPress={toggleRecording}
            activeOpacity={0.8}
            disabled={!isSupported}
          >
            <View style={styles.micInner}>
              <Ionicons 
                name={isRecording ? 'mic' : 'mic-outline'} 
                size={48} 
                color="#FFF" 
              />
            </View>
            {isRecording && <View style={styles.pulseRing} />}
          </TouchableOpacity>
          
          {isTranslating && (
            <View style={styles.translatingIndicator}>
              <ActivityIndicator size="small" color="#FF6D00" />
              <Text style={styles.translatingText}>Translating...</Text>
            </View>
          )}
        </View>

        {!isSupported && (
          <View style={styles.warningCard}>
            <Ionicons name="warning" size={24} color="#FF9800" />
            <Text style={styles.warningText}>
              Speech recognition not supported in this browser. Use Chrome or Edge.
            </Text>
          </View>
        )}

        <View style={styles.cardsContainer}>
          <View style={styles.resultCard}>
            <View style={styles.cardHeader}>
              <View style={[styles.iconBadge, { backgroundColor: '#FF6D00' }]}>
                <Ionicons name="chatbubble" size={16} color="#FFF" />
              </View>
              <Text style={styles.cardTitle}>Tamil Input</Text>
            </View>
            <View style={styles.cardContent}>
              <Text
                style={[
                  styles.resultText,
                  !recognizedText && styles.placeholderText,
                ]}
                numberOfLines={3}
              >
                {recognizedText || 'Speak in Tamil...'}
              </Text>
            </View>
          </View>

          <View style={styles.resultCard}>
            <View style={styles.cardHeader}>
              <View style={[styles.iconBadge, { backgroundColor: '#4CAF50' }]}>
                <Ionicons name="language" size={16} color="#FFF" />
              </View>
              <Text style={styles.cardTitle}>English Translation</Text>
            </View>
            <View style={[styles.cardContent, styles.cardContentGreen]}>
              <Text
                style={[
                  styles.resultText,
                  !translatedText && styles.placeholderText,
                ]}
                numberOfLines={3}
              >
                {translatedText || (isTranslating ? 'Translating...' : 'Translation will appear here')}
              </Text>
            </View>
          </View>

          <View style={[styles.resultCard, styles.keywordsCard]}>
            <View style={styles.cardHeader}>
              <View style={[styles.iconBadge, { backgroundColor: '#2196F3' }]}>
                <Ionicons name="key" size={16} color="#FFF" />
              </View>
              <Text style={styles.cardTitle}>Keywords</Text>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>No Stop Words</Text>
              </View>
            </View>
            <View style={[styles.cardContent, styles.cardContentBlue]}>
              <Text
                style={[
                  styles.resultText,
                  styles.keywordsText,
                  !cleanedText && styles.placeholderText,
                ]}
                numberOfLines={2}
              >
                {cleanedText || 'Keywords will appear here'}
              </Text>
            </View>
          </View>
        </View>

        <TouchableOpacity 
          style={styles.demoButton}
          onPress={addDemoText}
        >
          <Ionicons name="flash-outline" size={20} color="#FF6D00" />
          <Text style={styles.demoButtonText}>Try Demo Text</Text>
        </TouchableOpacity>

        <View style={{ height: 20 }} />
      </ScrollView>

      <View style={styles.actionButtons}>
        <TouchableOpacity 
          style={[
            styles.actionButton,
            !recognizedText && styles.actionButtonDisabled
          ]}
          onPress={clearText}
          disabled={!recognizedText}
        >
          <Ionicons name="trash-outline" size={22} color="#FFF" />
          <Text style={styles.actionButtonText}>Clear</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[
            styles.actionButton,
            !recognizedText && styles.actionButtonDisabled
          ]}
          onPress={copyToClipboard}
          disabled={!recognizedText}
        >
          <Ionicons name="copy-outline" size={22} color="#FFF" />
          <Text style={styles.actionButtonText}>Copy</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          Tamil Voice to Text and Translation
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    backgroundColor: '#FF6D00',
    paddingTop: Platform.OS === 'android' ? 50 : 20,
    paddingBottom: 20,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    shadowColor: '#FF6D00',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 10,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  iconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 15,
  },
  headerTextContainer: {
    alignItems: 'flex-start',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFF',
    letterSpacing: 1,
  },
  subtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 2,
  },
  scrollView: {
    flex: 1,
    marginTop: -10,
  },
  statusCard: {
    marginHorizontal: 20,
    marginTop: 20,
    backgroundColor: '#FFF',
    borderRadius: 20,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    marginRight: 10,
  },
  statusDotIdle: {
    backgroundColor: '#9E9E9E',
  },
  statusDotRecording: {
    backgroundColor: '#F44336',
  },
  statusText: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  micContainer: {
    alignItems: 'center',
    marginVertical: 30,
  },
  micButton: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#FF6D00',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#FF6D00',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 15,
    position: 'relative',
  },
  micButtonRecording: {
    backgroundColor: '#F44336',
    shadowColor: '#F44336',
  },
  micInner: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pulseRing: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 3,
    borderColor: '#F44336',
    opacity: 0.5,
  },
  warningCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginBottom: 15,
    backgroundColor: '#FFF3E0',
    padding: 12,
    borderRadius: 12,
  },
  warningText: {
    flex: 1,
    marginLeft: 10,
    color: '#E65100',
    fontSize: 14,
  },
  translatingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 15,
    backgroundColor: '#FFF',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  translatingText: {
    marginLeft: 8,
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  cardsContainer: {
    paddingHorizontal: 20,
    gap: 15,
  },
  resultCard: {
    backgroundColor: '#FFF',
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 6,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
  },
  iconBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  badge: {
    backgroundColor: '#E3F2FD',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    fontSize: 10,
    color: '#2196F3',
    fontWeight: '600',
  },
  cardContent: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    minHeight: 70,
    justifyContent: 'center',
  },
  cardContentGreen: {
    backgroundColor: '#F1F8E9',
  },
  cardContentBlue: {
    backgroundColor: '#E3F2FD',
  },
  keywordsCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#2196F3',
  },
  resultText: {
    fontSize: 18,
    color: '#1A1A1A',
    textAlign: 'center',
    lineHeight: 26,
    fontWeight: '500',
  },
  keywordsText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1565C0',
  },
  placeholderText: {
    color: '#BDBDBD',
    fontStyle: 'italic',
    fontWeight: '400',
  },
  demoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF',
    marginHorizontal: 20,
    marginTop: 25,
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 25,
    shadowColor: '#FF6D00',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
    borderWidth: 1,
    borderColor: '#FF6D00',
  },
  demoButtonText: {
    color: '#FF6D00',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#FFF',
    gap: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 8,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FF6D00',
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 25,
    shadowColor: '#FF6D00',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  actionButtonDisabled: {
    backgroundColor: '#E0E0E0',
    shadowOpacity: 0,
  },
  actionButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  footer: {
    alignItems: 'center',
    paddingBottom: Platform.OS === 'ios' ? 25 : 15,
    backgroundColor: '#F5F5F5',
  },
  footerText: {
    fontSize: 12,
    color: '#9E9E9E',
  },
});

