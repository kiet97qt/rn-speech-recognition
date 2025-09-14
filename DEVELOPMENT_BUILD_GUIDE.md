# 🔧 Development Build Guide - Native Modules

## ❓ **TẠI SAO CẦN DEVELOPMENT BUILD?**

**Expo Go** chỉ support **built-in modules**, không thể chạy **native modules** như:
- `expo-speech-recognition` 
- `@react-native-voice/voice`
- Bất kỳ thư viện nào cần native code

**Development Build** = Custom Expo app có thể chạy **bất kỳ native module** nào!

---

## 🎯 **2 CÁCH SETUP DEVELOPMENT BUILD:**

### **OPTION 1: EAS Build (Recommended) - Cloud Build**
### **OPTION 2: Local Build - Build trên máy local**

---

## 🚀 **OPTION 1: EAS BUILD (EASIEST)**

### **Step 1: Install EAS CLI**
```bash
npm install -g @expo/eas-cli
eas login    # Login với Expo account
```

### **Step 2: Initialize EAS**
```bash
cd /Users/kietle/Projects/rn-google-map
eas build:configure
```

### **Step 3: Create Development Build Profile**
Tạo file `eas.json`:
```json
{
  "cli": {
    "version": ">= 2.0.0"
  },
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal",
      "ios": {
        "resourceClass": "m1-medium"
      }
    },
    "preview": {
      "distribution": "internal"
    },
    "production": {}
  },
  "submit": {
    "production": {}
  }
}
```

### **Step 4: Build for iOS**
```bash
# Build development client cho iOS
eas build --platform ios --profile development

# Build sẽ mất 10-20 phút ☕
# Bạn sẽ nhận được link download .ipa file
```

### **Step 5: Install trên Device**
```bash
# Install .ipa file lên iPhone qua TestFlight hoặc direct install
# Hoặc dùng iOS Simulator
```

### **Step 6: Run Development Server**
```bash
npx expo start --dev-client
# Scan QR code bằng Development Build app (không phải Expo Go)
```

---

## 🔨 **OPTION 2: LOCAL BUILD**

### **Step 1: Install Requirements**
```bash
# macOS requirements
brew install node watchman
sudo gem install cocoapods

# Xcode từ App Store (required cho iOS)
```

### **Step 2: Create Development Build**
```bash
cd /Users/kietle/Projects/rn-google-map

# Tạo development build
npx create-expo-app --template bare-minimum
# Hoặc eject existing project:
npx expo eject
```

### **Step 3: Install Dependencies**
```bash
cd ios
pod install
cd ..
```

### **Step 4: Build & Run**
```bash
# iOS
npx expo run:ios

# Android  
npx expo run:android
```

---

## 📱 **RECOMMENDED WORKFLOW:**

### **For Your Speech Recognition App:**

1. **EAS Build (Cloud)** - Nhanh nhất:
```bash
# 1. Setup EAS
npm install -g @expo/eas-cli
eas login

# 2. Configure
eas build:configure

# 3. Build development client
eas build --platform ios --profile development

# 4. Download & install .ipa lên iPhone
# 5. Run server
npx expo start --dev-client
```

2. **Test Native Speech Recognition:**
   - Install **Development Build app** (không phải Expo Go)
   - Scan QR code với Development Build
   - `expo-speech-recognition` sẽ work perfectly! 🎤→📝

---

## 🎊 **BENEFITS OF DEVELOPMENT BUILD:**

### **✅ Full Native Module Support:**
- `expo-speech-recognition` ✅
- `@react-native-voice/voice` ✅  
- `react-native-camera` ✅
- Any native library ✅

### **✅ Same Development Experience:**
- Fast Refresh ✅
- Live reload ✅
- Debug tools ✅
- Metro bundler ✅

### **✅ Real Device Testing:**
- Real microphone access ✅
- Real speech recognition ✅
- Real permissions ✅
- Production-like performance ✅

---

## ⚡ **QUICK START - EAS BUILD:**

```bash
# Terminal commands để setup ngay:
cd /Users/kietle/Projects/rn-google-map

# 1. Install EAS CLI
npm install -g @expo/eas-cli

# 2. Login 
eas login

# 3. Configure
eas build:configure

# 4. Build development client (iOS)
eas build --platform ios --profile development

# Wait 10-20 minutes ☕
# Download .ipa và install lên iPhone
# Run: npx expo start --dev-client
# Scan QR với Development Build app
```

---

## 🔧 **YOUR SPEECH RECOGNITION WILL WORK:**

### **In Development Build:**
```
✅ ExpoSpeechRecognitionModule.requestPermissionsAsync()
✅ ExpoSpeechRecognitionModule.start({ lang: "en-US" })
✅ useSpeechRecognitionEvent("start", callback)
✅ useSpeechRecognitionEvent("result", callback)  
✅ Real microphone access
✅ Real speech-to-text conversion
```

### **Expected Logs:**
```
✅ Official expo-speech-recognition loaded successfully
✅ All speech recognition event listeners registered
✅ Speech recognition started (Official API)
✅ Speech result: { transcript: "Hello world" }
```

---

## 🎯 **NEXT STEPS:**

1. **Choose EAS Build** (recommended) hoặc Local Build
2. **Follow setup steps** above
3. **Build development client** 
4. **Install on iPhone/Android**
5. **Test real speech recognition** 🎤→📝

**Your app sẽ có REAL speech-to-text functionality! 🎉**

---

## 💡 **TIP:**

**Development Build** = **Expo Go** nhưng với **native modules**!
- Same development experience
- Same fast refresh
- Plus: Real native functionality

**Perfect cho production apps với native features! 🚀**
