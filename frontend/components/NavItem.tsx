import React from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  ImageSourcePropType,
} from "react-native";

type NavItemProps = {
  image: ImageSourcePropType;
  label: string;
  onPress: () => void;
  active?: boolean;
};

export default function NavItem({
  image,
  label,
  onPress,
  active = false,
}: NavItemProps) {
  return (
    <TouchableOpacity
      style={[styles.navItem, active && styles.activeNavItem]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <View style={styles.navIconBox}>
        <Image source={image} style={styles.navImage} resizeMode="contain" />
        <Text style={styles.navLabel}>{label}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  navItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  activeNavItem: {},
  navIconBox: {
    width: "83%",
    height: 69,
    borderRadius: 15,
    backgroundColor: "#F4D76E",
    alignItems: "center",
    justifyContent: "center",
  },
  navImage: {
    width: 50,
    height: 50,
    marginBottom: 2,
  },
  navLabel: {
    color: "#62552D",
    fontSize: 12,
    fontWeight: "900",
  },
});