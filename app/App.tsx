import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppNavigation } from './src/navigation';
import { AuthProvider } from './src/state/AuthProvider';
import { CartProvider } from './src/state/CartProvider';

export default function App() {
  return <SafeAreaProvider><AuthProvider><CartProvider><AppNavigation/></CartProvider></AuthProvider></SafeAreaProvider>;
}
