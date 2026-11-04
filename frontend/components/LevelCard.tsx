
import React, { useEffect, useRef } from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Easing,
} from "react-native";

import { COLORS } from "../styles/commonStyles";
import InfoPill from "./InfoPill";

type LevelCardProps = {
  level: number;
  title: string;
  status: string;
  points: string;
  time: string;
  questions: string;
  buttonText: string;
  unlocked?: boolean;
  currentMission?: boolean;
  locked?: boolean;
  onPress: () => void;
};

export default function LevelCard({
  level,
  title,
  status,
  points,
  time,
  questions,
  unlocked = false,
  currentMission = false,
  locked = false,
  onPress,
}: LevelCardProps) {
  // IMAGES

  const levelImage =
    level === 1
      ? require("../assets/images/level_1.png")
      : level === 2
      ? require("../assets/images/level_2.png")
      : require("../assets/images/level_3.png");

  const buttonImage =
    level === 1
      ? require("../assets/images/level_1_button.png")
      : level === 2
      ? require("../assets/images/level_2_button.png")
      : require("../assets/images/level_3_button.png");

  const isStandardLevel = level === 1;
  const isEliteLevel = level === 2 || level === 3;

  // ANIMATION VALUES

  const levelPulse = useRef(new Animated.Value(1)).current;
  const badgeFloat = useRef(new Animated.Value(0)).current;
  const missionPulse = useRef(new Animated.Value(1)).current;
  const buttonScale = useRef(new Animated.Value(1)).current;

  // LEVEL NUMBER PULSE

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(levelPulse, {
          toValue: 1.07,
          duration: 1000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(levelPulse, {
          toValue: 1,
          duration: 1000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );

    animation.start();

    return () => animation.stop();
  }, [levelPulse]);

  // STANDARD / ELITE FLOAT ANIMATION

  useEffect(() => {
    if (!isStandardLevel && !isEliteLevel) return;

    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(badgeFloat, {
          toValue: -4,
          duration: 900,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(badgeFloat, {
          toValue: 0,
          duration: 900,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );

    animation.start();

    return () => animation.stop();
  }, [badgeFloat, isStandardLevel, isEliteLevel]);

  // CURRENT MISSION PULSE

  useEffect(() => {
    if (!currentMission) return;

    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(missionPulse, {
          toValue: 1.12,
          duration: 750,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(missionPulse, {
          toValue: 1,
          duration: 750,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );

    animation.start();

    return () => animation.stop();
  }, [currentMission, missionPulse]);

  // PLAY BUTTON PRESS ANIMATION

  const handlePressIn = () => {
    Animated.spring(buttonScale, {
      toValue: 0.94,
      useNativeDriver: true,
      speed: 25,
      bounciness: 4,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(buttonScale, {
      toValue: 1,
      useNativeDriver: true,
      speed: 20,
      bounciness: 6,
    }).start();
  };

  // UI

  return (
    <View
      style={[
        styles.levelCard,
        unlocked && styles.easyCard,
        currentMission && styles.missionCard,
        locked && styles.lockedCard,
      ]}
    >
      {/* CURRENT MISSION BADGE */}

      {currentMission && (
        <View style={styles.missionBadge}>
          <Animated.View
            style={{
              transform: [{ scale: missionPulse }],
            }}
          >
            <Image
              source={require("../assets/images/icon_mission.png")}
              style={styles.missionIcon}
              resizeMode="contain"
            />
          </Animated.View>

          <Text style={styles.missionText}>
            CURRENT MISSION
          </Text>
        </View>
      )}

      {/* LEVEL HEADER */}

      <View style={styles.levelTopRow}>
        <Animated.View
          style={[
            styles.levelNumber,
            {
              transform: [{ scale: levelPulse }],
            },
          ]}
        >
          <Image
            source={levelImage}
            style={styles.levelNumberImage}
            resizeMode="contain"
          />
        </Animated.View>

        <View style={styles.levelTitleArea}>
          <Text
            style={styles.levelTitle}
            numberOfLines={1}
          >
            Level {level}: {title}
          </Text>

          <Text
            style={[
              styles.levelStatus,
              locked && styles.lockedStatus,
              unlocked && styles.unlockedStatus,
            ]}
          >
            {status}
          </Text>
        </View>

        {/* ELITE BADGE */}

        {isEliteLevel && (
          <Animated.View
            style={[
              styles.levelBadge,
              styles.eliteBadge,
              {
                transform: [{ translateY: badgeFloat }],
              },
            ]}
          >
            <Image
              source={require("../assets/images/icon_elite.png")}
              style={styles.levelBadgeIcon}
              resizeMode="contain"
            />

            <Text style={styles.eliteText}>
              Elite
            </Text>
          </Animated.View>
        )}

        {/* STANDARD BADGE */}

        {isStandardLevel && (
          <Animated.View
            style={[
              styles.levelBadge,
              styles.standardBadge,
              {
                transform: [{ translateY: badgeFloat }],
              },
            ]}
          >
            <Image
              source={require("../assets/images/icon_standard.png")}
              style={styles.levelBadgeIcon}
              resizeMode="contain"
            />

            <Text style={styles.standardText}>
              Standard
            </Text>
          </Animated.View>
        )}
      </View>

      {/* LEVEL INFORMATION */}

      <View style={styles.levelInfoRow}>
        <InfoPill
          icon={require("../assets/images/icon_star_coin.png")}
          text={points}
        />

        <InfoPill
          icon={require("../assets/images/icon_time.png")}
          text={time}
        />

        <InfoPill
          icon={require("../assets/images/icon_question.png")}
          text={questions}
        />
      </View>

      {/* LEVEL BUTTONS - ALL SAME SIZE */}

      <Animated.View
        style={[
          styles.levelButtonImageWrapper,
          {
            transform: [{ scale: buttonScale }],
          },
        ]}
      >
        <TouchableOpacity
          style={styles.levelButtonTouchable}
          onPress={onPress}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          disabled={locked}
          activeOpacity={1}
        >
          <Image
            source={buttonImage}
            style={styles.levelButtonImage}
            resizeMode="contain"
          />
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
}

// STYLES

const styles = StyleSheet.create({
  levelCard: {
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: COLORS.gold,
    backgroundColor: "#F2E7B9",
    padding: 15,
    marginHorizontal: 4,
    marginBottom: 23,
    minHeight: 252,
    justifyContent: "space-between",
    elevation: 4,
  },

  easyCard: {
    backgroundColor: COLORS.cardYellow,
  },

  missionCard: {
    backgroundColor: "#c9ae5d",
    borderColor: "#977f3c",
    borderWidth: 4,
    paddingTop: 43,
    minHeight: 265,
  },

  lockedCard: {
    backgroundColor: "#F6E4AD",
    borderColor: "#E8D49C",
    minHeight: 245,
  },

  /* CURRENT MISSION */

  missionBadge: {
    position: "absolute",
    top: -17,
    right: 15,
    minWidth: 178,
    height: 36,
    borderRadius: 24,
    backgroundColor: "#ffdb4d",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingHorizontal: 12,
  },

  missionIcon: {
    width: 35,
    height: 35,
  },

  missionText: {
    color: "#141a14",
    fontSize: 12,
    fontWeight: "900",
  },

  /* LEVEL HEADER */

  levelTopRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  levelNumber: {
    width: 80,
    height: 80,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },

  levelNumberImage: {
    width: 55,
    height: 72,
  },

  levelTitleArea: {
    flex: 1,
    minWidth: 0,
    marginLeft: 5,
    marginRight: 3,
  },

  levelTitle: {
    color: COLORS.dashboardInk,
    fontSize: 18,
    fontWeight: "700",
  },

  levelStatus: {
    color: COLORS.blue,
    fontSize: 14,
    fontWeight: "800",
    marginTop: 7,
  },

  unlockedStatus: {
    color: COLORS.blue,
  },

  lockedStatus: {
    color: COLORS.dashboardRed,
  },

  /* BADGES */

  levelBadge: {
    borderRadius: 29,
    paddingHorizontal: 7,
    paddingVertical: 2,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    flexShrink: 0,
  },

  eliteBadge: {
    backgroundColor: "#C99A36",
  },

  standardBadge: {
    backgroundColor: "#C99A36",
  },

  levelBadgeIcon: {
    width: 36,
    height: 36,
  },

  eliteText: {
    color: "#464030",
    fontSize: 14,
    fontWeight: "700",
  },

  standardText: {
    color: "#4A3B18",
    fontSize: 14,
    fontWeight: "700",
  },

  /* INFORMATION PILLS */

  levelInfoRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 13,
    marginTop: 24,
    marginBottom: 18,
  },

  /* ALL THREE BUTTONS SAME SIZE */

  levelButtonImageWrapper: {
    width: "100%",
    height: 65,
    marginTop: 1,
    paddingHorizontal: 5,
    alignItems: "center",
    justifyContent: "center",
  },

  levelButtonTouchable: {
    width: "100%",
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
  },

  levelButtonImage: {
    width: "100%",
    height: 65,
  },
});
