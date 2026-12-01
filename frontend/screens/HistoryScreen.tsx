
import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  ActivityIndicator,
  Alert,
  Animated,
  Easing,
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

import {
  getCurrentUser,
  getProfileImageUrl,
  getGameHistory,
  getGameProgressDashboard,
  type GameResult,
  type GameProgress,
} from "../services/api";

import { NavigationTab } from "../navigation/navigation";
import NavItem from "../components/NavItem";

import styles from "../styles/historyStyles";
import commonHeaderStyles from "../styles/commonHeaderStyles";
import historySummaryStyles from "../styles/historySummaryStyles";
import historyEmptyStyles from "../styles/historyEmptyStyles";
import historyLevelStyles from "../styles/historyLevelStyles";

// ======================================
// PROPS
// ======================================

type Props = {
  navigation?: any;
  onBack?: () => void;
};

// ======================================
// BOTTOM NAVIGATION
// ======================================

const NAV = [
  {
    tab: NavigationTab.HOME,
    label: "Home",
    image: require("../assets/images/nav_home.png"),
  },
  {
    tab: NavigationTab.RANKS,
    label: "Ranks",
    image: require("../assets/images/nav_ranks.png"),
  },
  {
    tab: NavigationTab.HISTORY,
    label: "History",
    image: require("../assets/images/nav_history.png"),
  },
  {
    tab: NavigationTab.PROFILE,
    label: "Profile",
    image: require("../assets/images/nav_profile.png"),
  },
] as const;

// ======================================
// HISTORY SCREEN
// ======================================

