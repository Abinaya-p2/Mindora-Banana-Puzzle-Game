import React, { useEffect, useRef } from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  ImageSourcePropType,
  Animated,
  Easing,
} from "react-native";
import { COLORS } from "../styles/commonStyles";

type InfoPillProps = {
  icon: ImageSourcePropType;
  text: string;
};

export default function InfoPill({ icon, text }: InfoPillProps) {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const bounceAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Gentle scale animation
    const scaleAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(scaleAnim, {
          toValue: 1.12,
          duration: 700,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 700,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );

    // Small rotation animation
    const rotateAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(rotateAnim, {
          toValue: 1,
          duration: 900,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(rotateAnim, {
          toValue: 0,
          duration: 900,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );

    // Small bounce animation
    const bounceAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(bounceAnim, {
          toValue: -3,
          duration: 450,
          useNativeDriver: true,
        }),
        Animated.timing(bounceAnim, {
          toValue: 0,
          duration: 450,
          useNativeDriver: true,
        }),
      ])
    );

    // Select animation based on icon text
    if (text.toLowerCase().includes("puzzle")) {
      scaleAnimation.start();
      rotateAnimation.start();
    } else if (
      text.toLowerCase().includes("time") ||
      text.toLowerCase().includes("min")
    ) {
      rotateAnimation.start();
    } else {
      bounceAnimation.start();
    }

    return () => {
      scaleAnimation.stop();
      rotateAnimation.stop();
      bounceAnimation.stop();
    };
  }, [text, scaleAnim, rotateAnim, bounceAnim]);

  const rotate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "12deg"],
  });

  const animatedStyle = text.toLowerCase().includes("puzzle")
    ? {
        transform: [{ scale: scaleAnim }, { rotate }],
      }
    : text.toLowerCase().includes("time") ||
      text.toLowerCase().includes("min")
    ? {
        transform: [{ rotate }],
      }
    : {
        transform: [{ translateY: bounceAnim }],
      };

  return (
    <View style={styles.infoPill}>
      <Animated.View style={[styles.iconWrapper, animatedStyle]}>
        <Image
          source={icon}
          style={styles.infoIcon}
          resizeMode="contain"
        />
      </Animated.View>

      <Text style={styles.infoText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  infoPill: {
    flex: 1,
    minHeight: 38,
    borderRadius: 19,
    backgroundColor: "#ece06e",
    paddingHorizontal: 17,
    paddingVertical: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 1,
  },
  iconWrapper: {
    alignItems: "center",
    justifyContent: "center",
  },
  infoIcon: {
    width: 40,
    height: 40,
  },
  infoText: {
    color: COLORS.dashboardMuted,
    fontSize: 12,
    fontWeight: "700",
  },
});