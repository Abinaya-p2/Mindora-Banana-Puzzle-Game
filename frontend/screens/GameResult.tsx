import { NavigationTab } from "../navigation/navigation";
import React from "react";
import {
  View,
  Text,
  Image,
  Animated,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Alert,
} from "react-native";
import type { ImageSourcePropType } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { COLORS } from "../styles/commonStyles";

type GameResultProps = {
  level?: number;
  score?: number;
  correct?: number;
  total?: number;
  timeTaken?: string;
  personalBest?: boolean;
  previousBest?: number;
  profileImage?: string | null;
  onNavigate?: (tab: NavigationTab) => void;
  onNextLevel?: () => void;
  onPlayAgain?: () => void;
  onDashboard?: () => void;
  route?: {
    params?: {
      level?: number;
      score?: number;
      totalScore?: number;
      correct?: number;
      total?: number;
      timeTaken?: string;
      progressSaved?: boolean;
      progressError?: string;
    };
  };
};


export default function GameResult({
  level = 1,
  score = 0,
  correct = 0,
  total = 0,
  timeTaken = "--",
  personalBest = false,
  previousBest = 0,
  profileImage = null,
  onNavigate,
  onNextLevel,
  onPlayAgain,
  onDashboard,
  route,
}: GameResultProps) {
  // Read the values sent from LevelGameScreen through navigation params.
  const resultParams = route?.params ?? {};
  const displayLevel = Number(resultParams.level ?? level);
  const displayScore = Number(resultParams.score ?? score);
  const displayCorrect = Number(resultParams.correct ?? correct);
  const displayTotal = Number(resultParams.total ?? total);
  const displayTimeTaken = resultParams.timeTaken ?? timeTaken;
  const progressSaved = resultParams.progressSaved;
  const progressError = resultParams.progressError;

  const accuracy =
    displayTotal > 0
      ? Math.round((displayCorrect / displayTotal) * 100)
      : 0;
  const hasNextLevel = displayLevel < 3;
  const nextLevel = displayLevel + 1;
  const canPlayNextLevel = hasNextLevel && progressSaved !== false;

  // Slow floating animation for the puzzle background
  const backgroundMove = React.useRef(new Animated.Value(0)).current;

  // Gentle pulse animation for the result icons
  const iconPulse = React.useRef(new Animated.Value(1)).current;

  // Gentle pulse for the Next Level and Play Again buttons
  const buttonPulse = React.useRef(new Animated.Value(1)).current;

  // Gentle pulse for the profile avatars
  const avatarPulse = React.useRef(new Animated.Value(1)).current;

  React.useEffect(() => {
    const iconAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(iconPulse, {
          toValue: 1.12,
          duration: 900,
          useNativeDriver: true,
        }),
        Animated.timing(iconPulse, {
          toValue: 1,
          duration: 900,
          useNativeDriver: true,
        }),
      ])
    );

    iconAnimation.start();
    return () => iconAnimation.stop();
  }, [iconPulse]);

  React.useEffect(() => {
    const buttonAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(buttonPulse, {
          toValue: 1.04,
          duration: 1100,
          useNativeDriver: true,
        }),
        Animated.timing(buttonPulse, {
          toValue: 1,
          duration: 1100,
          useNativeDriver: true,
        }),
      ])
    );

    buttonAnimation.start();
    return () => buttonAnimation.stop();
  }, [buttonPulse]);

  React.useEffect(() => {
    const avatarAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(avatarPulse, {
          toValue: 1.06,
          duration: 1300,
          useNativeDriver: true,
        }),
        Animated.timing(avatarPulse, {
          toValue: 1,
          duration: 1300,
          useNativeDriver: true,
        }),
      ])
    );

    avatarAnimation.start();
    return () => avatarAnimation.stop();
  }, [avatarPulse]);

  React.useEffect(() => {
    const backgroundAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(backgroundMove, {
          toValue: -8,
          duration: 7000,
          useNativeDriver: true,
        }),
        Animated.timing(backgroundMove, {
          toValue: 8,
          duration: 7000,
          useNativeDriver: true,
        }),
        Animated.timing(backgroundMove, {
          toValue: 0,
          duration: 7000,
          useNativeDriver: true,
        }),
      ])
    );

    backgroundAnimation.start();

    return () => backgroundAnimation.stop();
  }, [backgroundMove]);

  const handleNavigate = (tab: NavigationTab) => {
    if (onNavigate) {
      onNavigate(tab);
    } else {
      Alert.alert("Mindora", `${tab} selected`);
    }
  };

  const handleNextLevel = () => {
    if (onNextLevel) {
      onNextLevel();
    } else {
      Alert.alert("Next Level", "Medium level selected!");
    }
  };

  const handlePlayAgain = () => {
    if (onPlayAgain) {
      onPlayAgain();
    } else {
      Alert.alert("Play Again", "Restart your game!");
    }
  };

  const handleDashboard = () => {
    if (onDashboard) {
      onDashboard();
    } else {
      handleNavigate(NavigationTab.HOME);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={COLORS.header}
      />

      <View style={styles.container}>
        {/* SLOW ANIMATED PUZZLE BACKGROUND */}
        <Animated.Image
          source={require("../assets/images/game_result_bg.png")}
          style={[
            styles.animatedBackground,
            { transform: [{ translateY: backgroundMove }] },
          ]}
          resizeMode="cover"
        />

        {/* HEADER */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={handleDashboard}
          >
            <Ionicons
              name="chevron-back"
              size={29}
              color={COLORS.ink}
            />
          </TouchableOpacity>

          <View style={styles.headerTitleContainer}>
            <Text style={styles.logo}>Mindora</Text>
            <Text style={styles.headerSubtitle}>
              Active Puzzle
            </Text>
          </View>

          {/* HEADER PROFILE IMAGE */}
          <Animated.View
            style={{ transform: [{ scale: avatarPulse }] }}
          >
          <TouchableOpacity
            style={styles.profileButton}
            onPress={() =>
              handleNavigate(NavigationTab.PROFILE)
            }
            activeOpacity={0.8}
          >
            <Image
              source={profileImage ? { uri: profileImage } : require("../assets/images/avatar_abi.png")}
              style={styles.headerAvatarImage}
              resizeMode="cover"
            />
          </TouchableOpacity>
          </Animated.View>
        </View>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >

          {/* CENTRE AVATAR */}
          <View style={styles.avatarSection}>
            <Animated.View
              style={[styles.avatar, { transform: [{ scale: avatarPulse }] }]}
            >
              <Image
                source={profileImage ? { uri: profileImage } : require("../assets/images/avatar_abi.png")}
                style={styles.avatarImage}
                resizeMode="cover"
              />
            </Animated.View>

          </View>

          {/* THREE STARS */}
          <View style={styles.starsContainer}>
            <View style={styles.sideStar}>
              <Ionicons
                name="star"
                size={43}
                color={COLORS.gold}
              />
            </View>

            <View style={styles.middleStar}>
              <Ionicons
                name="star"
                size={39}
                color={COLORS.gold}
              />
            </View>

            <View style={styles.sideStar}>
              <Ionicons
                name="star"
                size={43}
                color={COLORS.gold}
              />
            </View>
          </View>

          {/* RESULT TITLE */}
          <Text style={styles.completedTitle}>
            Level Completed! 🎉
          </Text>

          <Text style={styles.description}>
            Outstanding arithmetic deduction.
          </Text>

          {progressSaved === true && (
            <Text style={styles.progressSavedMessage}>
              Progress saved successfully ✓
            </Text>
          )}

          {progressSaved === false && (
            <Text style={styles.progressErrorMessage}>
              Progress could not be saved. Please try again.
            </Text>
          )}

          {/* MAIN SCORE CARD */}
          <View style={styles.scoreCard}>

            {/* PERSONAL BEST */}
            {personalBest && (
              <View style={styles.bestBanner}>
                <Text style={styles.bestText}>
                  NEW PERSONAL BEST! (+{displayScore - previousBest} PTS HIGHER)
                </Text>
              </View>
            )}

            <Text style={styles.scoreLabel}>
              FINAL LOGIC SCORE
            </Text>

            <View style={styles.scoreRow}>
              <Text style={styles.scoreNumber}>
                {displayScore}
              </Text>
              <Text style={styles.pointsText}>
                pts
              </Text>
            </View>

            <View style={styles.rankingBadge}>
              <Text style={styles.rankingText}>
                Top 4% of solvers today
              </Text>
            </View>

            {/* STATISTICS */}
            <View style={styles.statsGrid}>

              {/* CORRECT */}
              <View style={styles.statCard}>
                <View style={styles.statHeader}>
                  <Text style={styles.statTitle}>Correct</Text>
                  <Animated.Image
                    source={require("../assets/images/icon_correct.png")}
                    style={[styles.statIcon, { transform: [{ scale: iconPulse }] }]}
                    resizeMode="contain"
                  />
                </View>

                <Text style={styles.statValue}>
                  {displayCorrect} / {displayTotal}
                </Text>

                <Text style={styles.statFooter}>
                  {accuracy}% Solved
                </Text>
              </View>

              {/* ACCURACY */}
              <View style={styles.statCard}>
                <View style={styles.statHeader}>
                  <Text style={styles.statTitle}>Accuracy</Text>
                  <Animated.Image
                    source={require("../assets/images/icon_accuracy.png")}
                    style={[styles.statIcon, { transform: [{ scale: iconPulse }] }]}
                    resizeMode="contain"
                  />
                </View>

                <Text style={styles.statValue}>
                  {accuracy}%
                </Text>
              </View>

              {/* TIME TAKEN */}
              <View style={styles.statCard}>
                <View style={styles.statHeader}>
                  <Text style={styles.statTitle}>Time Taken</Text>
                  <Animated.Image
                    source={require("../assets/images/icon_time.png")}
                    style={[styles.statIcon, { transform: [{ scale: iconPulse }] }]}
                    resizeMode="contain"
                  />
                </View>

                <Text style={styles.statValue}>
                  {displayTimeTaken}
                </Text>

                <Text style={styles.statFooterGold}>
                  Bonus +15 pts
                </Text>
              </View>

              {/* PROGRESSION */}
              <View style={styles.statCard}>
                <View style={styles.statHeader}>
                  <Text style={styles.statTitle}>Progression</Text>
                  <Animated.Image
                    source={require("../assets/images/icon_progression.png")}
                    style={[styles.statIcon, { transform: [{ scale: iconPulse }] }]}
                    resizeMode="contain"
                  />
                </View>

                <Text style={styles.statValue}>
                  {hasNextLevel ? `Level ${nextLevel}` : "All Levels"}
                </Text>

                <Text style={styles.statFooterGold}>
                  {hasNextLevel ? (progressSaved === false ? "Not saved yet" : "Unlocked! 🔓") : "Completed! 🏆"}
                </Text>
              </View>

            </View>
          </View>

          {/* SESSION ACCOLADES */}
          <View style={styles.accoladesHeader}>
            <View style={styles.accoladesTitleRow}>
              <Animated.Image
                source={require("../assets/images/icon_medal.png")}
                style={[styles.statIcon, { transform: [{ scale: iconPulse }] }]}
                resizeMode="contain"
              />

              <Text style={styles.accoladesTitle}>
                Session Accolades
              </Text>
            </View>

            <Text style={styles.xpText}>
              +35 XP Earned
            </Text>
          </View>

          <View style={styles.accoladeCard}>
            <View style={styles.accoladeIcon}>
              <Animated.Image
                source={require("../assets/images/icon_speed.png")}
                style={[styles.accoladeImage, { transform: [{ scale: iconPulse }] }]}
                resizeMode="contain"
              />
            </View>

            <View style={styles.accoladeContent}>
              <Text style={styles.accoladeName}>
                Speed Demon
              </Text>

              <Text style={styles.accoladeDescription}>
                Completed puzzle in under 90 seconds
              </Text>
            </View>

            <View style={styles.fastBadge}>
              <Text style={styles.fastText}>Fast</Text>
            </View>
          </View>

          {/* ACTION BUTTONS */}
          {canPlayNextLevel && (
            <Animated.View
              style={{ transform: [{ scale: buttonPulse }] }}
            >
              <TouchableOpacity
                style={styles.nextButton}
                onPress={handleNextLevel}
                activeOpacity={0.8}
              >
                <Animated.Image
                  source={require("../assets/images/icon_play.png")}
                  style={[styles.actionIcon, { transform: [{ scale: iconPulse }] }]}
                  resizeMode="contain"
                />

                <Text style={styles.nextButtonText}>
                  Play Next Level (Level {nextLevel})
                </Text>

                <Ionicons
                  name="arrow-forward"
                  size={29}
                  color={COLORS.gold}
                />
              </TouchableOpacity>
            </Animated.View>
          )}

          {!hasNextLevel && (
            <Text style={styles.completedTitle}>
              All levels completed! 🏆
            </Text>
          )}

          <Animated.View
            style={{ transform: [{ scale: buttonPulse }] }}
          >
          <TouchableOpacity
            style={styles.retryButton}
            onPress={handlePlayAgain}
            activeOpacity={0.8}
          >
            <Animated.Image
              source={require("../assets/images/icon_refresh.png")}
              style={[styles.actionIcon, { transform: [{ scale: iconPulse }] }]}
              resizeMode="contain"
            />

            <Text style={styles.retryText}>
              Play Again
            </Text>
          </TouchableOpacity>
          </Animated.View>


        </ScrollView>

        {/* BOTTOM NAVIGATION - PNG IMAGES */}
        <View style={styles.bottomNav}>
          <NavItem
            image={require("../assets/images/nav_home.png")}
            label="Home"
            onPress={() => handleNavigate(NavigationTab.HOME)}
          />

          <NavItem
            image={require("../assets/images/nav_ranks.png")}
            label="Ranks"
            onPress={() => handleNavigate(NavigationTab.RANKS)}
          />

          <NavItem
            image={require("../assets/images/nav_history.png")}
            label="History"
            onPress={() => handleNavigate(NavigationTab.HISTORY)}
          />

          <NavItem
            image={require("../assets/images/nav_profile.png")}
            label="Profile"
            onPress={() => handleNavigate(NavigationTab.PROFILE)}
          />
        </View>

      </View>
    </SafeAreaView>
  );
}

// BOTTOM NAVIGATION ITEM
function NavItem({
  image,
  label,
  onPress,
}: {
  image: ImageSourcePropType;
  label: string;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      style={styles.navItem}
      onPress={onPress}
      activeOpacity={0.75}
    >
      <View style={styles.navIconBox}>
        <Image
          source={image}
          style={styles.navImage}
          resizeMode="contain"
        />

        <Text style={styles.navLabel}>
          {label}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

// STYLES
const styles = StyleSheet.create({
  safeArea: {
    flex:1,
    backgroundColor: "#FFF4C2",
  },

  container: {
    flex: 1,
    backgroundColor: "transparent",
  },

  animatedBackground: {
    position: "absolute",
    width: "110%",
    height: "110%",
    left: "-5%",
    top: "-5%",
  },

  header: {
    height: 65,
    backgroundColor: COLORS.header,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
  },

  backButton: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: COLORS.yellow,
    alignItems: "center",
    justifyContent: "center",
  },

  headerTitleContainer: {
    alignItems: "flex-end",
    flex: 1,
    marginRight: 3,
  },

  logo: {
    fontSize: 26,
    fontWeight: "900",
    color: COLORS.ink,
  },

  headerSubtitle: {
    fontSize: 17,
    fontWeight: "800",
    color: COLORS.blue,
  },

  // HEADER PROFILE IMAGE STYLE
  profileButton: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: COLORS.gold,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    borderWidth: 2,
    borderColor: COLORS.white,
  },

  headerAvatarImage: {
    width: "100%",
    height: "100%",
    borderRadius: 27,
  },

  scroll: {
    flex: 1,
  },

  scrollContent: {
    paddingHorizontal: 26,
    paddingBottom: 28,
  },

  avatarSection: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: 21,
    marginBottom: 18,
  },

  avatar: {
    width: 145,
    height: 145,
    borderRadius: 73,
    backgroundColor: "#F6D9B7",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 4,
    borderColor: "#F3E7C9",
    overflow: "hidden",
  },

  avatarImage: {
    width: "100%",
    height: "100%",
    borderRadius: 73,
  },



  starsContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    marginTop: 2,
    marginBottom: 12,
  },

  sideStar: {
    width: 55,
    height: 55,
    borderRadius: 40,
    backgroundColor: COLORS.yellow,
    alignItems: "center",
    justifyContent: "center",
  },

  middleStar: {
    width: 50,
    height: 50,
    borderRadius: 40,
    backgroundColor: COLORS.yellow,
    alignItems: "center",
    justifyContent: "center",
  },

  completedTitle: {
    fontSize: 27,
    fontWeight: "900",
    color: COLORS.ink,
    textAlign: "center",
  },

  description: {
    fontSize: 17,
    color: COLORS.muted,
    textAlign: "center",
    marginTop: 3,
    marginBottom: 20,
  },

  scoreCard: {
    backgroundColor: COLORS.cream,
    borderRadius: 20,
    borderWidth: 1.8,
    borderColor: COLORS.border,
    paddingHorizontal: 10,
    paddingTop: 14,
    paddingBottom: 17,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.22,
    shadowRadius: 5,
    elevation: 6,
  },

  bestBanner: {
    minHeight: 58,
    borderRadius: 30,
    backgroundColor: "#FFE18B",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 14,
    marginBottom: 20,
  },

  bestText: {
    fontSize: 15,
    fontWeight: "900",
    color: "#3D3210",
    textAlign: "center",
  },

  scoreLabel: {
    fontSize: 15,
    fontWeight: "700",
    color: COLORS.muted,
    textAlign: "center",
    letterSpacing: 0.5,
  },

  scoreRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "baseline",
    marginTop: 3,
  },

  scoreNumber: {
    fontSize: 44,
    fontWeight: "900",
    color: COLORS.gold,
  },

  pointsText: {
    fontSize: 24,
    fontWeight: "900",
    color: COLORS.yellowDark,
    marginLeft: 6,
  },

  rankingBadge: {
    alignSelf: "center",
    backgroundColor: COLORS.lightPurple,
    borderRadius: 18,
    paddingHorizontal: 28,
    paddingVertical: 1,
    marginTop: 8,
    marginBottom: 20,
  },

  rankingText: {
    color: COLORS.blue,
    fontSize: 15,
    fontWeight: "800",
  },

  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 14,
  },

  statCard: {
    width: "47%",
    minHeight: 20,
    borderRadius: 17,
    backgroundColor: COLORS.lightPurple,
    padding: 5,
  },

  statHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  // PNG ICON STYLES
  statIcon: {
    width: 57,
    height: 57,
  },

  accoladeImage: {
    width: 50,
    height: 50,
  },

  actionIcon: {
    width: 70,
    height: 70,
  },

  statTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: COLORS.muted,
  },

  statValue: {
    fontSize: 17,
    fontWeight: "800",
    color: COLORS.ink,
    marginTop: 5,
  },

  statFooter: {
    fontSize: 13,
    fontWeight: "800",
    color: COLORS.blue,
    marginTop: 4,
  },

  statFooterGold: {
    fontSize: 16,
    fontWeight: "800",
    color: COLORS.gold,
    marginTop: 3,
  },

  accoladesHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 10,
    marginBottom: 15,
  },

  accoladesTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap:0.1,
  },

  accoladesTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: COLORS.ink,
  },

  xpText: {
    fontSize: 15,
    fontWeight: "900",
    color: COLORS.blue,
  },

  accoladeCard: {
    minHeight: 95,
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 2,
    flexDirection: "row",
    alignItems: "center",
    gap: 1,
    marginBottom: 20,
    elevation: 3,
  },

  accoladeIcon: {
    width: 69,
    height: 69,
    borderRadius: 37,
    alignItems: "center",
    justifyContent: "center",
  },

  accoladeContent: {
    flex: 1,
  },

  accoladeName: {
    fontSize: 18,
    fontWeight: "800",
    color: COLORS.ink,
  },

  accoladeDescription: {
    fontSize: 14,
    color: COLORS.muted,
    marginTop: 4,
  },

  fastBadge: {
    backgroundColor: COLORS.lightBlue,
    borderRadius: 20,
    paddingHorizontal: 18,
    paddingVertical: 5,
  },

  fastText: {
    fontSize: 14,
    fontWeight: "900",
    color: "#005578",
  },

  nextButton: {
    minHeight: 10,
    backgroundColor: COLORS.yellow,
    borderRadius: 19,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    paddingHorizontal: 18,
    marginBottom: 14,
    elevation: 3,
  },

  nextButtonText: {
    color: COLORS.gold,
    fontSize: 16,
    fontWeight: "900",
  },

  retryButton: {
    minHeight: 10,
    backgroundColor: COLORS.lightBlue,
    borderRadius: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 14,
    marginBottom: 14,
  },

  retryText: {
    color: "#005578",
    fontSize: 17,
    fontWeight: "900",
  },

  bottomNav: {
    height: 78,
    backgroundColor: "#FFE99B",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    paddingHorizontal: 10,
  },

  navItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  navIconBox: {
    width: "83%",
    height: 69,
    borderRadius: 15,
    backgroundColor: "#F4D76E",
    alignItems: "center",
    justifyContent: "center",
  },

  navImage: {
    width: 50,
    height: 50,
    marginBottom: 2,
  },

  navLabel: {
    fontSize: 12,
    fontWeight: "900",
    color: "#62552D",
  },

  progressSavedMessage: {
    color: "#247A3D",
    fontSize: 14,
    fontWeight: "800",
    textAlign: "center",
    marginTop: -12,
    marginBottom: 14,
  },

  progressErrorMessage: {
    color: "#B42318",
    fontSize: 14,
    fontWeight: "800",
    textAlign: "center",
    marginTop: -12,
    marginBottom: 14,
    paddingHorizontal: 12,
  },
});