import React, { useEffect, useRef } from "react";

import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  Animated,
  Easing,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useMusic } from "../context/MusicContext";

const COLORS = {
  ink: "#1B1B2F",
  inkSoft: "#333645",
  yellow: "#FACC15",
  yellowDeep: "#EAB308",
  cream: "#FFF9E0",
  chipBg: "#F9E58A",
  chipDotOff: "#FFFBE6",
};

type Props = {
  onStartCreating?: () => void;
  onHaveAccount?: () => void;
};

const FEATURES = [
  "Banana Math",
  "Speed Blitz",
  "Win Badges",
];

export default function SplashScreen({
  onStartCreating,
  onHaveAccount,
}: Props) {

  // Shared background music controls
  const { soundOn, toggleSound } = useMusic();

  // Logo animation
  const logoScale = useRef(new Animated.Value(0.7)).current;

  // Mindora title animation
  const titleScale = useRef(new Animated.Value(0.3)).current;
  const titleOpacity = useRef(new Animated.Value(0)).current;

  // Tagline animation
  const taglineOpacity = useRef(new Animated.Value(0)).current;
  const taglineY = useRef(new Animated.Value(20)).current;

  // Individual feature animations
  const featureAnimations = useRef(
    FEATURES.map(() => new Animated.Value(0))
  ).current;

  // Button animations
  const buttonScale = useRef(new Animated.Value(1)).current;

  const secondaryButtonScale = useRef(
    new Animated.Value(1)
  ).current;

  // Main screen animations
  useEffect(() => {

    // Logo pulse animation
    const logoAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(logoScale, {
          toValue: 1.08,
          duration: 900,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),

        Animated.timing(logoScale, {
          toValue: 1,
          duration: 900,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );

    // Mindora title pop and bounce
    const titleAnimation = Animated.parallel([
      Animated.timing(titleOpacity, {
        toValue: 1,
        duration: 700,
        useNativeDriver: true,
      }),

      Animated.spring(titleScale, {
        toValue: 1,
        friction: 3,
        tension: 70,
        useNativeDriver: true,
      }),
    ]);

    // Tagline fade and slide up
    const taglineAnimation = Animated.parallel([
      Animated.timing(taglineOpacity, {
        toValue: 1,
        duration: 900,
        useNativeDriver: true,
      }),

      Animated.timing(taglineY, {
        toValue: 0,
        duration: 900,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
    ]);

    // Feature chips appear one by one
    const featureAnimation = Animated.stagger(
      180,
      featureAnimations.map((value) =>
        Animated.spring(value, {
          toValue: 1,
          friction: 4,
          tension: 65,
          useNativeDriver: true,
        })
      )
    );

    // Start Creating button pulse
    const buttonAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(buttonScale, {
          toValue: 1.035,
          duration: 1000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),

        Animated.timing(buttonScale, {
          toValue: 1,
          duration: 1000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );

    // Already have an account button pulse
    const secondaryAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(secondaryButtonScale, {
          toValue: 1.025,
          duration: 1200,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),

        Animated.timing(secondaryButtonScale, {
          toValue: 1,
          duration: 1200,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );

    // Start animations
    logoAnimation.start();
    titleAnimation.start();

    // Tagline starts after title
    const taglineTimer = setTimeout(() => {
      taglineAnimation.start();
    }, 500);

    // Features appear after tagline
    const featureTimer = setTimeout(() => {
      featureAnimation.start();
    }, 1100);

    buttonAnimation.start();
    secondaryAnimation.start();

    // Cleanup animations
    return () => {
      clearTimeout(taglineTimer);
      clearTimeout(featureTimer);

      logoAnimation.stop();
      titleAnimation.stop();
      taglineAnimation.stop();
      featureAnimation.stop();
      buttonAnimation.stop();
      secondaryAnimation.stop();
    };

  }, []);

  return (
    <View style={styles.root}>

      <StatusBar barStyle="dark-content" />

      {/* Background image */}
      <Image
        source={require("../assets/images/mindora-background.png")}
        style={styles.background}
        resizeMode="cover"
      />

      {/* Background overlay */}
      <View style={styles.overlay} />

      <SafeAreaView style={styles.safe}>

        {/* Sound button */}
        <TouchableOpacity
          style={styles.soundButton}
          onPress={toggleSound}
          activeOpacity={0.8}
        >
          <Ionicons
            name={soundOn ? "volume-high" : "volume-mute"}
            size={23}
            color={COLORS.ink}
          />
        </TouchableOpacity>

        {/* Main content */}
        <View style={styles.hero}>

          {/* Animated logo */}
          <Animated.View
            style={[
              styles.logoBox,
              {
                transform: [{ scale: logoScale }],
              },
            ]}
          >
            <View style={styles.logoCircle}>
              <Ionicons
                name="flash"
                size={38}
                color={COLORS.ink}
              />
            </View>
          </Animated.View>

          {/* Animated Mindora title */}
          <Animated.Text
            style={[
              styles.title,
              {
                opacity: titleOpacity,
                transform: [{ scale: titleScale }],
              },
            ]}
          >
            Mindora!
          </Animated.Text>

          {/* Animated tagline */}
          <Animated.Text
            style={[
              styles.tagline,
              {
                opacity: taglineOpacity,
                transform: [{ translateY: taglineY }],
              },
            ]}
          >
            Think Smart. Solve Fast. Have Fun!
          </Animated.Text>

          {/* Animated feature chips */}
          <View style={styles.chipRow}>
            {FEATURES.map((label, index) => (
              <Animated.View
                key={label}
                style={[
                  styles.chipItem,
                  {
                    opacity: featureAnimations[index],
                    transform: [
                      {
                        scale: featureAnimations[index].interpolate({
                          inputRange: [0, 1],
                          outputRange: [0.5, 1],
                        }),
                      },
                    ],
                  },
                ]}
              >
                <View
                  style={[
                    styles.dot,
                    {
                      backgroundColor: COLORS.yellowDeep,
                    },
                  ]}
                />

                <Text style={styles.chipText}>
                  {label}
                </Text>
              </Animated.View>
            ))}
          </View>
        </View>

        <View style={styles.flexSpace} />

        {/* Buttons */}
        <View style={styles.actions}>

          {/* Start Creating button */}
          <Animated.View
            style={{
              transform: [{ scale: buttonScale }],
            }}
          >
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={onStartCreating}
              style={[styles.button, styles.primaryBtn]}
            >
              <Text style={styles.primaryText}>
                Start Creating
              </Text>

              <Ionicons
                name="arrow-forward"
                size={25}
                color={COLORS.ink}
              />
            </TouchableOpacity>
          </Animated.View>

          {/* Already have an account button */}
          <Animated.View
            style={{
              transform: [
                { scale: secondaryButtonScale },
              ],
            }}
          >
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={onHaveAccount}
              style={[styles.button, styles.secondaryBtn]}
            >
              <Text style={styles.secondaryText}>
                I Already have an account
              </Text>

              <Ionicons
                name="arrow-forward"
                size={23}
                color={COLORS.ink}
              />
            </TouchableOpacity>
          </Animated.View>

        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({

  root: {
    flex: 1,
    backgroundColor: "#FFF8DC",
  },

  background: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: "100%",
    height: "100%",
  },

  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(255, 249, 224, 0.10)",
  },

  safe: {
    flex: 1,
    paddingHorizontal: 20,
  },

  soundButton: {
    position: "absolute",
    top: 12,
    right: 22,
    zIndex: 10,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(255,255,255,0.75)",
    alignItems: "center",
    justifyContent: "center",
    elevation: 3,
  },

  hero: {
    alignItems: "center",
    marginTop: 90,
  },

  logoBox: {
    width: 100,
    height: 100,
    borderRadius: 27,
    backgroundColor: "#F1DCA0",
    borderWidth: 3,
    borderColor: COLORS.ink,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 25,
  },

  logoCircle: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: COLORS.yellow,
    borderWidth: 3,
    borderColor: COLORS.ink,
    alignItems: "center",
    justifyContent: "center",
  },

  title: {
    marginTop: 5,
    fontSize: 38,
    fontWeight: "800",
    color: COLORS.ink,
    letterSpacing: 0.3,
  },

  tagline: {
    marginTop: 12,
    fontSize: 19,
    fontWeight: "700",
    color: COLORS.inkSoft,
    textAlign: "center",
  },

  chipRow: {
    marginTop: 30,
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    backgroundColor: COLORS.chipBg,
    borderRadius: 18,
    paddingVertical: 16,
    paddingHorizontal: 8,
  },

  chipItem: {
    flexDirection: "row",
    alignItems: "center",
  },

  dot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    marginRight: 6,
  },

  chipText: {
    fontSize: 13,
    fontWeight: "800",
    color: COLORS.ink,
  },

  flexSpace: {
    flex: 1,
  },

  actions: {
    paddingHorizontal: 15,
    paddingBottom: 85,
    gap: 28,
  },

  button: {
    minHeight: 62,
    borderRadius: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 14,
    paddingHorizontal: 12,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.22,
    shadowRadius: 6,
    elevation: 6,
  },

  primaryBtn: {
    backgroundColor: COLORS.yellow,
  },

  primaryText: {
    fontSize: 19,
    fontWeight: "700",
    color: COLORS.ink,
    fontFamily: "serif",
  },

  secondaryBtn: {
    backgroundColor: COLORS.cream,
  },

  secondaryText: {
    fontSize: 16,
    fontWeight: "700",
    color: COLORS.ink,
    fontFamily: "serif",
  },

});
