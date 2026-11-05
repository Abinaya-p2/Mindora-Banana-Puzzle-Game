
import React from "react";
import {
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

type GameDashboardProps = {
  playerName?: string;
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

export default function GameDashboard({
  playerName = "Abi",
  streak = 3,
  dailyCompleted = 35,
  dailyTarget = 40,
  totalScore = 420,
  personalBest = 180,
  puzzlesSolved = 34,
  onNavigate,
  onPlayLevel,
  onBack,
  onLogout,
}: GameDashboardProps) {
  const progress =
    dailyTarget > 0
      ? Math.min(dailyCompleted / dailyTarget, 1)
      : 0;

  const percentage = Math.round(progress * 100);

  const navigate = (tab: NavigationTab) => {
    if (onNavigate) {
      onNavigate(tab);
    } else {
      Alert.alert("Navigation", `${tab} screen will open here.`);
    }
  };

  const playLevel = (level: number) => {
    if (onPlayLevel) {
      onPlayLevel(level);
    } else {
      Alert.alert("Mindora", `Level ${level} selected!`);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={COLORS.header}
      />

      {/* HEADER */}
      <View style={styles.header}>
        {/* BACK BUTTON */}
        <TouchableOpacity
          style={styles.backButton}
          onPress={
            onBack ??
            (() => Alert.alert("Mindora", "Back pressed"))
          }
          activeOpacity={0.8}
        >
          <Ionicons
            name="arrow-back"
            size={29}
            color={COLORS.dashboardInk}
          />
        </TouchableOpacity>

        {/* LOGOUT BUTTON */}
        <TouchableOpacity
          style={styles.logoutButton}
          onPress={
            onLogout ??
            (() => Alert.alert("Mindora", "Logout pressed"))
          }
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

          <Image
            source={require("../assets/images/avatar_abi.png")}
            style={styles.welcomeAvatar}
            resizeMode="cover"
          />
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
            value={String(totalScore)}
            badge="pts"
            label="Total Score"
            iconBackground="#FFE18B"
            badgeBackground="#FFD21A"
          />

          <StatCard
            icon={require("../assets/images/icon_medal.png")}
            value={String(personalBest)}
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
              3 of 3 open
            </Text>
          </View>
        </View>

        {/* LEVEL 1 */}
        <LevelCard
          level={1}
          title="Easy"
          status="UNLOCKED / COMPLETED"
          points="10 pts per puzzle"
          time="45s"
          questions="5 questions"
          buttonText="Play Level 1"
          unlocked
          onPress={() => playLevel(1)}
        />

        {/* LEVEL 2 */}
        <LevelCard
          level={2}
          title="Medium"
          status="UNLOCKED"
          points="20 pts per puzzle"
          time="30s"
          questions="8 questions"
          buttonText="Start Level 2"
          currentMission
          onPress={() => playLevel(2)}
        />

        {/* LEVEL 3 - UNLOCKED */}
        <LevelCard
          level={3}
          title="Hard"
          status="UNLOCKED"
          points="30 pts per puzzle"
          time="20s"
          questions="10 questions"
          buttonText="Start Level 3"
          unlocked
          onPress={() => playLevel(3)}
        />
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
