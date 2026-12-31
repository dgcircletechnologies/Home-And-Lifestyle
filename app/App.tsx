import React, { useEffect } from 'react';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { View } from 'react-native';
import { AppNavigation } from './src/navigation';
import { BrandedLoader } from './src/components/BrandedLoader';
import { FloatingWhatsappButton } from './src/components/FloatingWhatsappButton';
import { FontAvailabilityContext } from './src/components/AppText';
import { AuthProvider } from './src/state/AuthContext';
import { CartProvider } from './src/state/CartContext';
import { WishlistProvider } from './src/state/WishlistContext';
import { InitialLoadProvider, useInitialLoad } from './src/state/InitialLoadContext';

void SplashScreen.preventAutoHideAsync().catch(error => {
  console.warn('Could not keep the splash screen visible:', error);
});

function RootShell({ fontsLoaded }: { fontsLoaded: boolean }) {
  const { initialReady } = useInitialLoad();
  return (
    <View style={{ flex: 1 }}>
      <AppNavigation fontsLoaded={fontsLoaded} />
      <FloatingWhatsappButton />
      <BrandedLoader visible={!initialReady} />
    </View>
  );
}
export default function App() {
  const [fontsLoaded, fontError] = useFonts({
    CormorantGaramond_400Regular: require('@expo-google-fonts/cormorant-garamond/400Regular/CormorantGaramond_400Regular.ttf'),
    CormorantGaramond_400Regular_Italic: require('@expo-google-fonts/cormorant-garamond/400Regular_Italic/CormorantGaramond_400Regular_Italic.ttf'),
    CormorantGaramond_600SemiBold: require('@expo-google-fonts/cormorant-garamond/600SemiBold/CormorantGaramond_600SemiBold.ttf'),
    CormorantGaramond_600SemiBold_Italic: require('@expo-google-fonts/cormorant-garamond/600SemiBold_Italic/CormorantGaramond_600SemiBold_Italic.ttf'),
    CormorantGaramond_700Bold: require('@expo-google-fonts/cormorant-garamond/700Bold/CormorantGaramond_700Bold.ttf'),
    CormorantGaramond_700Bold_Italic: require('@expo-google-fonts/cormorant-garamond/700Bold_Italic/CormorantGaramond_700Bold_Italic.ttf'),
    Manrope_400Regular: require('@expo-google-fonts/manrope/400Regular/Manrope_400Regular.ttf'),
    Manrope_500Medium: require('@expo-google-fonts/manrope/500Medium/Manrope_500Medium.ttf'),
    Manrope_600SemiBold: require('@expo-google-fonts/manrope/600SemiBold/Manrope_600SemiBold.ttf'),
    Manrope_700Bold: require('@expo-google-fonts/manrope/700Bold/Manrope_700Bold.ttf'),
  });

  useEffect(() => {
    if (!fontsLoaded && !fontError) return;
    if (fontError) console.warn('Custom fonts could not load; using platform fonts:', fontError);
    void SplashScreen.hideAsync().catch(error => {
      console.warn('Could not hide the splash screen:', error);
    });
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) return null;

  return (
    <FontAvailabilityContext.Provider value={fontsLoaded}>
      <SafeAreaProvider>
        <StatusBar style="dark" />
        <InitialLoadProvider>
          <AuthProvider>
            <CartProvider>
              <WishlistProvider><RootShell fontsLoaded={fontsLoaded} /></WishlistProvider>
            </CartProvider>
          </AuthProvider>
        </InitialLoadProvider>
      </SafeAreaProvider>
    </FontAvailabilityContext.Provider>
  );
}
