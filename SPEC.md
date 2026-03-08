# Tamil Voice Recognition App - Specification

## 1. Project Overview

- **Project Name**: TamilVoiceApp
- **Type**: React Native Mobile Application (Expo)
- **Core Functionality**: A mobile app that recognizes Tamil voice input and displays the recognized text on the screen in real-time
- **Target Users**: Tamil-speaking users who want to convert their voice to text

## 2. Technology Stack & Choices

- **Framework**: React Native with Expo
- **Language**: JavaScript/TypeScript
- **Key Libraries**:
  - `expo-speech-recognition` - For voice/speech recognition capabilities
  - `@expo/vector-icons` - For UI icons
- **State Management**: React useState hooks
- **Architecture Pattern**: Simple component-based architecture

## 3. Feature List

1. **Microphone Button**: Large, prominent button to start/stop voice recording
2. **Real-time Recognition**: Display recognized Tamil text as user speaks
3. **Language Support**: Tamil (ta-IN) as the primary recognition language
4. **Visual Feedback**: Show recording status (idle/recording)
5. **Clear Button**: Option to clear the displayed text
6. **Copy Button**: Copy recognized text to clipboard

## 4. UI/UX Design Direction

- **Overall Visual Style**: Modern, clean, minimalist design with Tamil cultural elements
- **Color Scheme**:
  - Primary: Tamil flag colors (Orange #FF669900, Yellow #FFFF00, Green #00FF00) - subtle usage
  - Background: Light theme with white/light gray
  - Accent: Deep orange for action buttons
  - Text: Dark gray for readability
- **Layout Approach**: Single page with centered content
  - Title at top
  - Large microphone button in center
  - Recognized text display area below
  - Action buttons (clear, copy) at bottom
- **Typography**: Clean sans-serif fonts, large text for recognized content

