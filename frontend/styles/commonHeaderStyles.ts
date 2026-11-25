import { StyleSheet } from "react-native";

const commonHeaderStyles = StyleSheet.create({
  backButton: {
    width: 46,
    height: 46,
    borderRadius: 15,
    backgroundColor: "#FACC15",
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitleContainer: {
    flex: 1,
    alignItems: "flex-end",
    marginHorizontal: 11,
  },
  username: {
    fontSize: 23,
    fontWeight: "900",
    color: "#111A33",
  },
  email: {
    fontSize: 14,
    fontWeight: "800",
    color: "#0B6E99",
    marginTop: 2,
  },
  profileButton: {
    width: 49,
    height: 49,
    borderRadius: 25,
    overflow: "hidden",
    borderWidth: 2,
    borderColor: "#FFFFFF",
    backgroundColor: "#806500",
  },
  avatar: {
    width: "100%",
    height: "100%",
    borderRadius: 25,
  },
});

export default commonHeaderStyles;