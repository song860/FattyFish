import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.example.fattyfish',
  appName: 'FattyFish',
  webDir: 'dist',
  server: { androidScheme: 'https' },
}

export default config
