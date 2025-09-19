import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'app.lovable.cfa007b93c8240bebf5e029fcbf3d9cf',
  appName: 'meu-jardim',
  webDir: 'dist',
  server: {
    url: 'https://cfa007b9-3c82-40be-bf5e-029fcbf3d9cf.lovableproject.com?forceHideBadge=true',
    cleartext: true
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 2000,
      backgroundColor: '#22c55e',
      showSpinner: false
    }
  }
};

export default config;