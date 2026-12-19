const config = {
  appId: 'com.legendsofthearena.game',
  appName: 'Legends of the Arena',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 1200,
      backgroundColor: '#0d0b10',
      showSpinner: false,
    },
    StatusBar: {
      style: 'DARK',
      overlay: true,
    },
  },
};

export default config;
