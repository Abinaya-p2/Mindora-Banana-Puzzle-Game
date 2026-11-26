
import React, { useEffect, useState } from "react";
import { Alert } from "react-native";

import {
  NavigationContainer,
} from "@react-navigation/native";

import {
  createNativeStackNavigator,
} from "@react-navigation/native-stack";

import {
  AppScreen,
  NavigationTab,
} from "./navigation";

import {
  apiRequest,
  getCurrentUser,
  getProfileImageUrl,
  saveToken,
  removeToken,
  getToken,
  LoggedInUser,
} from "../services/api";

// Screens
import SplashScreen from "../screens/SplashScreen";
import LoginScreen from "../screens/LoginScreen";
import ForgotPasswordScreen from "../screens/ForgotPasswordScreen";
import EmailOtpVerificationScreen from "../screens/EmailOtpVerificationScreen";
import ResetPasswordScreen from "../screens/ResetPasswordScreen";
import RegisterScreen from "../screens/RegisterScreen";

import GameDashboard from "../screens/GameDashboard";
import HistoryScreen from "../screens/HistoryScreen";

import Level1Screen from "../screens/Level1Screen";
import Level2Screen from "../screens/Level2Screen";
import Level3Screen from "../screens/Level3Screen";

import GameResult from "../screens/GameResult";
import LeaderboardScreen from "../screens/Leaderboard";
import PlayerProfile from "../screens/PlayerProfile";

const Stack = createNativeStackNavigator();

// ==========================================
// COMMON TAB NAVIGATION
// ==========================================

function navigateToTab(navigation: any, tab: NavigationTab) {
  switch (tab) {
    case NavigationTab.HOME:
      navigation.navigate(AppScreen.DASHBOARD);
      break;

    case NavigationTab.RANKS:
      navigation.navigate(AppScreen.LEADERBOARD);
      break;

    case NavigationTab.HISTORY:
      navigation.navigate("History");
      break;

    case NavigationTab.PROFILE:
      navigation.navigate(AppScreen.PROFILE);
      break;

    default:
      console.log("Unknown navigation tab:", tab);
  }
}

// ==========================================
// SPLASH SCREEN
// ==========================================

function SplashNavigationScreen({ navigation }: any) {
  return (
    <SplashScreen
      onStartCreating={() =>
        navigation.navigate(AppScreen.REGISTER)
      }
      onHaveAccount={() =>
        navigation.navigate(AppScreen.LOGIN)
      }
    />
  );
}

// ==========================================
// LOGIN SCREEN
// ==========================================

function LoginNavigationScreen({ navigation }: any) {

  const handleLogin = async (
    email: string,
    password: string,
    _rememberMe: boolean
  ) => {
    try {
      if (!email.trim() || !password) {
        Alert.alert(
          "Missing Details",
          "Please enter your email and password."
        );
        return;
      }

      const response = await apiRequest<{
        access_token: string;
        token_type: string;
      }>(
        "/api/auth/login",
        "POST",
        {
          email: email.trim(),
          password,
        }
      );

      if (!response?.access_token) {
        throw new Error(
          "Authentication token was not received."
        );
      }

      // Save JWT token
      await saveToken(response.access_token);

      // Navigate to Dashboard
      navigation.replace(AppScreen.DASHBOARD);

    } catch (error: unknown) {

      const message =
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.";

      Alert.alert("Login Failed", message);
    }
  };

  return (
    <LoginScreen
      onBack={() =>
        navigation.navigate(AppScreen.SPLASH)
      }
      onLogin={handleLogin}
      onForgotPassword={() =>
        navigation.navigate("ForgotPassword")
      }
      onRegister={() =>
        navigation.navigate(AppScreen.REGISTER)
      }
    />
  );
}

// ==========================================
// FORGOT PASSWORD
// ==========================================

function ForgotPasswordNavigationScreen({ navigation }: any) {
  return (
    <ForgotPasswordScreen
      onBack={() =>
        navigation.navigate(AppScreen.LOGIN)
      }
      onSubmit={(email) => {

        console.log("Password reset requested for:", email);

        navigation.navigate("EmailOtpVerification", {
          email,
        });
      }}
    />
  );
}

// ==========================================
// EMAIL OTP VERIFICATION
// ==========================================

