
import React, {
  useMemo,
  useState,
  useEffect,
  useRef,
} from "react";

import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  Animated,
  Easing,
  Image,
  Alert,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";

import CustomInput from "../components/CustomInput";
import CustomButton from "../components/CustomButton";
import { COLORS } from "../styles/commonStyles";
import { File } from "expo-file-system";
import { fetch as expoFetch } from "expo/fetch";
import { API_BASE_URL } from "../services/api";

type Props = {
  navigation?: any;
};

type Strength = {
  score: 0 | 1 | 2 | 3;
  label: string;
};

type RegisterResponse = {
  user_id: number;
  username: string;
  email: string;
  profile_image?: string | null;
};

const getStrength = (pw: string): Strength => {
  if (!pw) return { score: 0, label: "" };

  let points = 0;

  if (pw.length >= 8) points++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) points++;
  if (/\d/.test(pw)) points++;
  if (/[^A-Za-z0-9]/.test(pw)) points++;

  if (points <= 1) return { score: 1, label: "Weak" };
  if (points <= 3) return { score: 2, label: "Good" };

  return { score: 3, label: "Strong" };
};

export default function RegisterScreen({ navigation }: Props) {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const [profileImage, setProfileImage] =
    useState<ImagePicker.ImagePickerAsset | null>(null);

  const strength = useMemo(
    () => getStrength(password),
    [password]
  );

  const usernameValid = username.trim().length >= 3;

  // PROFILE PHOTO PICKER
  const handlePickProfileImage = async () => {
    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          "Permission Required",
          "Please allow Mindora to access your photos to choose a profile picture."
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets.length > 0) {
        setProfileImage(result.assets[0]);
      }
    } catch {
      Alert.alert(
        "Unable to open gallery",
        "Please try again."
      );
    }
  };

  // ANIMATIONS
  const slideAnim = useRef(new Animated.Value(30)).current;
  const formSlideAnim = useRef(new Animated.Value(30)).current;
  const iconAnim = useRef(new Animated.Value(0)).current;
  const buttonScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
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
        Animated.timing(iconAnim, {
          toValue: -5,
          duration: 700,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),

        Animated.timing(iconAnim, {
          toValue: 0,
          duration: 700,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );

    bounce.start();

    return () => bounce.stop();
  }, [slideAnim, formSlideAnim, iconAnim]);

  // BUTTON ANIMATIONS
  const handleButtonPressIn = () => {
    Animated.spring(buttonScale, {
      toValue: 0.96,
      useNativeDriver: true,
    }).start();
  };

  const handleButtonPressOut = () => {
    Animated.spring(buttonScale, {
      toValue: 1,
      friction: 4,
      useNativeDriver: true,
    }).start();
  };

  // BACKEND REGISTRATION (Expo SDK 57 multipart upload)
  const handleRegister = async () => {
    const cleanUsername = username.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (cleanUsername.length < 3) {
      Alert.alert("Invalid Username", "Username must contain at least 3 characters.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      Alert.alert("Invalid Email", "Please enter a valid email address.");
      return;
    }

    if (password.length < 8) {
      Alert.alert("Invalid Password", "Password must contain at least 8 characters.");
      return;
    }

    if (isLoading) return;

    try {
      setIsLoading(true);

      const formData = new FormData();
      formData.append("username", cleanUsername);
      formData.append("email", cleanEmail);
      formData.append("password", password);

      if (profileImage?.uri) {
        const mimeType = profileImage.mimeType || "image/jpeg";
        const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

        if (!allowedTypes.includes(mimeType)) {
          Alert.alert("Unsupported Image", "Please select a JPG, PNG, or WEBP image.");
          return;
        }

        const imageFile = new File(profileImage.uri);

        if (!imageFile.exists) {
          throw new Error("Selected profile image could not be found. Please select it again.");
        }

        if (imageFile.size > 5 * 1024 * 1024) {
          Alert.alert("Image Too Large", "Profile image must be smaller than 5 MB.");
          return;
        }

        const extension = mimeType === "image/png"
          ? "png"
          : mimeType === "image/webp"
            ? "webp"
            : "jpg";

        // Expo File + expo/fetch avoids the unsupported React Native FormDataPart.
        formData.append("profile_image", imageFile, `profile.${extension}`);
      }

      const response = await expoFetch(`${API_BASE_URL}/api/auth/register`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          // Do not manually set Content-Type; expo/fetch adds the multipart boundary.
        },
        body: formData,
      });

      const responseText = await response.text();
      let result: RegisterResponse & { detail?: unknown };

      try {
        result = responseText
          ? JSON.parse(responseText)
          : ({} as RegisterResponse & { detail?: unknown });
      } catch {
        throw new Error("The server returned an invalid response.");
      }

      if (!response.ok) {
        const detail = result.detail;
        const message = typeof detail === "string"
          ? detail
          : detail
            ? JSON.stringify(detail)
            : `Registration failed (${response.status}).`;
        throw new Error(message);
      }

      Alert.alert(
        "Registration Successful 🎉",
        `Welcome to Mindora, ${result.username || cleanUsername}!`,
        [{ text: "Continue to Login", onPress: () => navigation?.navigate?.("Login") }]
      );
    } catch (error: unknown) {
      const message = error instanceof Error
        ? error.message
        : "Registration failed. Please try again.";
      Alert.alert("Registration Failed", message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.root}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={COLORS.cream}
      />

      {/* TOP BAR */}
      <View style={styles.topBar}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation?.goBack?.()}
        >
          <Ionicons
            name="chevron-back"
            size={23}
            color={COLORS.ink}
          />
        </TouchableOpacity>

        <Text style={styles.topTitle}>MINDORA</Text>

        <Image
          source={require("../assets/images/game_controller.png")}
          style={styles.topGameImage}
          resizeMode="contain"
        />
      </View>

      <KeyboardAvoidingView
        style={styles.keyboardView}
        // Android needs height adjustment so the keyboard does not cover
        // the password field and the bottom of the registration form.
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={0}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
          bounces={false}
          automaticallyAdjustKeyboardInsets={Platform.OS === "ios"}
        >
          {/* HEADER CARD */}
          <Animated.View
            style={[
              styles.headerCard,
              {
                transform: [{ translateY: slideAnim }],
              },
            ]}
          >
            <Animated.View
              style={[
                styles.avatarWrap,
                { transform: [{ translateY: iconAnim }] },
              ]}
            >
              <TouchableOpacity
                style={styles.avatar}
                onPress={handlePickProfileImage}
                activeOpacity={0.8}
              >
                <Image
                  source={
                    profileImage
                      ? { uri: profileImage.uri }
                      : require("../assets/images/profile_game_icon.png")
                  }
                  style={styles.gamerImage}
                  resizeMode="contain"
                />
              </TouchableOpacity>
            </Animated.View>

            <View style={styles.headerText}>
              <Text style={styles.headerTitle}>
                Create Mindora{"\n"}Account
              </Text>

              <Text style={styles.headerSub}>
                Join the puzzle challenge!
              </Text>

              <View style={styles.gameDecoration}>
                <Ionicons
                  name="flash"
                  size={14}
                  color={COLORS.teal}
                />

                <Text style={styles.gameDecorationText}>
                  Play • Think • Win
                </Text>
              </View>
            </View>

            <Image
              source={require("../assets/images/trophy.png")}
              style={styles.trophyImage}
              resizeMode="contain"
            />
          </Animated.View>

          {/* FORM CARD */}
          <Animated.View
            style={[
              styles.formCard,
              {
                transform: [
                  {
                    translateY: formSlideAnim,
                  },
                ],
              },
            ]}
          >
            {/* USERNAME */}
            <CustomInput
              label="Username"
              value={username}
              onChangeText={setUsername}
              placeholder="Enter your username"
              autoCapitalize="none"
              autoCorrect={false}
              textContentType="username"
              leftElement={
                <Ionicons
                  name="person-outline"
                  size={20}
                  color={COLORS.iconMuted}
                />
              }
              rightElement={
                usernameValid ? (
                  <Ionicons
                    name="checkmark-circle"
                    size={21}
                    color={COLORS.teal}
                  />
                ) : null
              }
              containerStyle={styles.inputWrap}
              inputStyle={styles.input}
              labelStyle={styles.label}
            />

            {/* EMAIL */}
            <CustomInput
              label="Email Address"
              value={email}
              onChangeText={setEmail}
              placeholder="Enter your email"
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
              textContentType="emailAddress"
              leftElement={
                <Ionicons
                  name="mail-outline"
                  size={20}
                  color={COLORS.iconMuted}
                />
              }
              containerStyle={styles.inputWrap}
              inputStyle={styles.input}
              labelStyle={styles.label}
            />

            {/* PASSWORD */}
            <CustomInput
              label="Password"
              value={password}
              onChangeText={setPassword}
              placeholder="Create a password"
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              autoCorrect={false}
              textContentType="newPassword"
              leftElement={
                <Ionicons
                  name="lock-closed-outline"
                  size={20}
                  color={COLORS.iconMuted}
                />
              }
              rightElement={
                <TouchableOpacity
                  onPress={() =>
                    setShowPassword(previous => !previous)
                  }
                >
                  <Ionicons
                    name={
                      showPassword
                        ? "eye-off-outline"
                        : "eye-outline"
                    }
                    size={21}
                    color={COLORS.iconMuted}
                  />
                </TouchableOpacity>
              }
              containerStyle={styles.inputWrap}
              inputStyle={styles.input}
              labelStyle={styles.label}
            />

            {/* PASSWORD STRENGTH */}
            <View style={styles.strengthWrap}>
              <View style={styles.strengthHeader}>
                <Text style={styles.strengthLabel}>
                  Security Strength
                </Text>

                <Text style={styles.strengthValue}>
                  {strength.label}
                </Text>
              </View>

              <View style={styles.bars}>
                {[1, 2, 3].map(i => (
                  <View
                    key={i}
                    style={[
                      styles.bar,
                      {
                        backgroundColor:
                          strength.score >= i
                            ? COLORS.teal
                            : COLORS.barOff,
                      },
                    ]}
                  />
                ))}
              </View>
            </View>

            {/* CREATE ACCOUNT BUTTON */}
            <Animated.View
              style={{ transform: [{ scale: buttonScale }] }}
            >
              <CustomButton
                title={
                  isLoading
                    ? "Creating Account..."
                    : "Create Account"
                }
                onPress={handleRegister}
                icon={require("../assets/images/rocket.png")}
                rightElement={
                  <Ionicons
                    name="arrow-forward"
                    size={19}
                    color={COLORS.ink}
                  />
                }
                style={styles.createBtn}
                textStyle={styles.createText}
                iconStyle={styles.rocketImage}
                onPressIn={handleButtonPressIn}
                onPressOut={handleButtonPressOut}
              />
            </Animated.View>

            {/* LOGIN LINK */}
            <View style={styles.loginSection}>
              <Text style={styles.loginText}>
                Already have an account?
              </Text>

              <TouchableOpacity
                style={styles.loginLinkWrap}
                onPress={() => navigation?.navigate?.("Login")}
                activeOpacity={0.7}
              >
                <Text style={styles.link}>
                  Log in to Mindora
                </Text>

                <Ionicons
                  name="arrow-forward-circle"
                  size={19}
                  color={COLORS.teal}
                />
              </TouchableOpacity>
            </View>
          </Animated.View>

          {/* BOTTOM DECORATION */}
          <View style={styles.bottomDecoration}>
            <Image
              source={require("../assets/images/star.png")}
              style={styles.bottomStar}
              resizeMode="contain"
            />

            <Text style={styles.bottomText}>
              Your next adventure starts here!
            </Text>

            <Image
              source={require("../assets/images/gold_coins.png")}
              style={styles.bottomCoins}
              resizeMode="contain"
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

