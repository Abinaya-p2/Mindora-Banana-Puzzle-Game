import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  Alert,
  Modal,
  ImageBackground,
  Pressable,
  StatusBar,
  StyleSheet,
  View,
  Text,
  useWindowDimensions,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { useIsFocused } from "@react-navigation/native";

import {
  AppScreen,
  NavigationTab,
} from "../navigation/navigation";

import {
  BananaPuzzle,
  fetchBananaPuzzle,
} from "../services/bananaApi";
import { COLORS } from "../styles/commonStyles";
import { saveGameResult } from "../services/api";
import {
  getDashboardProgress,
  updateGameProgress,
  type GameLevel,
} from "../services/gameProgressApi";

// COMPONENTS
import CommonHeader from "../components/CommonHeader";
import GameStats from "../components/GameStats";
import PuzzleProgress from "../components/PuzzleProgress";
import PuzzleCard from "../components/PuzzleCard";
import AnswerPanel from "../components/AnswerPanel";
import NavItem from "../components/NavItem";

// PROPS
type Props = {
  levelNumber: 1 | 2 | 3;
  navigation?: any;
  route?: any;
  onBack?: () => void;
  onNavigate?: (tab: NavigationTab) => void;
  playerName?: string;
  onLogout?: () => void;
};

// LEVEL SETTINGS
const LEVEL_SETTINGS = {
  1: {
    difficulty: "Easy",
    time: 45,
    points: 10,
    questions: 3,
  },
  2: {
    difficulty: "Medium",
    time: 30,
    points: 20,
    questions: 5,
  },
  3: {
    difficulty: "Hard",
    time: 20,
    points: 30,
    questions: 7,
  },
} as const;

// BOTTOM NAVIGATION
const BOTTOM_TABS = [
  {
    label: "Home",
    tab: NavigationTab.HOME,
    image: require("../assets/images/nav_home.png"),
  },
  {
    label: "Ranks",
    tab: NavigationTab.RANKS,
    image: require("../assets/images/nav_ranks.png"),
  },
  {
    label: "History",
    tab: NavigationTab.HISTORY,
    image: require("../assets/images/nav_history.png"),
  },
  {
    label: "Profile",
    tab: NavigationTab.PROFILE,
    image: require("../assets/images/nav_profile.png"),
  },
];

