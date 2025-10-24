# OldAi - React Native App

A modern React Native application with a beautiful login screen and navigation.

## Features

- 🎨 Modern UI with gradient backgrounds
- 🔐 Secure login screen with form validation
- 📱 Responsive design for iOS and Android
- 🧭 Navigation between screens
- 🔑 Password visibility toggle
- 📧 Email validation
- 🎯 Loading states and error handling

## Prerequisites

Before running this project, make sure you have the following installed:

- Node.js (v16 or higher)
- React Native CLI
- Android Studio (for Android development)
- Xcode (for iOS development)

## Installation

1. Install dependencies:
```bash
npm install
```

2. For iOS, install pods:
```bash
cd ios && pod install && cd ..
```

## Running the App

### Android
```bash
npm run android
```

### iOS
```bash
npm run ios
```

## Default Login Credentials

- Email: `admin@oldai.com`
- Password: `password`

## Project Structure

```
src/
├── screens/
│   ├── LoginScreen.js    # Login screen component
│   └── HomeScreen.js     # Home screen component
App.js                    # Main app component with navigation
```

## Dependencies

- React Navigation for screen navigation
- React Native Linear Gradient for beautiful gradients
- React Native Vector Icons for icons
- React Native Gesture Handler for touch interactions

## Customization

You can customize the app by:

1. Modifying colors in the StyleSheet
2. Adding new screens in the `src/screens/` directory
3. Updating the navigation structure in `App.js`
4. Adding new features to the login form

## License

This project is open source and available under the MIT License.