// STYLES
const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.white,
  },

  keyboardView: {
    flex: 1,
  },

  topBar: {
    height: 69,
    backgroundColor: COLORS.cream,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 18,
  },

  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 20,
    backgroundColor: COLORS.yellow,
    alignItems: "center",
    justifyContent: "center",
  },

  topTitle: {
    fontSize: 17,
    fontWeight: "900",
    color: COLORS.ink,
    letterSpacing: 1,
  },

  topGameImage: {
    width: 47,
    height: 47,
  },

  scroll: {
    flexGrow: 1,
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 14,
  },

  headerCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.cream,
    borderWidth: 1.2,
    borderColor: COLORS.yellowDeep,
    borderRadius: 18,
    paddingVertical: 13,
    paddingHorizontal: 13,
  },

  avatarWrap: {
    alignItems: "center",
    justifyContent: "center",
  },

  avatar: {
    width: 92,
    height: 92,
    borderRadius: 46,
    backgroundColor: "transparent",
    alignItems: "center",
    justifyContent: "center",
    overflow: "visible",
    borderWidth: 0,
  },

  gamerImage: {
    width: 92,
    height: 92,
    borderRadius: 0,
  },

  headerText: {
    flex: 1,
    marginLeft: 12,
  },

  headerTitle: {
    fontSize: 18,
    fontWeight: "900",
    color: COLORS.ink,
    lineHeight: 21,
  },

  headerSub: {
    marginTop: 3,
    fontSize: 15,
    color: COLORS.registerBrown,
  },

  gameDecoration: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
    gap: 4,
  },

  gameDecorationText: {
    fontSize: 14,
    fontWeight: "700",
    color: COLORS.teal,
  },

  trophyImage: {
    width: 48,
    height: 48,
    marginLeft: 2,
  },

  formCard: {
    marginTop: 13,
    backgroundColor: COLORS.cream,
    borderWidth: 1.2,
    borderColor: COLORS.yellowDeep,
    borderRadius: 18,
    paddingHorizontal: 15,
    paddingTop: 12,
    paddingBottom: 13,
  },

  label: {
    fontSize: 17,
    fontWeight: "800",
    color: COLORS.ink,
    marginBottom: 7,
    marginTop: 17,
  },

  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    borderRadius: 12,
    height: 44,
    paddingHorizontal: 12,
    gap: 9,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.07,
    shadowRadius: 2,
    elevation: 2,
  },

  input: {
    flex: 1,
    fontSize: 14,
    color: COLORS.ink,
    paddingVertical: 6,
  },

  strengthWrap: {
    marginTop: 13,
  },

  strengthHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  strengthLabel: {
    fontSize: 14,
    fontWeight: "800",
    color: COLORS.registerBrown,
  },

  strengthValue: {
    fontSize: 16,
    fontWeight: "800",
    color: COLORS.teal,
  },

  bars: {
    flexDirection: "row",
    gap: 7,
    marginTop: 6,
  },

  bar: {
    flex: 1,
    height: 6,
    borderRadius: 5,
  },

  createBtn: {
    marginTop: 18,
    height: 47,
    borderRadius: 13,
    backgroundColor: COLORS.yellow,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    elevation: 2,
  },

  rocketImage: {
    width: 38,
    height: 38,
  },

  createText: {
    fontSize: 18,
    fontWeight: "900",
    color: COLORS.ink,
  },

  loginSection: {
    marginTop: 14,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },

  loginText: {
    fontSize: 14,
    color: COLORS.registerBrown,
    textAlign: "center",
  },

  loginLinkWrap: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 3,
    paddingHorizontal: 8,
  },

  link: {
    fontSize: 15,
    color: COLORS.teal,
    fontWeight: "900",
  },

  bottomDecoration: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
    gap: 6,
  },

  bottomStar: {
    width: 30,
    height: 30,
  },

  bottomText: {
    fontSize: 17,
    color: COLORS.registerBrown,
    fontWeight: "600",
  },

  bottomCoins: {
    width: 30,
    height: 30,
  },
});
