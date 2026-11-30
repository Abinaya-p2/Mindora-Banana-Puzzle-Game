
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

import { COLORS } from "../styles/commonStyles";
import CustomInput from "../components/CustomInput";
import CustomButton from "../components/CustomButton";

type ResetPasswordScreenProps = {
  onBack?: () => void;
  onReset?: (newPassword: string) => Promise<void>;
};

const ResetPasswordScreen = ({
  onBack,
  onReset,
}: ResetPasswordScreenProps) => {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);

  const handleResetPassword = async () => {
    if (loading) return;

    if (!password.trim() || !confirmPassword.trim()) {
      Alert.alert(
        "Password Required",
        "Please fill in both password fields."
      );
      return;
    }

    if (password.length < 8) {
      Alert.alert(
        "Weak Password",
        "Your new password must contain at least 8 characters."
      );
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert(
        "Passwords Do Not Match",
        "Please make sure both passwords are the same."
      );
      return;
    }

    if (!onReset) {
      Alert.alert(
        "Reset Not Connected",
        "Password reset service is not connected."
      );
      return;
    }

    try {
      setLoading(true);
      await onReset(password);
    } catch (error: any) {
      Alert.alert(
        "Password Reset Failed",
        error?.message || "Unable to reset password. Please try again."
      );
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
          style={styles.keyboardView}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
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
            >
              <Ionicons
                name="arrow-back"
                size={23}
                color={COLORS.ink}
              />
              <Text style={styles.backText}>Back</Text>
            </TouchableOpacity>

            <View style={styles.content}>
              {/* LOCK ILLUSTRATION */}
              <View style={styles.lockCircle}>
                <Image
                  source={require("../assets/images/icon_reset_lock.png")}
                  style={styles.lockImage}
                  resizeMode="contain"
                />
              </View>

              {/* HEADING */}
              <Text style={styles.title}>
                Reset Password
              </Text>

              <Text style={styles.description}>
                Create a new password for your account.
              </Text>

              {/* NEW PASSWORD */}
              <CustomInput
                label="New Password"
                value={password}
                onChangeText={setPassword}
                placeholder="Enter new password"
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoCorrect={false}
                leftElement={
                  <Image
                    source={require("../assets/images/icon_lock.png")}
                    style={styles.inputLockIcon}
                    resizeMode="contain"
                  />
                }
                rightElement={
                  <TouchableOpacity
                    onPress={() =>
                      setShowPassword((value) => !value)
                    }
                    style={styles.eyeButton}
                    activeOpacity={0.7}
                  >
                    <Ionicons
                      name={
                        showPassword
                          ? "eye-outline"
                          : "eye-off-outline"
                      }
                      size={23}
                      color={COLORS.inkSoft}
                    />
                  </TouchableOpacity>
                }
                labelStyle={styles.inputLabel}
                containerStyle={styles.inputContainer}
                inputStyle={styles.input}
                iconStyle={styles.inputLockIcon}
              />

              {/* CONFIRM PASSWORD */}
              <CustomInput
                label="Confirm New Password"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                placeholder="Re-enter new password"
                secureTextEntry={!showConfirmPassword}
                autoCapitalize="none"
                autoCorrect={false}
                leftElement={
                  <Image
                    source={require("../assets/images/icon_lock.png")}
                    style={styles.inputLockIcon}
                    resizeMode="contain"
                  />
                }
                rightElement={
                  <TouchableOpacity
                    onPress={() =>
                      setShowConfirmPassword((value) => !value)
                    }
                    style={styles.eyeButton}
                    activeOpacity={0.7}
                  >
                    <Ionicons
                      name={
                        showConfirmPassword
                          ? "eye-outline"
                          : "eye-off-outline"
                      }
                      size={23}
                      color={COLORS.inkSoft}
                    />
                  </TouchableOpacity>
                }
                labelStyle={styles.inputLabel}
                containerStyle={styles.inputContainer}
                inputStyle={styles.input}
                iconStyle={styles.inputLockIcon}
              />

              {/* PASSWORD HINT */}
              <Text style={styles.helperText}>
                Use at least 8 characters for a stronger password.
              </Text>

              {/* RESET BUTTON */}
              <CustomButton
                title={
                  loading
                    ? "Resetting Password..."
                    : "Reset Password"
                }
                onPress={handleResetPassword}
                rightElement={
                  <Ionicons
                    name="arrow-forward"
                    size={23}
                    color={COLORS.ink}
                  />
                }
                style={styles.resetButton}
                contentStyle={styles.resetButtonContent}
                textStyle={styles.resetButtonText}
              />

              {/* BACK TO LOGIN */}
              <TouchableOpacity
                style={styles.loginLink}
                onPress={onBack}
                activeOpacity={0.7}
                disabled={loading}
              >
                <Text style={styles.loginLinkText}>
                  Back to Login
                </Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </ImageBackground>
  );
};

