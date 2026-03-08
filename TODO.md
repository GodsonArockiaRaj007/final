# Tamil Voice App - Error Fixes TODO

## Task: Fix errors in TamilVoiceApp

### Steps:
- [ ] 1. Install required dependencies (expo-clipboard, expo-av)
- [ ] 2. Fix App.js - Replace web Speech API with expo-av for audio recording
- [ ] 3. Fix clipboard functionality using expo-clipboard
- [ ] 4. Test the app

### Errors Identified:
1. `window.SpeechRecognition` - Browser-only API, not available in React Native
2. `navigator.clipboard` - Web API, not available in React Native
3. Missing expo-clipboard package

