import React from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";

import AppNavigation from "./navigation/AppNavigation";
import { MusicProvider } from "./context/MusicContext";

export default function App() {
  return (
    <SafeAreaProvider>
      <MusicProvider>
        <AppNavigation />
      </MusicProvider>
    </SafeAreaProvider>
  );
}