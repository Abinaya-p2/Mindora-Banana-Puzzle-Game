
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

type StatCardProps = {
  icon: ImageSourcePropType;
  value: string;
  badge: string;
  label: string;
  iconBackground: string;
  badgeBackground: string;
};

export default function StatCard({
  icon,
  value,
  badge,
  label,
  iconBackground,
  badgeBackground,
}: StatCardProps) {

  // Animation values
  const iconFloat = useRef(new Animated.Value(0)).current;
  const iconPulse = useRef(new Animated.Value(1)).current;
  const badgeFloat = useRef(new Animated.Value(0)).current;
  const valueScale = useRef(new Animated.Value(0.9)).current;

  // Icon floating animation
  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(iconFloat, {
          toValue: -5,
          duration: 1000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(iconFloat, {
          toValue: 0,
          duration: 1000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );

    animation.start();

    return () => animation.stop();
  }, [iconFloat]);

  // Icon circle pulse animation
  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(iconPulse, {
          toValue: 1.06,
          duration: 1200,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(iconPulse, {
          toValue: 1,
          duration: 1200,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );

    animation.start();

    return () => animation.stop();
  }, [iconPulse]);

  // Badge floating animation
  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(badgeFloat, {
          toValue: -3,
          duration: 1100,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(badgeFloat, {
          toValue: 0,
          duration: 1100,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );

    animation.start();

    return () => animation.stop();
  }, [badgeFloat]);

  // Value pop animation
  useEffect(() => {
    Animated.spring(valueScale, {
      toValue: 1,
      speed: 12,
      bounciness: 5,
      useNativeDriver: true,
    }).start();

    return () => {
      valueScale.stopAnimation();
    };
  }, [valueScale]);

  return (
    <View style={styles.statCard}>

      {/* ICON CIRCLE */}

      <Animated.View
        style={[
          styles.statIconCircle,
          {
            backgroundColor: iconBackground,
            transform: [
              { scale: iconPulse },
              { translateY: iconFloat },
            ],
          },
        ]}
      >
        <Image
          source={icon}
          style={styles.statIcon}
          resizeMode="contain"
        />
      </Animated.View>

      {/* STAT VALUE */}

      <Animated.Text
        style={[
          styles.statValue,
          {
            transform: [{ scale: valueScale }],
          },
        ]}
      >
        {value}
      </Animated.Text>

      {/* BADGE */}

      <Animated.View
        style={[
          styles.statBadge,
          {
            backgroundColor: badgeBackground,
            transform: [{ translateY: badgeFloat }],
          },
        ]}
      >
        <Text style={styles.statBadgeText}>
          {badge}
        </Text>
      </Animated.View>

      {/* LABEL */}

      <Text style={styles.statLabel}>
        {label}
      </Text>

    </View>
  );
}

// --------------------------------
// STYLES
// --------------------------------

const styles = StyleSheet.create({
  statCard: {
    flex: 1,
    minHeight: 178,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: COLORS.gold,
    backgroundColor: COLORS.paleYellow,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 15,
    elevation: 4,
  },

  statIconCircle: {
    width: 70,
    height: 70,
    borderRadius: 40,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },

  statIcon: {
    width: 77,
    height: 77,
  },

  statValue: {
    color: COLORS.dashboardInk,
    fontSize: 25,
    fontWeight: "700",
  },

  statBadge: {
    minWidth: 68,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 18,
    alignItems: "center",
    marginTop: 7,
  },

  statBadgeText: {
    color: "#544A20",
    fontSize: 14,
    fontWeight: "700",
  },

  statLabel: {
    color: COLORS.dashboardMuted,
    fontSize: 12,
    fontWeight: "700",
    marginTop: 7,
    textAlign: "center",
  },
});
