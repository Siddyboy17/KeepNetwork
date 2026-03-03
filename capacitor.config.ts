import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.keepnetwork.app',  // Change to your real package name
  appName: 'KEEP Network',
  webDir: 'build',  // Confirm this matches your build output (e.g., 'dist' for Vite)
  server: {
    androidScheme: 'https'
  },
  android: {
    allowCleartext: false  // Correct: disables cleartext in release builds
  },
  plugins: {  // ← Comma added here
    Assets: {
      icon: 'public/icon.png',
      splash: 'public/splash.png',
      platforms: ['android', 'ios']
    }
  }
};

export default config;