// MAIN GAME SCREEN
export default function LevelGameScreen({
  levelNumber,
  navigation,
  route,
  onBack,
  onNavigate,
  playerName = "Abi",
  onLogout,
}: Props) {

  // LEVEL CONFIGURATION
  const settings = LEVEL_SETTINGS[levelNumber];
  const QUESTION_TIME = settings.time;
  const TOTAL_QUESTIONS = settings.questions;

  // SCREEN
const isFocused = useIsFocused();
const {
    width: screenWidth,
    height: screenHeight,
  } = useWindowDimensions();

  const compactScreen = screenHeight < 800;

  // GAME STATES
  const [puzzle, setPuzzle] = useState<BananaPuzzle | null>(null);
  const [answer, setAnswer] = useState("");
  // Carry the accumulated score when moving between levels.
  const initialScore = Number(route?.params?.initialScore ?? 0);
  const [score, setScore] = useState(initialScore);
  const scoreRef = useRef(initialScore);
  const correctAnswersRef = useRef(0);
  const startTimeRef = useRef<number | null>(null);
  const [questionNumber, setQuestionNumber] = useState(1);
  const [time, setTime] = useState<number>(QUESTION_TIME);
  const [paused, setPaused] = useState(false);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState("");
  const [imageFailed, setImageFailed] = useState(false);
  const [keypadVisible, setKeypadVisible] = useState(false);
  const timeUpHandled = useRef(false);
  const levelCompleted = useRef(false);

  // GAME MESSAGE MODAL
  const [messageVisible, setMessageVisible] = useState(false);
  const [messageTitle, setMessageTitle] = useState("");
  const [messageText, setMessageText] = useState("");
  const [messageEmoji, setMessageEmoji] = useState("⭐");
  const [messageButtonText, setMessageButtonText] = useState("Continue");
  const messageAction = useRef<(() => void) | null>(null);
  const showGameMessage = (
    title: string,
    message: string,
    emoji: string,
    buttonText: string,
    onPress: () => void
  ) => {
    setMessageTitle(title);
    setMessageText(message);
    setMessageEmoji(emoji);
    setMessageButtonText(buttonText);
    messageAction.current = onPress;
    setMessageVisible(true);
  };

  const closeGameMessage = () => {
    setMessageVisible(false);
    const action = messageAction.current;
    messageAction.current = null;
    action?.();
  };

  // LOAD PUZZLE
  const loadPuzzle = useCallback(async () => {
    try {
      setLoading(true);
      setApiError("");
      setAnswer("");
      setImageFailed(false);
      setPaused(false);
      setKeypadVisible(false);
      setTime(QUESTION_TIME);
      timeUpHandled.current = false;
      const newPuzzle = await fetchBananaPuzzle();

      if (startTimeRef.current === null) {
         startTimeRef.current = Date.now();
         } setPuzzle(newPuzzle);

    } catch (error) {
      console.log("Puzzle API Error:", error);
      setApiError(
        "Unable to load puzzle. Please check your internet connection."
      );
      setPuzzle(null);
    } finally {
      setLoading(false);
    }
  }, [QUESTION_TIME]);

 
  // LOAD FIRST PUZZLE
  useEffect(() => {
    loadPuzzle();
  }, [loadPuzzle]);

  // NAVIGATION
  const goBack = () => {
    if (onBack) {
      onBack();
      return;
    }
    if (navigation?.canGoBack?.()) {
      navigation.goBack();
      return;
    }
    navigation?.navigate?.(AppScreen.DASHBOARD);
  };
  const handleNavigation = (tab: NavigationTab) => {
    if (onNavigate) {
      onNavigate(tab);
      return;
    }
    switch (tab) {
      case NavigationTab.HOME:
        navigation?.navigate?.(AppScreen.DASHBOARD);
        break;

      case NavigationTab.RANKS:
        navigation?.navigate?.(AppScreen.LEADERBOARD);
        break;

      case NavigationTab.HISTORY:
        navigation?.navigate?.(AppScreen.GAME_RESULT);
        break;

      case NavigationTab.PROFILE:
        navigation?.navigate?.(AppScreen.PROFILE);
        break;
      default:
        break;
    }
  };

  // NEXT PUZZLE / LEVEL COMPLETE
  const goToNextPuzzle = useCallback(async () => {
    setKeypadVisible(false);

    if (questionNumber >= TOTAL_QUESTIONS) {
      // Prevent duplicate completion requests.
      if (levelCompleted.current) {
        return;
      }

      levelCompleted.current = true;
      setPaused(true);

      // Score for this level only (initialScore may contain previous levels).
      const levelScore = Math.max(0, scoreRef.current - initialScore);
      const correctAnswers = correctAnswersRef.current;
      const isWon = correctAnswers >= Math.ceil(TOTAL_QUESTIONS / 2);

      const elapsedSeconds = startTimeRef.current
        ? Math.floor((Date.now() - startTimeRef.current) / 1000)
        : 0;

      const minutes = Math.floor(elapsedSeconds / 60);
      const seconds = elapsedSeconds % 60;
      const formattedTime = `${minutes}m ${seconds}s`;

      let resultSaved = false;
      let resultError = "";
      let progressSaved = false;
      let progressError = "";

      // Get the real database level_id once; both APIs use this ID.
      let currentLevel: { level_id: number; level_number: number } | undefined;

      try {
        const dashboardResponse = await getDashboardProgress();

        // Support both API response formats:
        // 1. An array of level records
        // 2. A dashboard object containing { progress: [...] }
        const dashboardLevels: GameLevel[] = Array.isArray(dashboardResponse)
          ? dashboardResponse
          : Array.isArray(
              (dashboardResponse as unknown as { progress?: GameLevel[] })
                ?.progress
            )
            ? (dashboardResponse as unknown as { progress: GameLevel[] })
                .progress
            : [];

        currentLevel = dashboardLevels.find(
          (item) => item.level_number === levelNumber
        );

        if (!currentLevel) {
          throw new Error(
            `Level ${levelNumber} was not found in your game progress.`
          );
        }
      } catch (error) {
        const message = error instanceof Error
          ? error.message
          : "Unable to find the database level ID.";

        resultError = message;
        progressError = message;
        console.log("Get level ID error:", error);
      }

      // Save the individual game result to game_results.
      if (currentLevel) {
        try {
          await saveGameResult({
            level_id: currentLevel.level_id,
            score: levelScore,
            correct_answers: correctAnswers,
            total_questions: TOTAL_QUESTIONS,
            is_won: isWon,
          });
          resultSaved = true;
        } catch (error) {
          resultError = error instanceof Error
            ? error.message
            : "Unable to save your game result.";
          console.log("Game result save error:", error);
        }

        // Save level progress independently from the game result.
        try {
          await updateGameProgress(
            currentLevel.level_id,
            true,
            levelScore
          );
          progressSaved = true;
        } catch (error) {
          progressError = error instanceof Error
            ? error.message
            : "Unable to save your game progress.";
          console.log("Game progress save error:", error);
        }
      }

      // Open the result screen after both save attempts.
      navigation?.navigate?.(AppScreen.GAME_RESULT, {
        level: levelNumber,
        score: levelScore,
        totalScore: scoreRef.current,
        correct: correctAnswers,
        total: TOTAL_QUESTIONS,
        timeTaken: formattedTime,
        resultSaved,
        resultError,
        progressSaved,
        progressError,
      });

      if (!resultSaved || !progressSaved) {
        const errors = [
          !resultSaved ? `Game result: ${resultError || "Not saved."}` : "",
          !progressSaved ? `Game progress: ${progressError || "Not saved."}` : "",
        ].filter(Boolean).join("\n\n");

        Alert.alert(
          "Save Status",
          `${errors}\n\nYour result screen is available. Please check your connection and try again if needed.`
        );
      }

      return;
    }

    setQuestionNumber((previousNumber) => previousNumber + 1);
    loadPuzzle();
  }, [
    questionNumber,
    TOTAL_QUESTIONS,
    levelNumber,
    initialScore,
    navigation,
    loadPuzzle,
  ]);

  // TIMER
  useEffect(() => {
    if (
      !isFocused ||
      paused ||
      loading ||
      !puzzle ||
      time <= 0 ||
      levelCompleted.current
    ) {
      return;
    }

    const timer = setInterval(() => {
      setTime((previousTime) => previousTime - 1);
    }, 1000);

    return () => clearInterval(timer);

  }, [isFocused, paused, loading, puzzle, time]);

  // TIME UP HANDLER
  useEffect(() => {
    if (
      !isFocused ||
      time !== 0 ||
      !puzzle ||
      timeUpHandled.current ||
      levelCompleted.current
    ) {
      return;
    }

    timeUpHandled.current = true;
    setKeypadVisible(false);
    showGameMessage(
      "Time's Up!",
      "Your time is over. Let's try the next puzzle!",
      "⏰",
      "Next Puzzle",
      goToNextPuzzle
    );
  }, [isFocused, time, puzzle, goToNextPuzzle]);
  // SUBMIT ANSWER
  const submitAnswer = () => {
    if (loading || !puzzle) {
      Alert.alert(
        "Please Wait",
        "Puzzle is still loading."
      );
      return;
    }

    if (time <= 0) {
      Alert.alert(
        "Time's Up!",
        "Please move to the next puzzle."
      );
      return;
    }

    if (answer.trim() === "") {
      Alert.alert(
        "Empty Answer",
        "Please enter your answer."
      );
      return;
    }

    const numericAnswer = Number(answer);
    if (!Number.isInteger(numericAnswer)) {
      Alert.alert(
        "Invalid Answer",
        "Please enter a valid number."
      );
      return;
    }

    if (numericAnswer === puzzle.solution) {
      // Update refs immediately so the final correct answer is included.
      scoreRef.current += settings.points;
      correctAnswersRef.current += 1;

      setScore(scoreRef.current);

      showGameMessage(
        "Correct Answer!",
        `Amazing! You earned ${settings.points} points.`,
        "🌟",
        "Next Puzzle",
        goToNextPuzzle
      );

    } else {
      showGameMessage(
        "Wrong Answer!",
        "That's not correct. Try the next puzzle!",
         "🥲",
        "Next Puzzle",
        goToNextPuzzle
      );
    }
  };
  // SUBMIT FROM CUSTOM KEYPAD
  const handleSubmitAnswer = () => {
    setKeypadVisible(false);
    submitAnswer();
  };
  // SKIP PUZZLE
  const skipPuzzle = () => {
    Alert.alert(
      "Skip Puzzle?",
      "Are you sure you want to skip this puzzle?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Skip",
          onPress: goToNextPuzzle,
        },
      ]
    );
  };
  // QUIT GAME
  const quitGame = () => {
    Alert.alert(
      "Quit Game?",
      "Are you sure you want to leave this level?",
      [
        {
          text: "Continue Playing",
          style: "cancel",
        },
        {
          text: "Quit",
          style: "destructive",
          onPress: goBack,
        },
      ]
    );
  };
  // PAUSE / RESUME
  const togglePause = () => {
    if (levelCompleted.current) {
      return;
    }
    setPaused((previousState) => !previousState);
  };
  // CLEAR ANSWER
  const clearAnswer = () => {
    setAnswer("");
  };
  // OPEN KEYPAD
  const openKeypad = () => {
    if (
      !loading &&
      puzzle &&
      time > 0 &&
      !paused &&
      !levelCompleted.current
    ) {
      setKeypadVisible(true);
    }
  };

  // CLOSE KEYPAD
 const closeKeypad = () => {
    setKeypadVisible(false);
  };

  // UI
  return (
    <SafeAreaView style={styles.safeArea}>

      <StatusBar
        barStyle="dark-content"
        backgroundColor={COLORS.header}    />

      {/* FIXED HEADER */}
      <CommonHeader
        playerName={playerName}
        onBack={goBack}
        onProfile={() =>
          handleNavigation(NavigationTab.PROFILE)
        }
        onLogout={onLogout ?? goBack}/>
      {/* GAME CONTENT */}
      <View style={styles.contentContainer}>
        {/* TOP INFORMATION */}
        <View
          style={[
            styles.topSection,
            compactScreen && styles.compactTopSection,
          ]}
        >
          <View style={styles.levelInfoRow}>
            <View style={styles.levelTextContainer}>
              <Text style={styles.levelTitle}>
                Level {levelNumber}: {settings.difficulty}
              </Text>
              <Text style={styles.levelSubtitle}>
                Solve puzzles and earn points!
              </Text>
            </View>
            <View style={styles.pointsBadge}>
              <Text style={styles.pointsText}>
                +{settings.points} pts
              </Text>
            </View>
          </View>
          <GameStats
            score={score}
            time={time}
          />
          <PuzzleProgress
            questionNumber={questionNumber}
          />

        </View>

        {/* PUZZLE AREA */}
        <View style={styles.puzzleSection}>

          <PuzzleCard
            puzzle={puzzle}
            loading={loading}
            imageFailed={imageFailed}
            apiError={apiError}
            paused={paused}
            compact={compactScreen}
            onImageError={() => {
              setImageFailed(true);

              setApiError(
                "Unable to display puzzle image."
              );
            }}
            onQuit={quitGame}
            onSkip={skipPuzzle}
            onPause={togglePause}
            onRetry={loadPuzzle}
          />

        </View>

        {/* ANSWER PANEL */}
        <View style={styles.answerSection}>

          <AnswerPanel
            answer={answer}
            setAnswer={setAnswer}
            onClear={clearAnswer}
            onSubmit={handleSubmitAnswer}
            editable={
              !loading &&
              !!puzzle &&
              time > 0 &&
              !paused &&
              !levelCompleted.current
            }
            keypadVisible={keypadVisible}
            onOpen={openKeypad}
            onClose={closeKeypad}
          />

        </View>

      </View>

      {/* FIXED BOTTOM NAVIGATION */}

      <View style={styles.bottomNav}>

        {BOTTOM_TABS.map((item) => (
          <NavItem
            key={item.label}
            image={item.image}
            label={item.label}
            onPress={() =>
              handleNavigation(item.tab)
            }
          />
        ))}

      </View>

      {/* GAME MESSAGE PNG MODAL*/}

      <Modal
        visible={messageVisible}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => {}}
      >
        <View style={styles.messageOverlay}>

          <ImageBackground
            source={require("../assets/images/game_message_bg.png")}
            style={[
              styles.messageCard,
              {
                width: Math.min(screenWidth - 40, 420),
                height: Math.min(screenHeight * 0.65, 540),
              },
            ]}
            imageStyle={styles.messageImage}
            resizeMode="stretch"
          >

            <View style={styles.messageContent}>
            <Text style={styles.messageEmoji}>
                {messageEmoji}
              </Text>
              <Text style={styles.messageTitle}>
                {messageTitle}
              </Text>
              <Text style={styles.messageText}>
                {messageText}
              </Text>
              <Pressable
                style={styles.messageButton}
                onPress={closeGameMessage}
              >
                <Text style={styles.messageButtonText}>
                  {messageButtonText}
                </Text>
              </Pressable>
            </View>
          </ImageBackground>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