export default function HistoryScreen({
  navigation,
  onBack,
}: Props) {
  const [items, setItems] = useState<GameResult[]>([]);

  const [levelProgress, setLevelProgress] = useState<GameProgress[]>([]);

  const [loading, setLoading] = useState(true);
  const [progressLoading, setProgressLoading] = useState(true);

  const [username, setUsername] = useState("Player");
  const [email, setEmail] = useState("");

  // CURRENT LOGGED-IN USER PROFILE IMAGE
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);

  const insets = useSafeAreaInsets();

  const iconPulse = useRef(new Animated.Value(1)).current;

  // ======================================
  // ICON ANIMATION
  // ======================================

  useEffect(() => {
    const pulseAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(iconPulse, {
          toValue: 1.07,
          duration: 900,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(iconPulse, {
          toValue: 1,
          duration: 900,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );

    pulseAnimation.start();

    return () => {
      pulseAnimation.stop();
    };
  }, [iconPulse]);

  // ======================================
  // LOAD HISTORY, PROGRESS AND USER PROFILE
  // ======================================

  const loadHistory = useCallback(async () => {
    setLoading(true);
    setProgressLoading(true);

    // LOAD GAME ATTEMPTS
    try {
      const history = await getGameHistory();

      const sortedHistory = (
        Array.isArray(history) ? history : []
      ).sort(
        (a, b) =>
          new Date(b.played_at).getTime() -
          new Date(a.played_at).getTime()
      );

      setItems(sortedHistory);
    } catch (error) {
      console.log("Game History Error:", error);

      setItems([]);

      Alert.alert(
        "Game History",
        error instanceof Error
          ? error.message
          : "Unable to load game history."
      );
    } finally {
      setLoading(false);
    }

    // LOAD LEVEL PROGRESS
    try {
      const dashboard = await getGameProgressDashboard();

      setLevelProgress(
        Array.isArray(dashboard.progress)
          ? dashboard.progress
          : []
      );
    } catch (error) {
      console.log("Game Progress Error:", error);
      setLevelProgress([]);
    } finally {
      setProgressLoading(false);
    }

    // LOAD CURRENT LOGGED-IN USER PROFILE
    try {
      const currentUser = await getCurrentUser();

      console.log("History Current User:", currentUser);
      console.log("Profile Image Path:", currentUser.profile_image);

      setUsername(currentUser.username || "Player");
      setEmail(currentUser.email || "");

      const imageUrl = getProfileImageUrl(
        currentUser.profile_image
      );

      console.log("Profile Image URL:", imageUrl);

      setAvatarUrl(imageUrl || null);
    } catch (error) {
      console.log("History User Profile Error:", error);

      setUsername("Player");
      setEmail("");
      setAvatarUrl(null);
    }
  }, []);

  // ======================================
  // REFRESH WHEN HISTORY SCREEN OPENS
  // ======================================

  useFocusEffect(
    useCallback(() => {
      loadHistory();
    }, [loadHistory])
  );

  // ======================================
  // BOTTOM NAVIGATION
  // ======================================

  const handleTabPress = (tab: NavigationTab) => {
    switch (tab) {
      case NavigationTab.HOME:
        navigation?.navigate?.("Dashboard");
        break;

      case NavigationTab.RANKS:
        navigation?.navigate?.("Leaderboard");
        break;

      case NavigationTab.HISTORY:
        break;

      case NavigationTab.PROFILE:
        navigation?.navigate?.("Profile");
        break;

      default:
        break;
    }
  };

  // ======================================
  // BACK BUTTON
  // ======================================

  const goBack = () => {
    if (onBack) {
      onBack();
    } else if (navigation?.canGoBack?.()) {
      navigation.goBack();
    } else {
      navigation?.navigate?.("Dashboard");
    }
  };

  // ======================================
  // COMPLETED LEVELS
  // ======================================

  const completedLevels = levelProgress.filter(
    (level) => level.is_completed
  );

  // ======================================
  // TOTAL SCORE
  // ======================================

  const totalScore = completedLevels.reduce(
    (total, level) =>
      total + Number(level.highest_score || 0),
    0
  );

  // ======================================
  // PERSONAL BEST
  // ======================================

  const personalBest = completedLevels.reduce(
    (best, level) =>
      Math.max(best, Number(level.highest_score || 0)),
    0
  );

  // ======================================
  // GAMES PLAYED
  // ======================================

  const gamesPlayed = items.length;

  // ======================================
  // GAMES WON
  // ======================================

  const gamesWon = items.filter(
    (item) => item.is_won === true
  ).length;

  // ======================================
  // BEST SCORE FROM ACTUAL ATTEMPTS
  // ======================================

  const bestAttemptScore = items.reduce(
    (best, item) =>
      Math.max(best, Number(item.score || 0)),
    0
  );

  // ======================================
  // LEVEL ARTWORK
  // ======================================

  const levelArtwork = [
    require("../assets/images/icon_hint.png"),
    require("../assets/images/icon_puzzle.png"),
    require("../assets/images/icon_target.png"),
  ];

  // ======================================
  // FORMAT DATE
  // ======================================

  const formatDate = (dateValue: string) => {
    if (!dateValue) {
      return "Date unavailable";
    }

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
      return "Date unavailable";
    }

    return date.toLocaleString();
  };

  // ======================================
  // UI
  // ======================================

  return (
    <ImageBackground
      source={require("../assets/images/puzzle_yellow_background_5.png")}
      style={styles.root}
      resizeMode="cover"
    >
      <StatusBar
        barStyle="dark-content"
        backgroundColor="#E9E09B"
      />

      {/* PROFILE HEADER */}

      <View style={styles.header}>
        <TouchableOpacity
          style={commonHeaderStyles.backButton}
          onPress={goBack}
          activeOpacity={0.8}
        >
          <Ionicons
            name="chevron-back"
            size={29}
            color="#111A33"
          />
        </TouchableOpacity>

        <View style={commonHeaderStyles.headerTitleContainer}>
          <Text
            style={commonHeaderStyles.username}
            numberOfLines={1}
          >
            {username}
          </Text>

          <Text
            style={commonHeaderStyles.email}
            numberOfLines={1}
          >
            {email || "Game History"}
          </Text>
        </View>

        <TouchableOpacity
          style={commonHeaderStyles.profileButton}
          onPress={() => navigation?.navigate?.("Profile")}
          activeOpacity={0.8}
        >
          {/* SHOW CURRENT USER PROFILE IMAGE */}

          {avatarUrl ? (
            <Image
              source={{ uri: avatarUrl }}
              style={commonHeaderStyles.avatar}
              resizeMode="cover"
              onError={(error) => {
                console.log(
                  "Profile Image Loading Error:",
                  error.nativeEvent
                );

                setAvatarUrl(null);
              }}
            />
          ) : (
            <Ionicons
              name="person-circle"
              size={65}
              color="#8A8A8A"
            />
          )}
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* PAGE TITLE */}

        <View style={styles.titleRow}>
          <Animated.Image
            source={require("../assets/images/icon_puzzle.png")}
            style={[
              styles.titleArtwork,
              {
                transform: [{ scale: iconPulse }],
              },
            ]}
            resizeMode="contain"
          />

          <View style={styles.titleTextWrap}>
            <Text style={styles.pageTitle}>
              Game History
            </Text>

            <Text style={styles.pageSubtitle}>
              Your progress at a glance
            </Text>
          </View>
        </View>

        {/* SUMMARY CARDS */}

        <View style={historySummaryStyles.summaryCard}>
          {/* TOTAL SCORE */}

          <View style={historySummaryStyles.summaryItem}>
            <View
              style={historySummaryStyles.summaryIconContainer}
            >
              <Animated.Image
                source={require("../assets/images/game_controller.png")}
                style={{
                  width: 55,
                  height: 65,
                  marginBottom: 2,
                  transform: [{ scale: iconPulse }],
                }}
                resizeMode="contain"
              />
            </View>

            <Text style={historySummaryStyles.summaryNumber}>
              {progressLoading ? "..." : totalScore}
            </Text>

            <Text style={historySummaryStyles.summaryLabel}>
              Total Score
            </Text>
          </View>

          <View style={historySummaryStyles.summaryDivider} />

          {/* PERSONAL BEST */}

          <View style={historySummaryStyles.summaryItem}>
            <View
              style={historySummaryStyles.summaryIconContainer}
            >
              <Animated.Image
                source={require("../assets/images/icon_crown.png")}
                style={[
                  historySummaryStyles.summaryIcon,
                  {
                    transform: [{ scale: iconPulse }],
                  },
                ]}
                resizeMode="contain"
              />
            </View>

            <Text style={historySummaryStyles.summaryNumber}>
              {progressLoading ? "..." : personalBest}
            </Text>

            <Text style={historySummaryStyles.summaryLabel}>
              Personal Best
            </Text>
          </View>

          <View style={historySummaryStyles.summaryDivider} />

          {/* GAMES PLAYED */}

          <View style={historySummaryStyles.summaryItem}>
            <View
              style={historySummaryStyles.summaryIconContainer}
            >
              <Animated.Image
                source={require("../assets/images/icon_trophy.png")}
                style={[
                  historySummaryStyles.summaryIcon,
                  {
                    transform: [{ scale: iconPulse }],
                  },
                ]}
                resizeMode="contain"
              />
            </View>

            <Text style={historySummaryStyles.summaryNumber}>
              {loading ? "..." : gamesPlayed}
            </Text>

            <Text style={historySummaryStyles.summaryLabel}>
              Games Played
            </Text>
          </View>
        </View>

        {/* LEVEL PROGRESS SUMMARY */}

        <View
          style={{
            backgroundColor: "#f5db87",
            borderRadius: 20,
            padding: 16,
            marginTop: 18,
            marginBottom: 18,
            borderWidth: 1,
            borderColor: "#E8C85A",
          }}
        >
          <Text
            style={{
              fontSize: 20,
              fontWeight: "bold",
              color: "#35250B",
              marginBottom: 14,
            }}
          >
            Level Progress Summary
          </Text>

          {progressLoading ? (
            <ActivityIndicator
              size="large"
              color="#A87900"
            />
          ) : completedLevels.length === 0 ? (
            <Text
              style={{
                color: "#80652B",
                fontSize: 14,
              }}
            >
              No completed levels yet.
            </Text>
          ) : (
            completedLevels
              .slice()
              .sort(
                (a, b) => a.level_number - b.level_number
              )
              .map((level, index) => (
                <View
                  key={level.level_id}
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "center",
                    backgroundColor: "#dacd84",
                    borderRadius: 12,
                    padding: 13,
                    marginBottom: 9,
                  }}
                >
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      flex: 1,
                    }}
                  >
                    <Image
                      source={
                        levelArtwork[
                          index % levelArtwork.length
                        ]
                      }
                      style={{
                        width: 69,
                        height: 69,
                        marginRight: 2,
                      }}
                      resizeMode="contain"
                    />

                    <View>
                      <Text
                        style={{
                          fontSize: 15,
                          fontWeight: "bold",
                          color: "#35250B",
                        }}
                      >
                        {level.level_name ||
                          `Level ${level.level_number}`}
                      </Text>

                      <Text
                        style={{
                          fontSize: 14,
                          color: "#188533",
                          fontWeight: "bold",
                          marginTop: 1,
                        }}
                      >
                        Completed
                      </Text>
                    </View>
                  </View>

                  <Text
                    style={{
                      fontSize: 17,
                      fontWeight: "bold",
                      color: "#131413",
                    }}
                  >
                    {Number(level.highest_score || 0)} pts
                  </Text>
                </View>
              ))
          )}
        </View>

        {/* GAME ATTEMPTS HISTORY TITLE */}

        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 12,
          }}
        >
          <Text
            style={{
              fontSize: 20,
              fontWeight: "bold",
              color: "#35250B",
            }}
          >
            Game Attempts History
          </Text>

          <Text
            style={{
              fontSize: 13,
              fontWeight: "600",
              color: "#80652B",
            }}
          >
            {gamesPlayed} Attempts
          </Text>
        </View>

        {/* GAME HISTORY LOADING */}

        {loading ? (
          <View style={historyEmptyStyles.stateContainer}>
            <ActivityIndicator
              size="large"
              color="#A87900"
            />

            <Text style={historyEmptyStyles.emptyText}>
              Loading game history...
            </Text>
          </View>
        ) : items.length === 0 ? (
          /* EMPTY GAME HISTORY */

          <View style={historyEmptyStyles.emptyCard}>
            <Animated.Image
              source={require("../assets/images/history_calendar.png")}
              style={[
                historyEmptyStyles.emptyIcon,
                {
                  transform: [{ scale: iconPulse }],
                },
              ]}
              resizeMode="contain"
            />

            <Text style={historyEmptyStyles.emptyTitle}>
              No game attempts yet
            </Text>

            <Text style={historyEmptyStyles.emptyText}>
              Complete a level to see your game attempts here.
            </Text>
          </View>
        ) : (
          /* GAME HISTORY LIST */

          <View style={historyLevelStyles.levelList}>
            {items.map((item, index) => (
              <View
                key={item.result_id}
                style={historyLevelStyles.levelCard}
              >
                <View
                  style={[
                    historyLevelStyles.levelArtworkBox,
                    {
                      backgroundColor: [
                        "#dbd254",
                        "#DDF3FF",
                        "#DDF6E9",
                      ][index % 3],
                    },
                  ]}
                >
                  <Animated.Image
                    source={
                      levelArtwork[
                        index % levelArtwork.length
                      ]
                    }
                    style={[
                      historyLevelStyles.levelArtwork,
                      {
                        transform: [{ scale: iconPulse }],
                      },
                    ]}
                    resizeMode="contain"
                  />
                </View>

                <View style={historyLevelStyles.levelDivider} />

                <View style={historyLevelStyles.levelDetails}>
                  <Text style={historyLevelStyles.levelName}>
                    Level {item.level_id}
                  </Text>

                  <View
                    style={[
                      historyLevelStyles.statusPill,
                      item.is_won
                        ? historyLevelStyles.completedPill
                        : historyLevelStyles.progressPill,
                    ]}
                  >
                    <Ionicons
                      name={
                        item.is_won
                          ? "checkmark"
                          : "close-circle-outline"
                      }
                      size={15}
                      color={
                        item.is_won ? "#075B20" : "#895000"
                      }
                    />

                    <Text
                      style={[
                        historyLevelStyles.statusText,
                        item.is_won
                          ? historyLevelStyles.completedText
                          : historyLevelStyles.progressText,
                      ]}
                    >
                      {item.is_won ? "WON" : "NOT WON"}
                    </Text>
                  </View>

                  <View style={historyLevelStyles.dateRow}>
                    <Ionicons
                      name="calendar-outline"
                      size={16}
                      color="#684A2A"
                    />

                    <Text style={historyLevelStyles.dateText}>
                      {formatDate(item.played_at)}
                    </Text>
                  </View>

                  <Text style={historyLevelStyles.dateText}>
                    Correct: {item.correct_answers}/
                    {item.total_questions}
                  </Text>
                </View>

                <View style={historyLevelStyles.scoreDivider} />

                <View style={historyLevelStyles.scorePill}>
                  <Animated.Image
                    source={require("../assets/images/icon_trophy.png")}
                    style={[
                      historyLevelStyles.scoreIcon,
                      {
                        transform: [{ scale: iconPulse }],
                      },
                    ]}
                    resizeMode="contain"
                  />

                  <Text style={historyLevelStyles.scoreText}>
                    {Number(item.score || 0)} pts
                  </Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* GAMES WON INFORMATION */}

        {!loading && (
          <View
            style={{
              backgroundColor: "#f5d3647e",
              borderRadius: 14,
              padding: 14,
              marginTop: 16,
              marginBottom: 18,
            }}
          >
            <Text
              style={{
                color: "#0e0d0d",
                fontSize: 16,
                fontWeight: "600",
              }}
            >
              Games Won: {gamesWon} / {gamesPlayed}
            </Text>

            <Text
              style={{
                color: "#80652B",
                fontSize: 12,
                marginTop: 4,
              }}
            >
              Best score from game attempts: {bestAttemptScore} pts
            </Text>
          </View>
        )}
      </ScrollView>

      {/* BOTTOM NAVIGATION */}

      <View
        style={[
          styles.bottomNav,
          {
            paddingBottom: Math.max(insets.bottom, 8),
          },
        ]}
      >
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
