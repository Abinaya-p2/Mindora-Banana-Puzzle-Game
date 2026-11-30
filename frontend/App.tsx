
import React from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";

import AppNavigation from "./navigation/AppNavigation";
import { MusicProvider } from "./context/MusicContext";
import { AuthProvider } from "./context/AuthContext";

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <MusicProvider>
          <AppNavigation />
        </MusicProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
