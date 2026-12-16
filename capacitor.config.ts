import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.rameez.syntax',
  appName: 'Syntax',
  webDir: 'dist',
  android: {
    allowMixedContent: false,
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 0,
      launchAutoHide: true,
      backgroundColor: '#1F1D1A',
      androidSplashResourceName: 'splash',
      showSpinner: false,
    },
  },
};

export default config;
