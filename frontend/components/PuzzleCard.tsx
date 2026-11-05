
import React from "react";

import {
  View,
  Text,
  Image,
  ActivityIndicator,
  StyleSheet,
} from "react-native";

import { BananaPuzzle } from "../services/bananaApi";
import { COLORS } from "../styles/commonStyles";
import CustomButton from "./CustomButton";

const FALLBACK_IMAGE = require("../assets/images/puzzle-fallback.png");

type Props = {
  puzzle: BananaPuzzle | null;
  loading: boolean;
  imageFailed: boolean;
  apiError: string;
  paused: boolean;
  compact?: boolean;
  onImageError: () => void;
  onQuit: () => void;
  onSkip: () => void;
  onPause: () => void;
  onRetry: () => void;
};

export default function PuzzleCard({
  puzzle,
  loading,
  imageFailed,
  apiError,
  paused,
  compact = false,
  onImageError,
  onQuit,
  onSkip,
  onPause,
  onRetry,
}: Props) {
  return (
    <View
      style={[
        styles.gameCard,
        compact && styles.compactCard,
      ]}
    >

      {/* PUZZLE TITLE */}

      {!compact && (
        <>
          <Text style={styles.gameTitle}>
            Find the Missing Digit
          </Text>

          <Text style={styles.gameSubtitle}>
            Math Logic Puzzle
          </Text>
        </>
      )}

      {/* PUZZLE IMAGE */}

      <View
        style={[
          styles.imageFrame,
          compact && styles.compactImageFrame,
        ]}
      >
        {loading ? (
          <View style={styles.imageLoading}>
            <ActivityIndicator
              size="large"
              color={COLORS.teal}
            />

            <Text style={styles.loadingText}>
              Loading puzzle...
            </Text>
          </View>
        ) : (
          <Image
            source={
              puzzle && !imageFailed
                ? { uri: puzzle.question }
                : FALLBACK_IMAGE
            }
            style={styles.puzzleImage}
            resizeMode="contain"
            onError={onImageError}
          />
        )}
      </View>

      {/* ERROR MESSAGE */}

      {!!apiError && (
        <Text
          style={styles.errorText}
          numberOfLines={2}
        >
          {apiError}
        </Text>
      )}

      {/* QUIT, SKIP AND PAUSE BUTTONS */}

      <View
        style={[
          styles.actionRow,
          compact && styles.compactActionRow,
        ]}
      >
        <CustomButton
          title=""
          imageType="quit"
          onPress={onQuit}
          imageWidth={compact ? 68 : 105}
          imageHeight={compact ? 30 : 52}
          style={styles.actionButton}
        />

        <CustomButton
          title=""
          imageType="skip"
          onPress={onSkip}
          imageWidth={compact ? 75 : 115}
          imageHeight={compact ? 30 : 52}
          style={styles.actionButton}
        />

        <CustomButton
          title=""
          imageType={paused ? "resume" : "pause"}
          onPress={onPause}
          imageWidth={compact ? 75 : 115}
          imageHeight={compact ? 30 : 52}
          style={styles.actionButton}
        />
      </View>

      {/* RETRY BUTTON */}

      {!loading && !puzzle && (
        <View style={styles.retryContainer}>
          <CustomButton
            title=""
            imageType="retry"
            onPress={onRetry}
            imageWidth={145}
            imageHeight={48}
            style={styles.centerButton}
          />
        </View>
      )}

    </View>
  );
}

const styles = StyleSheet.create({

  gameCard: {
    flex: 1,
    minHeight: 0,
    backgroundColor: COLORS.white,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: COLORS.gold,
    padding: 10,
    elevation: 2,
  },

  compactCard: {
    padding: 5,
  },

  gameTitle: {
    fontSize: 18,
    fontWeight: "900",
    color: COLORS.dashboardInk,
    textAlign: "center",
    marginBottom: 5,
  },

  gameSubtitle: {
    fontSize: 12,
    color: COLORS.dashboardMuted,
    textAlign: "center",
    marginBottom: 7,
  },

  imageFrame: {
    flex: 1,
    minHeight: 65,
    width: "100%",
    borderRadius: 12,
    backgroundColor: "#FFFBEA",
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },

  compactImageFrame: {
    flex: 1,
    minHeight: 90,
    borderRadius: 10,
  },

  puzzleImage: {
    width: "100%",
    height: "100%",
  },

  imageLoading: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFBEA",
    zIndex: 1,
  },

  loadingText: {
    marginTop: 6,
    color: COLORS.dashboardMuted,
    fontWeight: "600",
    fontSize: 12,
  },

  errorText: {
    color: COLORS.dashboardRed,
    fontSize: 11,
    marginTop: 4,
    textAlign: "center",
  },

  actionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    gap: 3,
    marginTop: 5,
  },

  compactActionRow: {
    marginTop: 2,
    gap: 2,
  },

  actionButton: {
    flex: 1,
    alignItems: "center",
  },

  retryContainer: {
    alignItems: "center",
    marginTop: 4,
  },

  centerButton: {
    alignItems: "center",
  },

});
