import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { COLORS } from "../styles/commonStyles";

type Props = {
  questionNumber: number;
};

export default function PuzzleProgress({ questionNumber }: Props) {
  return (
    <View style={styles.progressCard}>
      <View style={styles.progressHeader}>
        <Text style={styles.progressTitle}>
          Puzzle {questionNumber}
        </Text>

        <Text style={styles.progressSubtitle}>
          Banana Game API
        </Text>
      </View>

      <View style={styles.progressTrack}>
        <View
          style={[
            styles.progressFill,
            {
              width: `${Math.min(
                (questionNumber / 5) * 100,
                100
              )}%`,
            },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  progressCard: {
    backgroundColor: COLORS.paleBlue,
    borderRadius: 15,
    padding: 15,
    marginBottom: 17,
  },

  progressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },

  progressTitle: {
    color: COLORS.dashboardInk,
    fontSize: 16,
    fontWeight: "800",
  },

  progressSubtitle: {
    color: COLORS.dashboardMuted,
    fontSize: 12,
    fontWeight: "600",
  },

  progressTrack: {
    height: 10,
    borderRadius: 8,
    backgroundColor: COLORS.grey,
    overflow: "hidden",
  },

  progressFill: {
    height: "100%",
    borderRadius: 8,
    backgroundColor: COLORS.dashboardYellow,
  },
});