import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { COLORS } from "../styles/commonStyles";

export default function LevelInfo() {
  return (
    <View style={styles.levelRow}>
      <View>
        <Text style={styles.levelTitle}>Level 1: Easy</Text>

        <Text style={styles.levelSubtitle}>
          Solve puzzles and earn points!
        </Text>
      </View>

      <View style={styles.pointsBadge}>
        <Text style={styles.pointsText}>+10 pts</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  levelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 17,
  },

  levelTitle: {
    fontSize: 24,
    fontWeight: "800",
    color: COLORS.dashboardInk,
  },

  levelSubtitle: {
    fontSize: 16,
    color: COLORS.dashboardMuted,
    marginTop: 4,
    fontWeight: "800",
  },

  pointsBadge: {
    backgroundColor: "#FFE18B",
    paddingHorizontal: 15,
    paddingVertical: 9,
    borderRadius: 18,
  },

  pointsText: {
    color: COLORS.dashboardInk,
    fontWeight: "800",
    fontSize: 15,
  },
});