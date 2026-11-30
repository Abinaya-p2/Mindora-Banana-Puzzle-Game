
import { StyleSheet } from "react-native";

const historySummaryStyles = StyleSheet.create({
  summaryCard: {
    minHeight: 142,
    backgroundColor: "#f8e57a",
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: "#3f3d35",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    paddingVertical: 12,
    marginBottom: 18,
    elevation: 4,
    shadowColor: "#6e6548",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.16,
    shadowRadius: 5,
  },

  summaryItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  summaryIconContainer: {
    height: 90,
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
  },

  gameControllerIcon: {
    width: 85,
    height: 85,
  },

  summaryIcon: {
    width: 85,
    height: 85,
    marginBottom: 2,
  },

  summaryNumber: {
    fontSize: 27,
    fontWeight: "900",
    color: "#111A33",
    textAlign: "center",
  },

  summaryLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#080808",
    textAlign: "center",
  },

  summaryDivider: {
    width: 1.5,
    height: 78,
    backgroundColor: "#0f0f0f",
  },
});

export default historySummaryStyles;