function EmailOtpNavigationScreen({ navigation, route }: any) {

  const email = route.params?.email || "";

  return (
    <EmailOtpVerificationScreen
      email={email}
      onBack={() =>
        navigation.navigate("ForgotPassword")
      }
      onResend={() => {
        Alert.alert(
          "OTP Resend",
          "Connect the backend service to send a new OTP to your email."
        );
      }}
      onVerify={(otp) => {

        console.log("Entered OTP:", otp);

        // Backend OTP verification will be connected here.
        navigation.navigate("ResetPassword", {
          email,
        });
      }}
    />
  );
}

// ==========================================
// RESET PASSWORD
// ==========================================

function ResetPasswordNavigationScreen({ navigation, route }: any) {

  const email = route.params?.email || "";

  const handleReset = (newPassword: string) => {

    console.log("Password reset requested for:", email);
    console.log("New password received.");

    // Connect backend reset password API here.
    Alert.alert(
      "Password Reset",
      "Connect the backend reset API to complete this operation.",
      [
        {
          text: "Go to Login",
          onPress: () => {
            navigation.reset({
              index: 0,
              routes: [
                { name: AppScreen.LOGIN },
              ],
            });
          },
        },
      ]
    );
  };

  return (
    <ResetPasswordScreen
      onBack={() =>
        navigation.navigate(AppScreen.LOGIN)
      }
      onReset={handleReset}
    />
  );
}

// ==========================================
// DASHBOARD
// ==========================================

function DashboardNavigationScreen({ navigation }: any) {

  const [user, setUser] = useState<LoggedInUser | null>(null);

  const [loading, setLoading] = useState(true);

  useEffect(() => {

    let isMounted = true;

    const loadCurrentUser = async () => {

      try {

        const token = await getToken();

        if (!token) {

          navigation.reset({
            index: 0,
            routes: [
              { name: AppScreen.LOGIN },
            ],
          });

          return;
        }

        // Get current logged-in user
        const data = await getCurrentUser();

        if (isMounted) {
          setUser(data);
        }

      } catch (error: unknown) {

        const message =
          error instanceof Error
            ? error.message
            : "Unable to load user profile.";

        console.log("Dashboard profile error:", message);

        if (
          message.toLowerCase().includes("token") ||
          message.toLowerCase().includes("not authenticated")
        ) {

          await removeToken();

          if (isMounted) {
            navigation.reset({
              index: 0,
              routes: [
                { name: AppScreen.LOGIN },
              ],
            });
          }

          return;
        }

        if (isMounted) {
          Alert.alert("Profile", message);
        }

      } finally {

        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadCurrentUser();

    return () => {
      isMounted = false;
    };

  }, [navigation]);

  // Bottom Navigation
  const handleNavigate = (tab: NavigationTab) => {
    navigateToTab(navigation, tab);
  };

  // Play Level
  const handlePlayLevel = (level: number) => {

    switch (level) {

      case 1:
        navigation.navigate(AppScreen.LEVEL1);
        break;

      case 2:
        navigation.navigate(AppScreen.LEVEL2);
        break;

      case 3:
        navigation.navigate(AppScreen.LEVEL3);
        break;

      default:
        Alert.alert("Mindora", "Invalid level!");
    }
  };

  // Logout
  const handleLogout = () => {

    Alert.alert(
      "Logout",
      "Are you sure you want to logout?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Logout",
          style: "destructive",

          onPress: async () => {

            try {

              await removeToken();

              setUser(null);

              navigation.reset({
                index: 0,
                routes: [
                  { name: AppScreen.LOGIN },
                ],
              });

            } catch {

              Alert.alert(
                "Logout Failed",
                "Unable to clear the login session."
              );
            }
          },
        },
      ]
    );
  };

  // Profile Image
  const profileImage = getProfileImageUrl(
    user?.profile_image
  );

  if (loading) {
    return null;
  }

  return (
    <GameDashboard
      playerName={user?.username || "Player"}
      profileImage={profileImage}
      onNavigate={handleNavigate}
      onPlayLevel={handlePlayLevel}
      onBack={() => {

        if (navigation.canGoBack()) {
          navigation.goBack();
        } else {
          navigation.navigate(AppScreen.LOGIN);
        }

      }}
      onLogout={handleLogout}
    />
  );
}

// ==========================================
// HISTORY SCREEN
// ==========================================

function HistoryNavigationScreen({ navigation }: any) {

  return (
    <HistoryScreen
      navigation={navigation}
      onBack={() => {

        if (navigation.canGoBack()) {
          navigation.goBack();
        } else {
          navigation.navigate(AppScreen.DASHBOARD);
        }

      }}
    />
  );
}

// ==========================================
// GAME RESULT
// ==========================================

