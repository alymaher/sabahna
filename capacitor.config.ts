import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.ali.sabahna',
  appName: 'صباحنا',
  webDir: 'dist',
  plugins: {
    LocalNotifications: {
      smallIcon: 'ic_stat_sun',
      iconColor: '#F5A94E',
      sound: 'default'
    }
  }
};

export default config;
