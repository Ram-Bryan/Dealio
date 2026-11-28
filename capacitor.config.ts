import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'dealio',
  appName: 'Dealio',
  webDir: 'dist',
  android: {
    allowMixedContent: false,
  },
}

export default config
