import { StyleSheet } from "react-native";
const historyStyles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#FFF1A8",
  },

  header: {
    minHeight: 76,
    backgroundColor: "#E9E09B",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 15,
    paddingVertical: 9,
  },

  scroll: {
    flex: 1,
  },

  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 17,
    paddingBottom: 22,
  },

  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 17,
    gap: 8,
  },

  titleArtwork: {
    width: 58,
    height: 58,
  },

  titleTextWrap: {
    flex: 1,
    minWidth: 0,
  },

  pageTitle: {
    fontSize: 24,
    fontWeight: "900",
    color: "#111A33",
  },

  pageSubtitle: {
    fontSize: 12,
    color: "#684A2A",
    marginTop: 2,
  },

  bottomNav: {
    minHeight: 82,
    backgroundColor: "#FFE99B",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    paddingHorizontal: 8,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: "#c5c3ba",
  },
});

export default historyStyles;
