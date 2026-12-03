/// <reference types="@capacitor/local-notifications" />
import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.dealio.app',
  appName: 'Dealio',
  webDir: 'dist',
  android: {
    allowMixedContent: false,
  },
  plugins: {
    FirebaseAuthentication: {
      skipNativeAuth: true,
      providers: ['google.com'],
    },
    LocalNotifications: {
      smallIcon: 'ic_stat_dealio',
      iconColor: '#2563eb',
    },
  },
}

export default config
