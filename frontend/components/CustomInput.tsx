import {
  View,
  Text,
  TextInput,
  Image,
  TouchableOpacity,
  StyleSheet,
  ImageSourcePropType,
  TextInputProps,
  StyleProp,
  ViewStyle,
  TextStyle,
  ImageStyle,
} from "react-native";

import { COLORS } from "../styles/commonStyles";

type CustomInputProps = {
  label: string;
  value: string;
  onChangeText: (text: string) => void;

  icon?: ImageSourcePropType;
  rightIcon?: ImageSourcePropType;
  onRightPress?: () => void;

  leftElement?: React.ReactNode;
  rightElement?: React.ReactNode;

  containerStyle?: StyleProp<ViewStyle>;
  inputStyle?: StyleProp<TextStyle>;
  labelStyle?: StyleProp<TextStyle>;
  iconStyle?: StyleProp<ImageStyle>;
} & Omit<TextInputProps, "value" | "onChangeText">;

export default function CustomInput({
  label,
  value,
  onChangeText,
  icon,
  rightIcon,
  onRightPress,
  leftElement,
  rightElement,
  containerStyle,
  inputStyle,
  labelStyle,
  iconStyle,
  ...inputProps
}: CustomInputProps) {
  return (
    <View>
      <Text style={[styles.label, labelStyle]}>{label}</Text>

      <View style={[styles.inputContainer, containerStyle]}>
        {leftElement ? (
          leftElement
        ) : icon ? (
          <Image
            source={icon}
            style={[styles.icon, iconStyle]}
            resizeMode="contain"
          />
        ) : null}

        <TextInput
          style={[styles.input, inputStyle]}
          value={value}
          onChangeText={onChangeText}
          placeholderTextColor="#A69B7B"
          {...inputProps}
        />

        {rightElement ? (
          rightElement
        ) : rightIcon ? (
          <TouchableOpacity onPress={onRightPress}>
            <Image
              source={rightIcon}
              style={[styles.icon, iconStyle]}
              resizeMode="contain"
            />
          </TouchableOpacity>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    fontSize: 13,
    fontWeight: "800",
    color: COLORS.ink,
    marginTop: 13,
    marginBottom: 7,
  },

  inputContainer: {
    height: 53,
    backgroundColor: COLORS.white,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: "#111",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    gap: 9,
    elevation: 2,
  },

  input: {
    flex: 1,
    fontSize: 14,
    color: COLORS.ink,
    padding: 8,
  },

  icon: {
    width: 30,
    height: 30,
  },
});
