
import { StyleSheet } from "react-native";

const historyLevelStyles = StyleSheet.create({
  levelList: {
    gap: 12,
  },

  levelCard: {
    minHeight: 126,
    backgroundColor: "#f5e68f",
    borderRadius: 21,
    borderWidth: 1.5,
    borderColor: "#3f3d35",
    padding: 11,
    flexDirection: "row",
    alignItems: "center",
    elevation: 3,
    shadowColor: "#806000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.14,
    shadowRadius: 4,
  },

  levelArtworkBox: {
    width: 75,
    height: 75,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },

  levelArtwork: {
    width: 85,
    height: 85,
  },

  levelDivider: {
    width: 2,
    height: 82,
    backgroundColor: "#B7D3A8",
    marginHorizontal: 10,
    alignSelf: "center",
  },

  levelDetails: {
    flex: 1,
    minWidth: 0,
    justifyContent: "center",
    paddingRight: 4,
  },

  levelName: {
    fontSize: 20,
    fontWeight: "900",
    color: "#111A33",
    marginBottom: 4,
  },

  statusPill: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    borderRadius: 18,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },

  completedPill: {
    backgroundColor: "#C8F0B3",
  },

  progressPill: {
    backgroundColor: "#FFE09A",
  },

  statusText: {
    fontSize: 10,
    fontWeight: "900",
  },

  completedText: {
    color: "#075B20",
  },

  progressText: {
    color: "#895000",
  },

  dateRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 7,
  },

  dateText: {
    flexShrink: 1,
    fontSize: 10,
    color: "#684A2A",
  },

  scoreDivider: {
    width: 2,
    height: 82,
    backgroundColor: "#F3C45A",
    marginHorizontal: 14,
    alignSelf: "center",
  },

  scorePill: {
    minWidth: 82,
    minHeight: 56,
    borderRadius: 17,
    backgroundColor: "#dbc470",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 7,
    gap: 4,
  },

  scoreIcon: {
    width: 40,
    height: 40,
  },

  scoreText: {
    fontSize: 15,
    fontWeight: "900",
    color: "#4D3100",
  },
});

export default historyLevelStyles;
