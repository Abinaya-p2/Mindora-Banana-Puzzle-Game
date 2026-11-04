
import React from "react";

import {
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  ImageSourcePropType,
  StyleProp,
  ViewStyle,
  TextStyle,
  ImageStyle,
  View,
} from "react-native";

import { LinearGradient } from "expo-linear-gradient";
import { COLORS } from "../styles/commonStyles";

type ButtonImageType =
  | "pause"
  | "resume"
  | "quit"
  | "skip"
  | "clear"
  | "submit"
  | "next"
  | "retry";

type CustomButtonProps = {
  title: string;
  onPress: () => void;

  icon?: ImageSourcePropType;
  rightIcon?: ImageSourcePropType;

  // New PNG button support
  imageType?: ButtonImageType;
  imageWidth?: number;
  imageHeight?: number;

  leftElement?: React.ReactNode;
  rightElement?: React.ReactNode;

  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  iconStyle?: StyleProp<ImageStyle>;

  gradientColors?: readonly [string, string];

  onPressIn?: () => void;
  onPressOut?: () => void;

  disabled?: boolean;
};

const BUTTON_IMAGES: Record<ButtonImageType, ImageSourcePropType> = {
  pause: require("../assets/images/button_pause.png"),
  resume: require("../assets/images/button_resume.png"),
  quit: require("../assets/images/button_quit.png"),
  skip: require("../assets/images/button_skip.png"),
  clear: require("../assets/images/button_clear.png"),
  submit: require("../assets/images/button_submit.png"),
  next: require("../assets/images/button_next.png"),
  retry: require("../assets/images/button_retry.png"),
};

export default function CustomButton({
  title,
  onPress,
  icon,
  rightIcon,
  imageType,
  imageWidth = 145,
  imageHeight = 65,
  leftElement,
  rightElement,
  style,
  contentStyle,
  textStyle,
  iconStyle,
  gradientColors,
  onPressIn,
  onPressOut,
  disabled = false,
}: CustomButtonProps) {

  // PNG image button
  if (imageType) {
    return (
      <TouchableOpacity
        onPress={onPress}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        activeOpacity={0.8}
        disabled={disabled}
        style={[
          styles.imageButton,
          {
            width: imageWidth,
            height: imageHeight,
            opacity: disabled ? 0.5 : 1,
          },
          style,
        ]}
      >
        <Image
          source={BUTTON_IMAGES[imageType]}
          style={styles.imageButtonImage}
          resizeMode="contain"
        />
      </TouchableOpacity>
    );
  }

  // Existing normal button
  const content = (
    <View style={[styles.content, contentStyle]}>

      {leftElement ? (
        leftElement
      ) : icon ? (
        <Image
          source={icon}
          style={[styles.icon, iconStyle]}
          resizeMode="contain"
        />
      ) : null}

      <Text style={[styles.text, textStyle]}>
        {title}
      </Text>

      {rightElement ? (
        rightElement
      ) : rightIcon ? (
        <Image
          source={rightIcon}
          style={[styles.icon, iconStyle]}
          resizeMode="contain"
        />
      ) : null}

    </View>
  );

  return (
    <TouchableOpacity
      style={[
        styles.button,
        style,
        disabled && styles.disabled,
      ]}
      onPress={onPress}
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      activeOpacity={0.85}
      disabled={disabled}
    >
      {gradientColors ? (
        <LinearGradient
          colors={gradientColors}
          style={styles.gradient}
        >
          {content}
        </LinearGradient>
      ) : (
        content
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({

  button: {
    height: 55,
    borderRadius: 14,
    backgroundColor: COLORS.yellow,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
    elevation: 3,
  },

  gradient: {
    flex: 1,
    alignSelf: "stretch",
    justifyContent: "center",
    borderRadius: 14,
  },

  content: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
  },

  icon: {
    width: 29,
    height: 29,
  },

  text: {
    fontSize: 16,
    fontWeight: "900",
    color: COLORS.ink,
  },

  imageButton: {
    alignItems: "center",
    justifyContent: "center",
  },

  imageButtonImage: {
    width: "100%",
    height: "100%",
  },

  disabled: {
    opacity: 0.5,
  },
});
