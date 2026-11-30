import { StyleSheet } from "react-native";

const historyEmptyStyles = StyleSheet.create({
  stateContainer: {
    flex: 1,
    minHeight: 180,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyCard: {
    minHeight: 210,
    borderRadius: 20,
    backgroundColor: "#FFFDF1",
    borderWidth: 1.5,
    borderColor: "#e9d795",
    alignItems: "center",
    justifyContent: "center",
    padding: 22,
  },
  emptyIcon: {
    width: 65,
    height: 65,
  },
  emptyTitle: {
    fontSize: 19,
    fontWeight: "900",
    color: "#302817",
    marginTop: 10,
  },
  emptyText: {
    fontSize: 13,
    color: "#75643A",
    textAlign: "center",
    marginTop: 7,
  },
});

export default historyEmptyStyles;