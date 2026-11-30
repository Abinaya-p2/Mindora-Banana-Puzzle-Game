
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
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

type EmailOtpVerificationProps = {
  email?: string;
  onBack?: () => void;
  onVerify?: (otp: string) => Promise<void>;
  onResend?: () => Promise<void>;
};

const COLORS = {
  ink: "#1B1B2F",
  inkSoft: "#414052",
  yellow: "#FACC15",
  yellowDeep: "#EAB308",
  white: "#FFFFFF",
  muted: "#77736A",
};

export default function EmailOtpVerificationScreen({
  email,
  onBack,
  onVerify,
  onResend,
}: EmailOtpVerificationProps) {
  const [otp, setOtp] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);

  // ==========================================
  // VERIFY OTP
  // ==========================================

  const handleVerify = async () => {
    if (verifying || resending) return;

    const enteredOtp = otp.trim();

    if (!/^\d{6}$/.test(enteredOtp)) {
      Alert.alert(
        "Invalid OTP",
        "Please enter the 6-digit OTP."
      );
      return;
    }

    if (!onVerify) {
      Alert.alert(
        "Not Connected",
        "OTP verification service is not connected."
      );
      return;
    }

    try {
      setVerifying(true);

      await onVerify(enteredOtp);

    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : "OTP verification failed. Please try again.";

      Alert.alert("Verification Failed", message);

    } finally {
      setVerifying(false);
    }
  };

  // ==========================================
  // RESEND OTP
  // ==========================================

  const handleResend = async () => {
    if (resending || verifying) return;

    if (!onResend) {
      Alert.alert(
        "Not Connected",
        "Resend OTP service is not connected."
      );
      return;
    }

    try {
      setResending(true);

      await onResend();

      setOtp("");

      Alert.alert(
        "OTP Sent",
        "A new verification code has been sent to your email."
      );

    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to resend OTP. Please try again.";

      Alert.alert("Resend Failed", message);

    } finally {
      setResending(false);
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
            keyboardDismissMode="on-drag"
            showsVerticalScrollIndicator={false}
          >
            {/* TOP BACK BUTTON */}
            <TouchableOpacity
              style={styles.backButton}
              onPress={onBack}
              activeOpacity={0.8}
              disabled={verifying || resending}
            >
              <Ionicons
                name="arrow-back"
                size={23}
                color={COLORS.ink}
              />

              <Text style={styles.backText}>
                Back
              </Text>
            </TouchableOpacity>

            <View style={styles.content}>
              {/* EMAIL ICON IMAGE */}
              <View style={styles.iconCircle}>
                <Image
                  source={require("../assets/images/icon_email.png")}
                  style={styles.emailImage}
                  resizeMode="contain"
                />
              </View>

              {/* TITLE */}
              <Text style={styles.title}>
                Verify Your Email
              </Text>

              <Text style={styles.description}>
                We have sent a 6-digit verification code to
              </Text>

              <Text style={styles.email}>
                {email || "your email address"}
              </Text>

              <Text style={styles.label}>
                Enter Verification Code
              </Text>

              {/* OTP INPUT */}
              <View style={styles.otpContainer}>
                <TextInput
                  value={otp}
                  onChangeText={(value) =>
                    setOtp(
                      value.replace(/[^0-9]/g, "").slice(0, 6)
                    )
                  }
                  placeholder="000000"
                  placeholderTextColor="#B0A99A"
                  keyboardType="number-pad"
                  maxLength={6}
                  style={styles.otpInput}
                  textAlign="center"
                  editable={!verifying && !resending}
                  autoCorrect={false}
                />
              </View>

              {/* RESEND OTP */}
              <TouchableOpacity
                onPress={handleResend}
                style={styles.resendButton}
                activeOpacity={0.7}
                disabled={verifying || resending}
              >
                <Text style={styles.resendText}>
                  {resending
                    ? "Sending new OTP..."
                    : "Didn't receive the code? "}
                  {!resending && (
                    <Text style={styles.resendHighlight}>
                      Resend OTP
                    </Text>
                  )}
                </Text>
              </TouchableOpacity>

              {/* VERIFY BUTTON */}
              <TouchableOpacity
                style={[
                  styles.verifyButton,
                  (verifying || resending) &&
                    styles.disabledButton,
                ]}
                onPress={handleVerify}
                activeOpacity={0.85}
                disabled={verifying || resending}
              >
                <Text style={styles.verifyButtonText}>
                  {verifying ? "Verifying..." : "Verify OTP"}
                </Text>

                <Ionicons
                  name="arrow-forward"
                  size={23}
                  color={COLORS.ink}
                />
              </TouchableOpacity>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </ImageBackground>
  );
}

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
    flexGrow: 1,
    justifyContent: "flex-start",
    paddingTop: 32,
    paddingBottom: 24,
  },

  iconCircle: {
    width: 124,
    height: 124,
    borderRadius: 62,
    backgroundColor: "rgba(255,249,224,0.94)",
    borderWidth: 3,
    borderColor: COLORS.yellowDeep,
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
    marginBottom: 24,
    elevation: 5,
  },

  emailImage: {
    width: 100,
    height: 100,
  },

  title: {
    color: COLORS.ink,
    fontSize: 28,
    fontWeight: "900",
    textAlign: "center",
    marginBottom: 12,
  },

  description: {
    color: COLORS.inkSoft,
    fontSize: 14,
    lineHeight: 22,
    textAlign: "center",
  },

  email: {
    color: COLORS.ink,
    fontSize: 15,
    fontWeight: "900",
    textAlign: "center",
    marginTop: 7,
    marginBottom: 30,
  },

  label: {
    color: COLORS.ink,
    fontSize: 14,
    fontWeight: "900",
    marginBottom: 10,
    marginLeft: 5,
  },

  otpContainer: {
    minHeight: 68,
    borderRadius: 17,
    borderWidth: 2,
    borderColor: COLORS.yellowDeep,
    backgroundColor: "rgba(255,255,255,0.96)",
    justifyContent: "center",
    elevation: 2,
  },

  otpInput: {
    color: COLORS.ink,
    fontSize: 29,
    fontWeight: "900",
    letterSpacing: 13,
    paddingHorizontal: 15,
    paddingVertical: 12,
  },

  resendButton: {
    alignSelf: "center",
    padding: 12,
    marginTop: 12,
    marginBottom: 22,
  },

  resendText: {
    color: COLORS.muted,
    fontSize: 13,
  },

  resendHighlight: {
    color: COLORS.ink,
    fontWeight: "900",
    textDecorationLine: "underline",
  },

  verifyButton: {
    minHeight: 60,
    borderRadius: 19,
    borderWidth: 2,
    borderColor: "#8A5700",
    backgroundColor: COLORS.yellow,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    paddingHorizontal: 18,
    elevation: 5,
  },

  disabledButton: {
    opacity: 0.6,
  },

  verifyButtonText: {
    color: COLORS.ink,
    fontSize: 17,
    fontWeight: "900",
  },
});
