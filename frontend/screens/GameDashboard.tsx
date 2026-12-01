
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import { NavigationTab } from "../navigation/navigation";
import { COLORS } from "../styles/commonStyles";

import StatCard from "../components/StatCard";
import LevelCard from "../components/LevelCard";
import NavItem from "../components/NavItem";

import {
  initializeGameProgress,
  getDashboardProgress,
  GameLevel,
} from "../services/gameProgressApi";

import {
  getGameStatistics,
  GameStatistics,
} from "../services/api";

// ==========================================
// PROPS
// ==========================================

type GameDashboardProps = {
  playerName?: string;
  profileImage?: string | null;
  streak?: number;
  dailyCompleted?: number;
  dailyTarget?: number;
  totalScore?: number;
  personalBest?: number;
  puzzlesSolved?: number;
  onNavigate?: (tab: NavigationTab) => void;
  onPlayLevel?: (level: number) => void;
  onBack?: () => void;
  onLogout?: () => void;
};

// ==========================================
// LEVEL CONFIGURATION
// ==========================================

const LEVEL_CONFIG = [
  {
    level: 1,
    title: "Easy",
    points: "10 pts per puzzle",
    time: "45s",
    questions: "3 questions",
    buttonText: "Play Level 1",
  },
  {
    level: 2,
    title: "Medium",
    points: "20 pts per puzzle",
    time: "30s",
    questions: "5 questions",
    buttonText: "Start Level 2",
  },
  {
    level: 3,
    title: "Hard",
    points: "30 pts per puzzle",
    time: "20s",
    questions: "7 questions",
    buttonText: "Start Level 3",
  },
];

// ==========================================
// GAME DASHBOARD
// ==========================================