export default ResetPasswordScreen;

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
    paddingTop: 16,
    paddingBottom: 30,
  },

  backButton: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    paddingVertical: 10,
    paddingHorizontal: 4,
  },

  backText: {
    color: COLORS.ink,
    fontSize: 15,
    fontWeight: "800",
    marginLeft: 8,
  },

  content: {
    flex: 1,
    justifyContent: "center",
    paddingBottom: 24,
  },

  lockCircle: {
    width: 124,
    height: 124,
    borderRadius: 62,
    backgroundColor: "rgba(255, 249, 224, 0.94)",
    borderWidth: 3,
    borderColor: COLORS.yellowDeep,
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
    marginBottom: 20,
    elevation: 5,
    shadowColor: "#8A5A00",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 5,
  },

  lockImage: {
    width: 104,
    height: 104,
  },

  title: {
    color: COLORS.ink,
    fontSize: 29,
    fontWeight: "900",
    textAlign: "center",
    marginBottom: 9,
  },

  description: {
    color: COLORS.inkSoft,
    fontSize: 15,
    lineHeight: 23,
    textAlign: "center",
    marginBottom: 28,
  },

  inputLabel: {
    marginTop: 0,
    marginBottom: 9,
    marginLeft: 5,
    fontSize: 14,
    fontWeight: "900",
    color: COLORS.ink,
  },

  inputContainer: {
    height: 59,
    borderRadius: 17,
    borderWidth: 2,
    borderColor: COLORS.yellowDeep,
    backgroundColor: "rgba(255,255,255,0.96)",
    paddingHorizontal: 13,
    marginBottom: 20,
    elevation: 2,
  },

  inputLockIcon: {
    width: 30,
    height: 30,
    marginRight: 0,
  },

  input: {
    flex: 1,
    minWidth: 0,
    color: COLORS.ink,
    fontSize: 15,
    fontWeight: "600",
    paddingVertical: 13,
  },

  eyeButton: {
    padding: 7,
    marginLeft: 4,
  },

  helperText: {
    color: COLORS.muted,
    fontSize: 12,
    marginTop: -8,
    marginBottom: 20,
    marginLeft: 4,
  },

  resetButton: {
    height: 60,
    borderRadius: 19,
    borderWidth: 2,
    borderColor: "#8A5700",
    backgroundColor: COLORS.yellow,
    paddingHorizontal: 18,
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.18,
    shadowRadius: 4,
  },

  resetButtonContent: {
    gap: 12,
  },

  resetButtonText: {
    color: COLORS.ink,
    fontSize: 17,
    fontWeight: "900",
  },

  loginLink: {
    alignSelf: "center",
    marginTop: 22,
    padding: 8,
  },

  loginLinkText: {
    color: COLORS.ink,
    fontSize: 14,
    fontWeight: "900",
    textDecorationLine: "underline",
  },
});
