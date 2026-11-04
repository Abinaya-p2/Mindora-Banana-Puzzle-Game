import React from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { COLORS } from "../styles/commonStyles";

type Props = {
  playerName: string;
  onBack: () => void;
  onProfile: () => void;
  onLogout: () => void;
};

export default function LevelHeader({
  playerName,
  onBack,
  onProfile,
  onLogout,
}: Props) {
  return (
    <View style={styles.header}>
      <TouchableOpacity
        style={styles.backButton}
        onPress={onBack}
        activeOpacity={0.8}
      >
        <Ionicons
          name="arrow-back"
          size={29}
          color={COLORS.dashboardInk}
        />
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.profilePill}
        onPress={onProfile}
        activeOpacity={0.8}
      >
        <Text style={styles.profileName}>{playerName}</Text>

        <Image
          source={require("../assets/images/avatar_abi.png")}
          style={styles.headerAvatar}
          resizeMode="cover"
        />
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.logoutButton}
        onPress={onLogout}
        activeOpacity={0.8}
      >
        <Image
          source={require("../assets/images/icon_logout.png")}
          style={styles.logoutIcon}
          resizeMode="contain"
        />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    height: 66,
    backgroundColor: COLORS.header,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,
  },

  backButton: {
    width: 48,
    height: 46,
    borderRadius: 25,
    backgroundColor: COLORS.dashboardYellow,
    alignItems: "center",
    justifyContent: "center",
  },

  profilePill: {
    height: 58,
    minWidth: 147,
    paddingHorizontal: 15,
    borderRadius: 35,
    backgroundColor: "#FFFDF0",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    elevation: 4,
  },

  profileName: {
    color: COLORS.dashboardInk,
    fontSize: 17,
    fontWeight: "700",
  },

  headerAvatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
  },

  logoutButton: {
    width: 42,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
  },

  logoutIcon: {
    width: 32,
    height: 32,
  },
});