export default function GameDashboard({
  playerName = "Player",
  profileImage = null,
  streak = 0,
  dailyCompleted = 0,
  dailyTarget = 40,
  puzzlesSolved = 0,
  onNavigate,
  onPlayLevel,
  onBack,
  onLogout,
}: GameDashboardProps) {
  // Level progress state
  const [levelProgress, setLevelProgress] = useState<GameLevel[]>([]);

  // Game statistics state
  const [statistics, setStatistics] = useState<GameStatistics>({
    total_score: 0,
    personal_best: 0,
    games_played: 0,
    games_won: 0,
    win_rate: 0,
  });

  const [isLoadingProgress, setIsLoadingProgress] = useState(true);
  const [isLoadingStatistics, setIsLoadingStatistics] = useState(true);

  // Handle image loading errors
  const [imageLoadFailed, setImageLoadFailed] = useState(false);

  useEffect(() => {
    setImageLoadFailed(false);
  }, [profileImage]);

  // ==========================================
  // LOAD BACKEND DATA
  // ==========================================

  useEffect(() => {
    let isMounted = true;

    // Load level progress
    const loadGameProgress = async () => {
      try {
        await initializeGameProgress();

        const result = await getDashboardProgress();

        const levelData: GameLevel[] = Array.isArray(result)
          ? result
          : Array.isArray(
              (result as unknown as { progress?: GameLevel[] })?.progress
            )
            ? (result as unknown as { progress: GameLevel[] }).progress
            : [];

        if (isMounted) {
          setLevelProgress(levelData);
        }
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : "Unable to load game progress.";

        if (isMounted) {
          Alert.alert("Game Progress", message);
        }
      } finally {
        if (isMounted) {
          setIsLoadingProgress(false);
        }
      }
    };

    // Load total score and personal best
    const loadGameStatistics = async () => {
      try {
        const result = await getGameStatistics();

        if (isMounted) {
          setStatistics(result);
        }
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : "Unable to load game statistics.";

        if (isMounted) {
          Alert.alert("Game Statistics", message);
        }
      } finally {
        if (isMounted) {
          setIsLoadingStatistics(false);
        }
      }
    };

    loadGameProgress();
    loadGameStatistics();

    return () => {
      isMounted = false;
    };
  }, []);

  // ==========================================
  // DAILY TARGET CALCULATION
  // ==========================================

  const progress =
    dailyTarget > 0
      ? Math.min(dailyCompleted / dailyTarget, 1)
      : 0;

  const percentage = Math.round(progress * 100);

  // Count unlocked levels
  const unlockedCount = levelProgress.filter(
    (item) => item.is_unlocked
  ).length;

  // ==========================================
  // NAVIGATION
  // ==========================================

  const navigate = (tab: NavigationTab) => {
    if (onNavigate) {
      onNavigate(tab);
    } else {
      Alert.alert("Navigation", `${tab} screen will open here.`);
    }
  };

  // ==========================================
  // PLAY LEVEL
  // ==========================================

  const playLevel = (level: number) => {
    const selectedLevel = levelProgress.find(
      (item) => item.level_number === level
    );

    if (!selectedLevel?.is_unlocked) {
      Alert.alert(
        "Level Locked",
        "Complete the previous level to unlock this level."
      );
      return;
    }

    if (onPlayLevel) {
      onPlayLevel(level);
    } else {
      Alert.alert("Mindora", `Level ${level} selected!`);
    }
  };

  // ==========================================
  // PROFILE IMAGE
  // ==========================================

  const hasProfileImage =
    !!profileImage?.trim() && !imageLoadFailed;

  // ==========================================
  // UI
  // ==========================================

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={COLORS.header}
      />

      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={onBack ?? (() => Alert.alert("Mindora", "Back pressed"))}
          activeOpacity={0.8}
        >
          <Ionicons
            name="arrow-back"
            size={29}
            color={COLORS.dashboardInk}
          />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.logoutButton}
          onPress={onLogout ?? (() => Alert.alert("Mindora", "Logout pressed"))}
          activeOpacity={0.8}
        >
          <Image
            source={require("../assets/images/icon_logout.png")}
            style={styles.logoutIcon}
            resizeMode="contain"
          />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* WELCOME CARD */}
        <View style={styles.welcomeCard}>
          <View style={styles.welcomeTextArea}>
            <View style={styles.streakBadge}>
              <Image
                source={require("../assets/images/icon_streak.png")}
                style={styles.smallBadgeIcon}
                resizeMode="contain"
              />

              <Text style={styles.streakText}>
                {streak}-Day Streak!
              </Text>
            </View>

            <Text style={styles.welcomeTitle}>
              Hi, {playerName}!
            </Text>

            <Text style={styles.welcomeSubtitle}>
              Ready to solve today's math puzzles?
            </Text>
          </View>

          {/* CURRENT USER PROFILE IMAGE OR DEFAULT AVATAR */}
          {hasProfileImage ? (
            <Image
              key={profileImage}
              source={{ uri: profileImage! }}
              style={styles.welcomeAvatar}
              resizeMode="cover"
              onError={() => setImageLoadFailed(true)}
            />
          ) : (
            <View style={styles.defaultAvatar}>
              <Ionicons
                name="person"
                size={70}
                color={COLORS.dashboardInk}
              />
            </View>
          )}
        </View>

        {/* DAILY TARGET */}
        <View style={styles.targetCard}>
          <View style={styles.targetTopRow}>
            <View style={styles.targetLabelRow}>
              <Image
                source={require("../assets/images/icon_target.png")}
                style={styles.targetIcon}
                resizeMode="contain"
              />

              <Text style={styles.targetLabel}>
                Daily Target: {dailyCompleted} / {dailyTarget} Puzzles
              </Text>
            </View>

            <Text style={styles.targetPercent}>
              {percentage}%
            </Text>
          </View>

          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                { width: `${percentage}%` },
              ]}
            />
          </View>
        </View>

        {/* STATS */}
        <View style={styles.statsRow}>
          <StatCard
            icon={require("../assets/images/icon_coin.png")}
            value={
              isLoadingStatistics
                ? "..."
                : String(statistics.total_score)
            }
            badge="pts"
            label="Total Score"
            iconBackground="#FFE18B"
            badgeBackground="#FFD21A"
          />

          <StatCard
            icon={require("../assets/images/icon_medal.png")}
            value={
              isLoadingStatistics
                ? "..."
                : String(statistics.personal_best)
            }
            badge="record"
            label="Personal Best"
            iconBackground="#BFE5FF"
            badgeBackground="#BFE5FF"
          />

          <StatCard
            icon={require("../assets/images/icon_solved.png")}
            value={String(puzzlesSolved)}
            badge="solved"
            label="Puzzles"
            iconBackground="#DFE3FF"
            badgeBackground="#EEEEFF"
          />
        </View>

        {/* DIFFICULTY HEADING */}
        <View style={styles.sectionHeading}>
          <View style={styles.sectionTitleRow}>
            <Image
              source={require("../assets/images/icon_puzzle.png")}
              style={styles.sectionIcon}
              resizeMode="contain"
            />

            <Text style={styles.sectionTitle}>
              Choose Difficulty
            </Text>
          </View>

          <View style={styles.openBadge}>
            <Text style={styles.openBadgeText}>
              {isLoadingProgress
                ? "Loading..."
                : `${unlockedCount} of ${LEVEL_CONFIG.length} open`}
            </Text>
          </View>
        </View>

        {isLoadingProgress && (
          <ActivityIndicator
            size="large"
            color={COLORS.dashboardInk}
            style={styles.loadingIndicator}
          />
        )}

        {/* LEVEL CARDS - BACKEND PROGRESS */}
        {LEVEL_CONFIG.map((config) => {
          const backendLevel = levelProgress.find(
            (item) => item.level_number === config.level
          );

          const isUnlocked = backendLevel?.is_unlocked === true;
          const isCompleted = backendLevel?.is_completed === true;

          return (
            <LevelCard
              key={config.level}
              level={config.level}
              title={config.title}
              status={
                isCompleted
                  ? "COMPLETED"
                  : isUnlocked
                    ? "UNLOCKED"
                    : "LOCKED"
              }
              points={config.points}
              time={config.time}
              questions={config.questions}
              buttonText={
                isCompleted
                  ? `Replay Level ${config.level}`
                  : isUnlocked
                    ? config.buttonText
                    : "Locked"
              }
              unlocked={isUnlocked}
              locked={!isUnlocked}
              currentMission={isUnlocked && !isCompleted}
              onPress={() => playLevel(config.level)}
            />
          );
        })}
      </ScrollView>

      {/* BOTTOM NAVIGATION */}
      <View style={styles.bottomNav}>
        <NavItem
          image={require("../assets/images/nav_home.png")}
          label="Home"
          onPress={() => navigate(NavigationTab.HOME)}
          active
        />

        <NavItem
          image={require("../assets/images/nav_ranks.png")}
          label="Ranks"
          onPress={() => navigate(NavigationTab.RANKS)}
        />

        <NavItem
          image={require("../assets/images/nav_history.png")}
          label="History"
          onPress={() => navigate(NavigationTab.HISTORY)}
        />

        <NavItem
          image={require("../assets/images/nav_profile.png")}
          label="Profile"
          onPress={() => navigate(NavigationTab.PROFILE)}
        />
      </View>
    </SafeAreaView>
  );
}

