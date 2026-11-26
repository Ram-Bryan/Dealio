import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'mg.tonnom.rental',
  appName: 'Rental App',
  webDir: 'dist',
  android: {
    allowMixedContent: false,
  },
}

export default config
