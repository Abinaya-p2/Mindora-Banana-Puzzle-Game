import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  ImageBackground,
  ScrollView,
  StatusBar,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { getCurrentUser, getProfileImageUrl } from "../services/api";
import { getDashboardProgress, GameLevel } from "../services/gameProgressApi";
import { NavigationTab } from "../navigation/navigation";
import NavItem from "../components/NavItem";

import styles from "../styles/historyStyles";
import commonHeaderStyles from "../styles/commonHeaderStyles";
import historySummaryStyles from "../styles/historySummaryStyles";
import historyEmptyStyles from "../styles/historyEmptyStyles";
import historyLevelStyles from "../styles/historyLevelStyles";

type Props = {
  navigation?: any;
  onBack?: () => void;
};

const NAV = [
  { tab: NavigationTab.HOME, label: "Home", image: require("../assets/images/nav_home.png") },
  { tab: NavigationTab.RANKS, label: "Ranks", image: require("../assets/images/nav_ranks.png") },
  { tab: NavigationTab.HISTORY, label: "History", image: require("../assets/images/nav_history.png") },
  { tab: NavigationTab.PROFILE, label: "Profile", image: require("../assets/images/nav_profile.png") },
] as const;

export default function HistoryScreen({ navigation, onBack }: Props) {
  const [items, setItems] = useState<GameLevel[]>([]);
  const [loading, setLoading] = useState(true);
  const [username, setUsername] = useState("Player");
  const [email, setEmail] = useState("");
  const [avatar, setAvatar] = useState<any>(require("../assets/images/avatar_abi.png"));
  const insets = useSafeAreaInsets();

  const loadHistory = useCallback(async () => {
    try {
      setLoading(true);

      const [progress, currentUser] = await Promise.all([
        getDashboardProgress(),
        getCurrentUser(),
      ]);

      const completedLevels = (Array.isArray(progress) ? progress : [])
        .filter((item) => item.is_completed || Number(item.highest_score) > 0)
        .sort((a, b) => a.level_number - b.level_number);

      setItems(completedLevels);
      setUsername(currentUser.username || "Player");
      setEmail(currentUser.email || "");
      const imageUrl = getProfileImageUrl(currentUser.profile_image);
      if (imageUrl) setAvatar({ uri: imageUrl });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unable to load game history.";
      Alert.alert("Game History", message);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadHistory();
    }, [loadHistory])
  );

  const handleTabPress = (tab: NavigationTab) => {
    switch (tab) {
      case NavigationTab.HOME:
        navigation?.navigate?.("Dashboard");
        break;
      case NavigationTab.RANKS:
        navigation?.navigate?.("Leaderboard");
        break;
      case NavigationTab.HISTORY:
        // Already on History screen.
        break;
      case NavigationTab.PROFILE:
        navigation?.navigate?.("Profile");
        break;
      default:
        break;
    }
  };

  const goBack = () => {
    if (onBack) onBack();
    else if (navigation?.canGoBack?.()) navigation.goBack();
    else navigation?.navigate?.("Dashboard");
  };

  const completedCount = items.filter((item) => item.is_completed).length;
  const bestScore = items.reduce(
    (best, item) => Math.max(best, Number(item.highest_score) || 0),
    0
  );

  const levelArtwork = [
    require("../assets/images/icon_hint.png"),
    require("../assets/images/icon_puzzle.png"),
    require("../assets/images/icon_target.png"),
  ];

  return (
    <ImageBackground
      source={require("../assets/images/puzzle_yellow_background_4.png")}
      style={styles.root}
      resizeMode="cover"
    >
      <StatusBar barStyle="dark-content" backgroundColor="#E9E09B" />

      {/* Profile header */}
      <View style={styles.header}>
        <TouchableOpacity style={commonHeaderStyles.backButton} onPress={goBack} activeOpacity={0.8}>
          <Ionicons name="chevron-back" size={29} color="#111A33" />
        </TouchableOpacity>

        <View style={commonHeaderStyles.headerTitleContainer}>
          <Text style={commonHeaderStyles.username} numberOfLines={1}>{username}</Text>
          <Text style={commonHeaderStyles.email} numberOfLines={1}>{email || "Game History"}</Text>
        </View>

        <TouchableOpacity
          style={commonHeaderStyles.profileButton}
          onPress={() => navigation?.navigate?.("Profile")}
          activeOpacity={0.8}
        >
          <Image source={avatar} style={commonHeaderStyles.avatar} resizeMode="cover" />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Page title */}
        <View style={styles.titleRow}>
          <Image
            source={require("../assets/images/icon_puzzle.png")}
            style={styles.titleArtwork}
            resizeMode="contain"
          />
          <View style={styles.titleTextWrap}>
            <Text style={styles.pageTitle}>Game History</Text>
            <Text style={styles.pageSubtitle}>Your progress at a glance</Text>
          </View>
        </View>

        {/* Summary cards */}
        <View style={historySummaryStyles.summaryCard}>
          {/* Levels Played */}
          <View style={historySummaryStyles.summaryItem}>
            <View style={historySummaryStyles.summaryIconContainer}>
              <Image
                  source={require("../assets/images/game_controller.png")}
                  style={{ width: 55, height: 65, marginBottom: 2 }}
                  resizeMode="contain"
              />
            </View>
            <Text style={historySummaryStyles.summaryNumber}>{items.length}</Text>
            <Text style={historySummaryStyles.summaryLabel}>Levels Played</Text>
          </View>

          <View style={historySummaryStyles.summaryDivider} />

          {/* Completed */}
          <View style={historySummaryStyles.summaryItem}>
            <View style={historySummaryStyles.summaryIconContainer}>
              <Image
                source={require("../assets/images/icon_crown.png")}
                style={historySummaryStyles.summaryIcon}
                resizeMode="contain"
              />
            </View>
            <Text style={historySummaryStyles.summaryNumber}>{completedCount}</Text>
            <Text style={historySummaryStyles.summaryLabel}>Completed</Text>
          </View>

          <View style={historySummaryStyles.summaryDivider} />

          {/* Best Points */}
          <View style={historySummaryStyles.summaryItem}>
            <View style={historySummaryStyles.summaryIconContainer}>
              <Image
                source={require("../assets/images/icon_trophy.png")}
                style={historySummaryStyles.summaryIcon}
                resizeMode="contain"
              />
            </View>
            <Text style={historySummaryStyles.summaryNumber}>{bestScore}</Text>
            <Text style={historySummaryStyles.summaryLabel}>Best Pts</Text>
          </View>
        </View>

        {loading ? (
          <View style={historyEmptyStyles.stateContainer}>
            <ActivityIndicator size="large" color="#A87900" />
            <Text style={historyEmptyStyles.emptyText}>Loading history...</Text>
          </View>
        ) : items.length === 0 ? (
          <View style={historyEmptyStyles.emptyCard}>
            <Image source={require("../assets/images/history_calendar.png")} style={historyEmptyStyles.emptyIcon} resizeMode="contain" />
            <Text style={historyEmptyStyles.emptyTitle}>No game history yet</Text>
            <Text style={historyEmptyStyles.emptyText}>Complete a level to see your saved progress here.</Text>
          </View>
        ) : (
          <View style={historyLevelStyles.levelList}>
            {items.map((item, index) => (
              <View key={item.level_id} style={historyLevelStyles.levelCard}>
                <View style={[historyLevelStyles.levelArtworkBox, { backgroundColor: ["#E9DDF8", "#DDF3FF", "#DDF6E9"][index % 3] }]}>
                  <Image
                    source={levelArtwork[index % levelArtwork.length]}
                    style={historyLevelStyles.levelArtwork}
                    resizeMode="contain"
                  />
                </View>

                <View style={historyLevelStyles.levelDivider} />

                <View style={historyLevelStyles.levelDetails}>
                  <Text style={historyLevelStyles.levelName}>Level {item.level_number}</Text>
                  <View style={[historyLevelStyles.statusPill, item.is_completed ? historyLevelStyles.completedPill : historyLevelStyles.progressPill]}>
                    <Ionicons
                      name={item.is_completed ? "checkmark" : "hourglass-outline"}
                      size={15}
                      color={item.is_completed ? "#075B20" : "#895000"}
                    />
                    <Text style={[historyLevelStyles.statusText, item.is_completed ? historyLevelStyles.completedText : historyLevelStyles.progressText]}>
                      {item.is_completed ? "COMPLETED" : "IN PROGRESS"}
                    </Text>
                  </View>
                  <View style={historyLevelStyles.dateRow}>
                    <Ionicons name="calendar-outline" size={16} color="#684A2A" />
                    <Text style={historyLevelStyles.dateText}>
                      {item.updated_at ? new Date(item.updated_at).toLocaleString() : "Date unavailable"}
                    </Text>
                  </View>
                </View>

                <View style={historyLevelStyles.scoreDivider} />
                <View style={historyLevelStyles.scorePill}>
                  <Image source={require("../assets/images/icon_trophy.png")} style={historyLevelStyles.scoreIcon} resizeMode="contain" />
                  <Text style={historyLevelStyles.scoreText}>{Number(item.highest_score || 0)} pts</Text>
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Bottom navigation */}
      <View style={[styles.bottomNav, { paddingBottom: Math.max(insets.bottom, 8) }]}>
        {NAV.map((item) => (
          <NavItem
            key={item.tab}
            image={item.image}
            label={item.label}
            active={item.tab === NavigationTab.HISTORY}
            onPress={() => handleTabPress(item.tab)}
          />
        ))}
      </View>
    </ImageBackground>
  );
}