// ======================================
// STYLES
// ======================================

const styles = StyleSheet.create({
  loadingIndicator: {
    marginTop: 20,
    marginBottom: 12,
    alignItems: "center",
    justifyContent: "center",
  },

  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  header: {
    height: 66,
    backgroundColor: COLORS.header,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,
  },

  backButton: {
    width: 48,
    height: 48,
    borderRadius: 25,
    backgroundColor: COLORS.dashboardYellow,
    alignItems: "center",
    justifyContent: "center",
  },

  logoutButton: {
    width: 75,
    height: 75,
    alignItems: "center",
    justifyContent: "center",
  },

  logoutIcon: {
    width: 49,
    height: 49,
  },

  scroll: {
    flex: 1,
  },

  scrollContent: {
    paddingHorizontal: 14,
    paddingTop: 16,
    paddingBottom: 24,
  },

  welcomeCard: {
    minHeight: 218,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: COLORS.gold,
    backgroundColor: COLORS.paleYellow,
    padding: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    elevation: 4,
  },

  welcomeTextArea: {
    flex: 1,
    paddingRight: 8,
  },

  streakBadge: {
    alignSelf: "flex-start",
    minHeight: 48,
    paddingHorizontal: 12,
    borderRadius: 16,
    backgroundColor: "#F5E19A",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 14,
  },

  smallBadgeIcon: {
    width: 29,
    height: 29,
  },

  streakText: {
    color: "#342B12",
    fontSize: 16,
    fontWeight: "800",
  },

  welcomeTitle: {
    color: COLORS.dashboardInk,
    fontSize: 28,
    fontWeight: "800",
  },

  welcomeSubtitle: {
    color: COLORS.dashboardMuted,
    fontSize: 15,
    lineHeight: 25,
    marginTop: 8,
  },

  welcomeAvatar: {
    width: 126,
    height: 126,
    borderRadius: 63,
    marginTop: 0,
  },

  defaultAvatar: {
    width: 90,
    height: 90,
    borderRadius: 63,
    backgroundColor: "#e7da8c",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 0,
  },

  targetCard: {
    marginTop: 10,
    marginHorizontal: 5,
    borderRadius: 17,
    padding: 16,
    backgroundColor: COLORS.paleBlue,
  },

  targetTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },

  targetLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },

  targetIcon: {
    width: 45,
    height: 45,
    marginRight: 2,
  },

  targetLabel: {
    color: COLORS.dashboardMuted,
    fontSize: 16,
    fontWeight: "600",
  },

  targetPercent: {
    color: COLORS.dashboardInk,
    fontSize: 18,
    fontWeight: "800",
  },

  progressTrack: {
    height: 13,
    borderRadius: 9,
    backgroundColor: COLORS.grey,
    overflow: "hidden",
  },

  progressFill: {
    height: "100%",
    borderRadius: 15,
    backgroundColor: COLORS.dashboardYellow,
  },

  statsRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 14,
    marginHorizontal: 4,
  },

  sectionHeading: {
    marginTop: 26,
    marginBottom: 11,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 6,
  },

  sectionTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    flex: 3,
  },

  sectionIcon: {
    width: 45,
    height: 45,
    marginRight: 0,
  },

  sectionTitle: {
    color: COLORS.dashboardInk,
    fontSize: 22,
    fontWeight: "700",
  },

  openBadge: {
    backgroundColor: "#f0c674",
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },

  openBadgeText: {
    color: COLORS.dashboardMuted,
    fontSize: 16,
    fontWeight: "700",
  },

  bottomNav: {
    height: 78,
    backgroundColor: "#FFEA91",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    paddingHorizontal: 10,
    elevation: 10,
  },
});
