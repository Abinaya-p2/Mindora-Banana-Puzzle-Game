
import React from "react";
import { View, Text, Image, StyleSheet } from "react-native";
import { COLORS } from "../styles/commonStyles";

type Props = {
  score: number;
  time: number;
};

export default function GameStats({ score, time }: Props) {
  return (
    <View style={styles.statsRow}>

      {/* SCORE */}
      <View style={styles.statBox}>
        <Image
          source={require("../assets/images/icon_medal.png")}
          style={styles.gameIcon}
          resizeMode="contain"
        />

        <View style={styles.textContainer}>
          <Text style={styles.statLabel}>SCORE</Text>
          <Text style={styles.statValue}>{score}</Text>
        </View>
      </View>

      {/* TIME LEFT */}
      <View style={styles.statBox}>
        <Image
          source={require("../assets/images/icon_time.png")}
          style={styles.gameIcon}
          resizeMode="contain"
        />

        <View style={styles.textContainer}>
          <Text style={styles.statLabel}>TIME LEFT</Text>

          <Text
            style={[
              styles.statValue,
              time <= 10 && styles.dangerTime,
            ]}
          >
            {time}s
          </Text>
        </View>
      </View>

    </View>
  );
}

const styles = StyleSheet.create({
  statsRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 16,
  },

  statBox: {
    flex: 1,
    minHeight: 100,
    borderRadius: 15,
    backgroundColor: COLORS.paleYellow,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 10,
    paddingVertical: 12,
    gap: 10,
    elevation: 2,
  },

  gameIcon: {
    width: 55,
    height: 55,
    resizeMode: "contain",
  },

  textContainer: {
    flexDirection: "column",
    alignItems: "flex-start",
    justifyContent: "center",
  },

  statLabel: {
    color: COLORS.dashboardMuted,
    fontSize: 15,
    fontWeight: "700",
  },

  statValue: {
    color: COLORS.dashboardInk,
    fontSize: 29,
    fontWeight: "900",
    marginTop: 1,
  },

  dangerTime: {
    color: COLORS.dashboardRed,
  },
});
