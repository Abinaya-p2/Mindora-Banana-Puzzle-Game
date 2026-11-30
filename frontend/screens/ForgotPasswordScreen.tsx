
import React, { useState } from "react";

import {
  Alert,
  Image,
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import CustomInput from "../components/CustomInput";
import CustomButton from "../components/CustomButton";

const COLORS = {
  ink: "#1B1B2F",
  inkSoft: "#333645",
  yellow: "#FACC15",
  yellowDeep: "#EAB308",
  cream: "#FFF9E0",
  white: "#FFFFFF",
  muted: "#77736A",
};

type ForgotPasswordScreenProps = {
  onBack?: () => void;
  onSubmit?: (email: string) => Promise<void>;
};

const ForgotPasswordScreen = ({
  onBack,
  onSubmit,
}: ForgotPasswordScreenProps) => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSendResetLink = async () => {
    if (loading) return;

    const trimmedEmail = email.trim().toLowerCase();

    if (!trimmedEmail) {
      Alert.alert(
        "Email Required",
        "Please enter your email address."
      );
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(trimmedEmail)) {
      Alert.alert(
        "Invalid Email",
        "Please enter a valid email address."
      );
      return;
    }

    if (!onSubmit) {
      Alert.alert(
        "Service Not Connected",
        "Password reset service is not connected."
      );
      return;
    }

    try {
      setLoading(true);

      await onSubmit(trimmedEmail);

    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to send OTP. Please try again.";

      Alert.alert("OTP Sending Failed", message);

    } finally {
      setLoading(false);
    }
  };

  return (
    <ImageBackground
      source={require("../assets/images/puzzle_yellow_background_1.png")}
      style={styles.container}
      resizeMode="cover"
    >
      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={styles.keyboardView}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* BACK BUTTON */}
            <TouchableOpacity
              style={styles.backButton}
              onPress={onBack}
              activeOpacity={0.8}
              disabled={loading}
            >
              <Ionicons
                name="arrow-back"
                size={23}
                color={COLORS.ink}
              />

              <Text style={styles.backText}>
                Back to Login
              </Text>
            </TouchableOpacity>

            {/* MAIN CONTENT */}
            <View style={styles.content}>

              {/* CARTOON LOCK PNG */}
              <View style={styles.iconCircle}>
                <Image
                  source={require("../assets/images/icon_lock.png")}
                  style={styles.lockImage}
                  resizeMode="contain"
                />

                <View style={styles.smallYellowCircle}>
                  <Ionicons
                    name="help"
                    size={16}
                    color={COLORS.ink}
                  />
                </View>
              </View>

              {/* TITLE */}
              <Text style={styles.title}>
                Forgot Password?
              </Text>

              {/* DESCRIPTION */}
              <Text style={styles.description}>
                Don't worry! It happens. Enter your email
                address and we'll help you reset your password.
              </Text>

              {/* EMAIL INPUT */}
              <CustomInput
                label="Email Address"
                value={email}
                onChangeText={setEmail}
                placeholder="Enter your email"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                leftElement={
                  <Ionicons
                    name="mail-outline"
                    size={23}
                    color={COLORS.yellowDeep}
                    style={styles.emailIcon}
                  />
                }
                containerStyle={styles.inputContainer}
                inputStyle={styles.input}
                labelStyle={styles.label}
              />

              {/* RESET BUTTON */}
              <CustomButton
                title={
                  loading
                    ? "Sending OTP..."
                    : "Send Reset Link"
                }
                onPress={handleSendResetLink}
                gradientColors={["#FDE047", "#EAB308"]}
                rightElement={
                  <Ionicons
                    name="arrow-forward"
                    size={22}
                    color={COLORS.ink}
                  />
                }
                style={styles.button}
                contentStyle={styles.buttonGradient}
                textStyle={styles.buttonText}
              />

              {/* BOTTOM LOGIN LINK */}
              <View style={styles.bottomContainer}>
                <Text style={styles.bottomText}>
                  Remember your password?{" "}
                </Text>

                <TouchableOpacity
                  onPress={onBack}
                  disabled={loading}
                >
                  <Text style={styles.loginText}>
                    Login
                  </Text>
                </TouchableOpacity>
              </View>

            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </ImageBackground>
  );
};

export default ForgotPasswordScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  safeArea: {
    flex: 1,
  },

  keyboardView: {
    flex: 1,
  },

  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 25,
    paddingTop: 20,
    paddingBottom: 30,
  },

  backButton: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    paddingVertical: 10,
  },

  backText: {
    color: COLORS.ink,
    fontSize: 15,
    fontWeight: "700",
    marginLeft: 9,
  },

  content: {
    flex: 1,
    justifyContent: "center",
    paddingBottom: 40,
  },

  iconCircle: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: "#FFF2B8",
    borderWidth: 3,
    borderColor: COLORS.yellowDeep,
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
    marginBottom: 28,
    position: "relative",
    elevation: 5,
  },

  lockImage: {
    width: 82,
    height: 82,
  },

  smallYellowCircle: {
    position: "absolute",
    right: -5,
    top: -5,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.cream,
    borderWidth: 2,
    borderColor: COLORS.ink,
    alignItems: "center",
    justifyContent: "center",
  },

  title: {
    color: COLORS.ink,
    fontSize: 30,
    fontWeight: "900",
    textAlign: "center",
    marginBottom: 15,
  },

  description: {
    color: COLORS.inkSoft,
    fontSize: 15,
    lineHeight: 24,
    textAlign: "center",
    marginBottom: 40,
    paddingHorizontal: 5,
  },

  label: {
    color: COLORS.ink,
    fontSize: 14,
    fontWeight: "800",
    marginBottom: 10,
  },

  inputContainer: {
    height: 58,
    borderRadius: 15,
    borderWidth: 2,
    borderColor: "#E8CE65",
    backgroundColor: COLORS.white,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    marginBottom: 25,
  },

  emailIcon: {
    marginRight: 12,
  },

  input: {
    flex: 1,
    color: COLORS.ink,
    fontSize: 15,
    fontWeight: "500",
  },

  button: {
    height: 60,
    borderRadius: 16,
    overflow: "hidden",
    marginTop: 5,
    borderWidth: 2,
    borderColor: COLORS.ink,
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.18,
    shadowRadius: 4,
  },

  buttonGradient: {
    height: 60,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },

  buttonText: {
    color: COLORS.ink,
    fontSize: 17,
    fontWeight: "900",
  },

  bottomContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 35,
    flexWrap: "wrap",
  },

  bottomText: {
    color: COLORS.inkSoft,
    fontSize: 14,
  },

  loginText: {
    color: COLORS.ink,
    fontSize: 14,
    fontWeight: "900",
    textDecorationLine: "underline",
  },
});
