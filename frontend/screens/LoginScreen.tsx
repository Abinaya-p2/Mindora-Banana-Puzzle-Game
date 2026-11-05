import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { LinearGradient } from "expo-linear-gradient";
import CustomInput from "../components/CustomInput";
import CustomButton from "../components/CustomButton";
import { COLORS } from "../styles/commonStyles";

type LoginScreenProps = {
  onBack?: () => void;
  onLogin?: (
    email: string,
    password: string,
    rememberMe: boolean
  ) => void;
  onForgotPassword?: () => void;
  onRegister?: () => void;
};

export default function LoginScreen({
  onBack,
  onLogin,
  onForgotPassword,
  onRegister,
}: LoginScreenProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);

  const slideAnim = useRef(new Animated.Value(30)).current;
  const formSlideAnim = useRef(new Animated.Value(30)).current;
  const mascotAnim = useRef(new Animated.Value(0)).current;
  const buttonScale = useRef(new Animated.Value(1)).current;

  // SCREEN ANIMATIONS

  useEffect(() => {
    // Header and form slide-in animations (same style as Register screen)
    Animated.parallel([
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 45,
        friction: 8,
        useNativeDriver: true,
      }),
      Animated.spring(formSlideAnim, {
        toValue: 0,
        tension: 45,
        friction: 8,
        delay: 180,
        useNativeDriver: true,
      }),
    ]).start();

    const bounce = Animated.loop(
      Animated.sequence([
        Animated.timing(mascotAnim, {
          toValue: -6,
          duration: 700,
          useNativeDriver: true,
        }),

        Animated.timing(mascotAnim, {
          toValue: 0,
          duration: 700,
          useNativeDriver: true,
        }),
      ])
    );

    bounce.start();

    return () => bounce.stop();
  }, [slideAnim, formSlideAnim, mascotAnim]);

  // LOGIN

  const handleLogin = () => {
    onLogin?.(email.trim(), password, rememberMe);
  };

  // BUTTON ANIMATION

  const handlePressIn = () => {
    Animated.spring(buttonScale, {
      toValue: 0.96,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(buttonScale, {
      toValue: 1,
      friction: 4,
      useNativeDriver: true,
    }).start();
  };

  return (
    <LinearGradient
      colors={["#FFF9E0", "#FFF3B8", "#FFF9E0"]}
      style={styles.root}
    >
      <StatusBar
        barStyle="dark-content"
        backgroundColor={COLORS.cream}
      />

      <KeyboardAvoidingView
        style={styles.keyboard}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          {/* HEADER BAR */}

          <View style={styles.headerBar}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={onBack}
              activeOpacity={0.8}
            >
              <Image
                source={require("../assets/images/icon_back.png")}
                style={styles.backIcon}
                resizeMode="contain"
              />
            </TouchableOpacity>

            <Text style={styles.headerTitle}>MINDORA</Text>

            <Image
              source={require("../assets/images/game_controller.png")}
              style={styles.headerGameIcon}
              resizeMode="contain"
            />
          </View>

          {/* WELCOME CARD */}

          <Animated.View
            style={[
              styles.welcomeCard,
              { transform: [{ translateY: slideAnim }] },
            ]}
          >
            <View style={styles.welcomeText}>
              <Text style={styles.welcomeTitle}>
                Welcome Back!
              </Text>

              <Text style={styles.welcomeSubtitle}>
                Sign in to continue your puzzle adventure!
              </Text>

              <View style={styles.welcomeTag}>
                <Image
                  source={require("../assets/images/icon_lightning.png")}
                  style={styles.lightningIcon}
                  resizeMode="contain"
                />

                <Text style={styles.welcomeTagText}>
                  Play • Think • Win
                </Text>
              </View>
            </View>

            <Animated.View
              style={{
                transform: [{ translateY: mascotAnim }],
              }}
            >
              <Image
                source={require("../assets/images/gamer_character.png")}
                style={styles.mascot}
                resizeMode="contain"
              />
            </Animated.View>
          </Animated.View>

          {/* LOGIN FORM */}

          <Animated.View
            style={[
              styles.formCard,
              { transform: [{ translateY: formSlideAnim }] },
            ]}
          >
            <Text style={styles.formTitle}>
              Login to Your Account
            </Text>

            {/* EMAIL INPUT */}

            <CustomInput
              label="Email Address"
              icon={require("../assets/images/icon_email.png")}
              placeholder="Enter your email"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              textContentType="emailAddress"
              returnKeyType="next"
            />

            {/* PASSWORD INPUT */}

            <CustomInput
              label="Password"
              icon={require("../assets/images/login_password_lock.png")}
              placeholder="Enter your password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              autoCorrect={false}
              textContentType="password"
              returnKeyType="done"
              onSubmitEditing={handleLogin}
              rightIcon={
                showPassword
                  ? require("../assets/images/login_password_eye_show.png")
                  : require("../assets/images/login_password_eye_hide.png")
              }
              onRightPress={() =>
                setShowPassword(!showPassword)
              }
            />

            {/* REMEMBER ME + FORGOT PASSWORD */}

            <View style={styles.optionsRow}>
              <TouchableOpacity
                style={styles.rememberContainer}
                onPress={() => setRememberMe(!rememberMe)}
                activeOpacity={0.7}
              >
                <View
                  style={[
                    styles.checkbox,
                    rememberMe && styles.checkboxActive,
                  ]}
                >
                  {rememberMe && (
                    <Text style={styles.checkMark}>✓</Text>
                  )}
                </View>

                <Text style={styles.rememberText}>
                  Remember me
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={onForgotPassword}
                activeOpacity={0.7}
              >
                <Text style={styles.forgotText}>
                  Forgot Password?
                </Text>
              </TouchableOpacity>
            </View>

            {/* LOGIN BUTTON */}

            <Animated.View
              style={{
                marginTop: 22,
                transform: [{ scale: buttonScale }],
              }}
            >
              <CustomButton
                title="Log In & Solve Puzzles"
                icon={require("../assets/images/rocket.png")}
                rightIcon={require("../assets/images/icon_arrow_right.png")}
                onPress={handleLogin}
                onPressIn={handlePressIn}
                onPressOut={handlePressOut}
              />
            </Animated.View>

            {/* REGISTER LINK */}

            <View style={styles.registerSection}>
              <Text style={styles.registerText}>
                Don't have an account?
              </Text>

              <TouchableOpacity
                onPress={onRegister}
                style={styles.registerLink}
                activeOpacity={0.7}
              >
                <Text style={styles.registerLinkText}>
                  Create New Account
                </Text>

                <Image
                  source={require("../assets/images/icon_arrow_right.png")}
                  style={styles.registerArrow}
                  resizeMode="contain"
                />
              </TouchableOpacity>
            </View>
          </Animated.View>

          {/* BOTTOM DECORATION */}

          <View style={styles.footer}>
            <Image
              source={require("../assets/images/star.png")}
              style={styles.footerIcon}
              resizeMode="contain"
            />

            <Text style={styles.footerText}>
              Your next adventure starts here!
            </Text>

            <Image
              source={require("../assets/images/gold_coins.png")}
              style={styles.footerIcon}
              resizeMode="contain"
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

// STYLES

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },

  keyboard: {
    flex: 1,
  },

  scroll: {
    flexGrow: 1,
    paddingHorizontal: 18,
    paddingTop: 8,
    paddingBottom: 22,
  },

  // HEADER

  headerBar: {
    height: 65,
    backgroundColor: "#FFF5C8",
    borderBottomWidth: 1.5,
    borderBottomColor: COLORS.border,
    borderRadius: 17,
    paddingHorizontal: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 18,
  },

  backButton: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: COLORS.yellow,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 2,
  },

  backIcon: {
    width: 24,
    height: 24,
  },

  headerTitle: {
    position: "absolute",
    left: 0,
    right: 0,
    textAlign: "center",
    fontSize: 21,
    fontWeight: "900",
    letterSpacing: 1,
    color: COLORS.ink,
  },

  headerGameIcon: {
    width: 48,
    height: 48,
  },

  // WELCOME CARD

  welcomeCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.card,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 20,
    padding: 14,
    marginBottom: 16,
    minHeight: 125,
  },

  welcomeText: {
    flex: 1,
    paddingRight: 5,
  },

  welcomeTitle: {
    fontSize: 20,
    fontWeight: "900",
    color: COLORS.ink,
  },

  welcomeSubtitle: {
    fontSize: 14,
    color: COLORS.brown,
    marginTop: 5,
    lineHeight: 18,
  },

  welcomeTag: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
    gap: 5,
  },

  lightningIcon: {
    width: 19,
    height: 19,
  },

  welcomeTagText: {
    fontSize: 15,
    color: COLORS.teal,
    fontWeight: "800",
  },

  mascot: {
    width: 88,
    height: 88,
  },

  // FORM

  formCard: {
    backgroundColor: COLORS.card,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 20,
    padding: 17,
  },

  formTitle: {
    fontSize: 18,
    fontWeight: "900",
    color: COLORS.ink,
    marginBottom: 7,
  },

  // OPTIONS

  optionsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 15,
  },

  rememberContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },

  checkbox: {
    width: 19,
    height: 19,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: COLORS.yellowDeep,
    justifyContent: "center",
    alignItems: "center",
  },

  checkboxActive: {
    backgroundColor: COLORS.yellow,
  },

  checkMark: {
    fontSize: 13,
    fontWeight: "900",
    color: COLORS.ink,
  },

  rememberText: {
    fontSize: 15,
    color: COLORS.brown,
    fontWeight: "600",
  },

  forgotText: {
    fontSize: 15,
    color: COLORS.teal,
    fontWeight: "800",
  },

  // REGISTER

  registerSection: {
    alignItems: "center",
    marginTop: 17,
    gap: 5,
  },

  registerText: {
    fontSize: 15,
    color: COLORS.brown,
  },

  registerLink: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    padding: 4,
  },

  registerLinkText: {
    fontSize: 16,
    fontWeight: "900",
    color: COLORS.teal,
  },

  registerArrow: {
    width: 20,
    height: 20,
  },

  // FOOTER

  footer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 17,
    gap: 8,
  },

  footerIcon: {
    width: 39,
    height: 39,
  },

  footerText: {
    fontSize: 17,
    color: COLORS.brown,
    fontWeight: "800",
  },
});