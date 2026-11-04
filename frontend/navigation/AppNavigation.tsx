
import React from "react";
import { Alert } from "react-native";

import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import {
  AppScreen,
  NavigationTab,
} from "./navigation";

import SplashScreen from "../screens/SplashScreen";
import LoginScreen from "../screens/LoginScreen";
import ForgotPasswordScreen from "../screens/ForgotPasswordScreen";
import EmailOtpVerificationScreen from "../screens/EmailOtpVerificationScreen";
import ResetPasswordScreen from "../screens/ResetPasswordScreen";
import RegisterScreen from "../screens/RegisterScreen";
import GameDashboard from "../screens/GameDashboard";
import Level1Screen from "../screens/Level1Screen";
import Level2Screen from "../screens/Level2Screen";
import Level3Screen from "../screens/Level3Screen";
import GameResult from "../screens/GameResult";
import LeaderboardScreen from "../screens/Leaderboard";
import PlayerProfile from "../screens/PlayerProfile";

const Stack = createNativeStackNavigator();

// COMMON TAB NAVIGATION
function navigateToTab(navigation: any, tab: NavigationTab) {
  switch (tab) {
    case NavigationTab.HOME:
      navigation.navigate(AppScreen.DASHBOARD);
      break;

    case NavigationTab.RANKS:
      navigation.navigate(AppScreen.LEADERBOARD);
      break;

    case NavigationTab.HISTORY:
      navigation.navigate(AppScreen.GAME_RESULT);
      break;

    case NavigationTab.PROFILE:
      navigation.navigate(AppScreen.PROFILE);
      break;

    default:
      console.log("Unknown navigation tab:", tab);
  }
}

// SPLASH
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

// LOGIN
function LoginNavigationScreen({ navigation }: any) {
  return (
    <LoginScreen
      onBack={() =>
        navigation.navigate(AppScreen.SPLASH)
      }
      onLogin={(email, password, rememberMe) => {
        console.log("Email:", email);
        console.log("Password:", password);
        console.log("Remember me:", rememberMe);

        navigation.replace(AppScreen.DASHBOARD);
      }}
      onForgotPassword={() =>
        navigation.navigate("ForgotPassword")
      }
      onRegister={() =>
        navigation.navigate(AppScreen.REGISTER)
      }
    />
  );
}

// FORGOT PASSWORD
function ForgotPasswordNavigationScreen({ navigation }: any) {
  return (
    <ForgotPasswordScreen
      onBack={() =>
        navigation.navigate(AppScreen.LOGIN)
      }
      onSubmit={(email) => {
        console.log("Password reset requested for:", email);

        navigation.navigate("EmailOtpVerification", {
          email: email,
        });
      }}
    />
  );
}

// EMAIL OTP VERIFICATION
function EmailOtpNavigationScreen({ navigation, route }: any) {
  const email = route.params?.email || "";

  return (
    <EmailOtpVerificationScreen
      email={email}
      onBack={() =>
        navigation.navigate("ForgotPassword")
      }
      onResend={() => {
        // Connect your backend resend OTP API here.
        Alert.alert(
          "OTP Resend",
          "Connect the backend service to send a new OTP to your email."
        );
      }}
      onVerify={(otp) => {
        console.log("Entered OTP:", otp);

        // IMPORTANT:
        // Verify the OTP with your backend before navigating.
        // This is currently a frontend demo flow.

        navigation.navigate("ResetPassword", {
          email: email,
        });
      }}
    />
  );
}

// RESET PASSWORD
function ResetPasswordNavigationScreen({ navigation, route }: any) {
  const email = route.params?.email || "";

  const handleReset = (newPassword: string) => {
    console.log("Password reset requested for:", email);

    // Connect your backend password-reset API here.
    // This demo only displays a success message.

    Alert.alert(
      "Password Reset Successful!",
      "Your new password has been set successfully.",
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

// DASHBOARD
function DashboardNavigationScreen({ navigation }: any) {
  const handleNavigate = (tab: NavigationTab) => {
    navigateToTab(navigation, tab);
  };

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
          onPress: () =>
            navigation.replace(AppScreen.LOGIN),
        },
      ]
    );
  };

  return (
    <GameDashboard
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

// GAME RESULT
function GameResultNavigationScreen({ navigation, route }: any) {
  const params = route.params || {};

  const state = navigation.getState();
  const previousRoute = state.routes[state.index - 1];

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

  // BACK TO DASHBOARD
  const handleDashboard = () => {
    navigation.navigate(AppScreen.DASHBOARD);
  };

  // PLAY THE SAME LEVEL AGAIN
  const handlePlayAgain = () => {
    navigation.replace(getLevelScreen(currentLevel));
  };

  // PLAY NEXT LEVEL
  const handleNextLevel = () => {
    if (currentLevel < 3) {
      navigation.replace(getLevelScreen(currentLevel + 1));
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

  // BOTTOM NAVIGATION
  const handleNavigate = (tab: NavigationTab) => {
    navigateToTab(navigation, tab);
  };

  return (
    <GameResult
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

// STACK NAVIGATION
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
