import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.alyaseri.app',
  appName: 'ALYASERI',
  webDir: 'out',
  server: {
    url: 'http://192.168.100.104:3000',
    cleartext: true
  }
};

export default config;
