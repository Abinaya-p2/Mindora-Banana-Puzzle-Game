
import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";

import {
  useAudioPlayer,
  setAudioModeAsync,
} from "expo-audio";

type MusicContextType = {
  soundOn: boolean;
  toggleSound: () => void;
};

const MusicContext = createContext<MusicContextType | undefined>(
  undefined
);

export function MusicProvider({
  children,
}: {
  children: ReactNode;
}) {
  const player = useAudioPlayer(
    require("../assets/sounds/mindora-cheerful.mp3")
  );

  const [soundOn, setSoundOn] = useState(true);

  // Start music once when the app opens
  useEffect(() => {
    let mounted = true;

    const startMusic = async () => {
      try {
        await setAudioModeAsync({
          playsInSilentMode: true,
        });

        if (!mounted) return;

      player.loop = false;
player.volume = soundOn ? 0.25 : 0;
   player.play();
   setTimeout(() => {
   player.pause();
}, 20000);
   player.play();

      } catch (error) {
        console.log("Background music error:", error);
      }
    };

    startMusic();

    return () => {
      mounted = false;
    };
  }, [player]);

  // Control music volume
  useEffect(() => {
    player.volume = soundOn ? 0.25 : 0;
  }, [soundOn, player]);
  

  const toggleSound = () => {
    setSoundOn((previous) => !previous);
  };

  return (
    <MusicContext.Provider
      value={{
        soundOn,
        toggleSound,
      }}
    >
      {children}
    </MusicContext.Provider>
  );
}

export function useMusic() {
  const context = useContext(MusicContext);

  if (!context) {
    throw new Error(
      "useMusic must be used inside MusicProvider"
    );
  }

  return context;
}
