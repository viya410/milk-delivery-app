import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'in.rkfarms.app',
  appName: 'RK Farms',
  webDir: 'dist/milk-delivery-app/browser',
  server: {
    androidScheme: 'https',
  },
};

export default config;