// STYLES
const styles = StyleSheet.create({

  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  contentContainer: {
    flex: 1,
    minHeight: 0,
  },

  topSection: {
    paddingHorizontal: 15,
    paddingTop: 8,
    flexShrink: 1,
  },

  compactTopSection: {
    paddingTop: 4,
  },

  // LEVEL INFORMATION

  levelInfoRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },

  levelTextContainer: {
    flex: 1,
  },

  levelTitle: {
    fontSize: 18,
    fontWeight: "900",
    color: "#4D4025",
  },

  levelSubtitle: {
    fontSize: 12,
    fontWeight: "500",
    color: "#8A7951",
    marginTop: 3,
  },

  pointsBadge: {
    backgroundColor: "#F4D76E",
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 15,
    marginLeft: 8,
  },

  pointsText: {
    color: "#62552D",
    fontSize: 14,
    fontWeight: "900",
  },

  // PUZZLE
  puzzleSection: {
    flex: 1,
    minHeight: 0,
    paddingHorizontal: 15,
    paddingBottom: 4,
  },

  // ANSWER
  answerSection: {
    flexShrink: 0,
  },

  // BOTTOM NAVIGATION
  bottomNav: {
    height: 78,
    backgroundColor: "#FFEA91",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    paddingHorizontal: 10,
    elevation: 10,
  },
  // GAME MESSAGE MODAL STYLES
  messageOverlay: {
    flex: 1,
    backgroundColor: "rgba(30, 25, 10, 0.58)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 20,
  },

  messageCard: {
    alignSelf: "center",
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
  },
  messageImage: {
  borderRadius: 30,
  },

  messageContent: {
    flex: 1,
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 58,
    paddingVertical: 64,
  },

  messageEmoji: {
    fontSize: 48,
    lineHeight: 58,
    textAlign: "center",
    marginBottom: 8,
  },

  messageTitle: {
    width: "100%",
    fontSize: 25,
    lineHeight: 32,
    fontWeight: "900",
    color: "#493615",
    textAlign: "center",
    marginBottom: 14,
  },

  messageText: {
    width: "100%",
    fontSize: 16,
    fontWeight: "700",
    color: "#6D5730",
    textAlign: "center",
    lineHeight: 24,
    marginBottom: 24,
  },

  messageButton: {
    width: "100%",
    minHeight: 58,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#24A82B",
    paddingHorizontal: 12,
    paddingVertical: 13,
    borderRadius: 28,
    borderWidth: 3,
    borderColor: "#16751B",
    elevation: 7,
  },
  messageButtonText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "900",
    textAlign: "center",
  },
});