function GameResultNavigationScreen({ navigation, route }: any) {

  const params = route.params || {};

  const [profileImage, setProfileImage] =
    useState<string | null>(null);

  useEffect(() => {

    let isMounted = true;

    const loadProfileImage = async () => {

      try {

        const token = await getToken();

        if (!token) return;

        const data = await getCurrentUser();

        const imageUrl = getProfileImageUrl(
          data.profile_image
        );

        if (isMounted) {
          setProfileImage(imageUrl);
        }

      } catch (error) {

        console.log(
          "Game result profile image:",
          error
        );
      }
    };

    loadProfileImage();

    return () => {
      isMounted = false;
    };

  }, []);

  const state = navigation.getState();

  const previousRoute =
    state.routes[state.index - 1];

  let currentLevel = params.level;

  if (!currentLevel) {

    if (previousRoute?.name === AppScreen.LEVEL2) {
      currentLevel = 2;

    } else if (previousRoute?.name === AppScreen.LEVEL3) {
      currentLevel = 3;

    } else {
      currentLevel = 1;
    }
  }

  // Get Level Screen
  const getLevelScreen = (level: number) => {

    switch (level) {

      case 1:
        return AppScreen.LEVEL1;

      case 2:
        return AppScreen.LEVEL2;

      case 3:
        return AppScreen.LEVEL3;

      default:
        return AppScreen.LEVEL1;
    }
  };

  // Back to Dashboard
  const handleDashboard = () => {
    navigation.navigate(AppScreen.DASHBOARD);
  };

  // Play Same Level Again
  const handlePlayAgain = () => {
    navigation.replace(
      getLevelScreen(currentLevel)
    );
  };

  // Play Next Level
  const handleNextLevel = () => {

    if (currentLevel < 3) {

      navigation.replace(
        getLevelScreen(currentLevel + 1)
      );

    } else {

      Alert.alert(
        "Congratulations!",
        "You have completed all available levels!",
        [
          {
            text: "Back to Dashboard",
            onPress: handleDashboard,
          },
        ]
      );
    }
  };

  // Bottom Navigation
  const handleNavigate = (tab: NavigationTab) => {
    navigateToTab(navigation, tab);
  };

  return (
    <GameResult
      profileImage={profileImage}
      score={params.score}
      correct={params.correct}
      total={params.total}
      timeTaken={params.timeTaken}
      personalBest={params.personalBest}
      previousBest={params.previousBest}
      onNavigate={handleNavigate}
      onNextLevel={handleNextLevel}
      onPlayAgain={handlePlayAgain}
      onDashboard={handleDashboard}
    />
  );
}

// ==========================================
// STACK NAVIGATION
// ==========================================

export default function AppNavigation() {

  return (

    <NavigationContainer>

      <Stack.Navigator
        initialRouteName={AppScreen.SPLASH}
        screenOptions={{
          headerShown: false,
        }}
      >

        <Stack.Screen
          name={AppScreen.SPLASH}
          component={SplashNavigationScreen}
        />

        <Stack.Screen
          name={AppScreen.LOGIN}
          component={LoginNavigationScreen}
        />

        <Stack.Screen
          name="ForgotPassword"
          component={ForgotPasswordNavigationScreen}
        />

        <Stack.Screen
          name="EmailOtpVerification"
          component={EmailOtpNavigationScreen}
        />

        <Stack.Screen
          name="ResetPassword"
          component={ResetPasswordNavigationScreen}
        />

        <Stack.Screen
          name={AppScreen.REGISTER}
          component={RegisterScreen}
        />

        <Stack.Screen
          name={AppScreen.DASHBOARD}
          component={DashboardNavigationScreen}
        />

        {/* HISTORY SCREEN */}
        <Stack.Screen
          name="History"
          component={HistoryNavigationScreen}
        />

        <Stack.Screen
          name={AppScreen.LEVEL1}
          component={Level1Screen}
        />

        <Stack.Screen
          name={AppScreen.LEVEL2}
          component={Level2Screen}
        />

        <Stack.Screen
          name={AppScreen.LEVEL3}
          component={Level3Screen}
        />

        {/* GAME RESULT SCREEN */}
        <Stack.Screen
          name={AppScreen.GAME_RESULT}
          component={GameResultNavigationScreen}
        />

        <Stack.Screen
          name={AppScreen.LEADERBOARD}
          component={LeaderboardScreen}
        />

        <Stack.Screen
          name={AppScreen.PROFILE}
          component={PlayerProfile}
        />

      </Stack.Navigator>

    </NavigationContainer>
  );
}
