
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
  getToken,
} from "../services/api";
import { useAuth } from "../context/AuthContext";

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

  const { refreshUser } = useAuth();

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

      // Load the newly authenticated user into global AuthContext
      await refreshUser();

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
  const handleForgotPassword = async (email: string) => {
    try {
      const normalizedEmail = email.trim().toLowerCase();

      if (!normalizedEmail) {
        Alert.alert("Email Required", "Please enter your email address.");
        return;
      }

      const response = await apiRequest<{ message?: string }>(
        "/api/auth/forgot-password",
        "POST",
        { email: normalizedEmail }
      );

      Alert.alert(
        "OTP Sent",
        response?.message || "A verification code has been sent to your email."
      );

      navigation.navigate("EmailOtpVerification", {
        email: normalizedEmail,
      });
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to send OTP. Please try again.";

      Alert.alert("Forgot Password Failed", message);
    }
  };

  return (
    <ForgotPasswordScreen
      onBack={() => navigation.navigate(AppScreen.LOGIN)}
      onSubmit={handleForgotPassword}
    />
  );
}

// ==========================================
// EMAIL OTP VERIFICATION
// ==========================================

function EmailOtpNavigationScreen({ navigation, route }: any) {
  const email = route.params?.email || "";

  const handleResendOTP = async () => {
    try {
      const response = await apiRequest<{ message?: string }>(
        "/api/auth/forgot-password",
        "POST",
        { email: email.trim().toLowerCase() }
      );

      Alert.alert(
        "OTP Sent",
        response?.message || "A new verification code has been sent to your email."
      );
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to resend OTP. Please try again.";

      Alert.alert("Resend OTP Failed", message);
    }
  };

  const handleVerifyOTP = async (otp: string) => {
    try {
      const cleanOTP = otp.trim();

      if (!email || !cleanOTP) {
        Alert.alert("Missing Details", "Please enter the verification code.");
        return;
      }

      const response = await apiRequest<{ message?: string }>(
        "/api/auth/verify-otp",
        "POST",
        {
          email: email.trim().toLowerCase(),
          otp: cleanOTP,
        }
      );

      Alert.alert(
        "OTP Verified",
        response?.message || "OTP verified successfully."
      );

      navigation.navigate("ResetPassword", {
        email: email.trim().toLowerCase(),
        otp: cleanOTP,
      });
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : "Invalid OTP. Please try again.";

      Alert.alert("OTP Verification Failed", message);
    }
  };

  return (
    <EmailOtpVerificationScreen
      email={email}
      onBack={() => navigation.navigate("ForgotPassword")}
      onResend={handleResendOTP}
      onVerify={handleVerifyOTP}
    />
  );
}

// ==========================================
// RESET PASSWORD
// ==========================================

function ResetPasswordNavigationScreen({ navigation, route }: any) {
  const email = route.params?.email || "";
  const otp = route.params?.otp || "";

  const handleReset = async (newPassword: string) => {
    try {
      if (!email || !otp) {
        throw new Error(
          "Email or OTP information is missing. Please verify your OTP again."
        );
      }

      const response = await apiRequest<{ message?: string }>(
        "/api/auth/reset-password",
        "POST",
        {
          email: email.trim().toLowerCase(),
          otp: otp.trim(),
          new_password: newPassword,
        }
      );

      Alert.alert(
        "Password Reset Successful",
        response?.message || "Your password has been changed successfully.",
        [
          {
            text: "Go to Login",
            onPress: () => {
              navigation.reset({
                index: 0,
                routes: [{ name: AppScreen.LOGIN }],
              });
            },
          },
        ]
      );
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to reset password. Please try again.";

      Alert.alert("Password Reset Failed", message);
      throw error;
    }
  };

  return (
    <ResetPasswordScreen
      onBack={() => navigation.navigate(AppScreen.LOGIN)}
      onReset={handleReset}
    />
  );
}

// ==========================================
// DASHBOARD
// ==========================================

function DashboardNavigationScreen({ navigation }: any) {

  const { user, loading, logout } = useAuth();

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

  // Logout and clear global authentication state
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
              await logout();

              navigation.reset({
                index: 0,
                routes: [{ name: AppScreen.LOGIN }],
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

  const profileImage = getProfileImageUrl(user?.profile_image);

  if (loading) {
    return null;
  }

  if (!user) {
    return null;
  }

  return (
    <GameDashboard
      playerName={user.username || "Player"}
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
