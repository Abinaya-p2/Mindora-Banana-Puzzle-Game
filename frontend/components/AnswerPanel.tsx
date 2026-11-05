
import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from "react-native";

import CustomButton from "./CustomButton";
import { COLORS } from "../styles/commonStyles";

type Props = {
  answer: string;
  setAnswer: (value: string) => void;
  onClear: () => void;
  onSubmit: () => void;
  editable: boolean;
  keypadVisible: boolean;
  onOpen: () => void;
  onClose: () => void;
};

const KEYS = [
  "1", "2", "3",
  "4", "5", "6",
  "7", "8", "9",
  "Clear", "0", "⌫",
];

export default function AnswerPanel({
  answer,
  setAnswer,
  onClear,
  onSubmit,
  editable,
  keypadVisible,
  onOpen,
  onClose,
}: Props) {
  const handleKeyPress = (key: string) => {
    if (!editable) return;

    if (key === "Clear") {
      onClear();
    } else if (key === "⌫") {
      setAnswer(answer.slice(0, -1));
    } else {
      setAnswer(answer + key);
    }
  };

  return (
    <View style={styles.panel}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>Your Answer</Text>

        {keypadVisible && (
          <TouchableOpacity onPress={onClose}>
            <Text style={styles.closeText}>Close ✕</Text>
          </TouchableOpacity>
        )}
      </View>

      {!keypadVisible ? (
        <TouchableOpacity
          activeOpacity={0.8}
          disabled={!editable}
          onPress={onOpen}
          style={styles.answerBox}
        >
          <Text
            style={[
              styles.answerText,
              !answer && styles.placeholder,
            ]}
          >
            {answer || "Tap to enter answer"}
          </Text>
        </TouchableOpacity>
      ) : (
        <>
          <View style={styles.answerBox}>
            <Text style={styles.answerText}>
              {answer || "Your answer"}
            </Text>
          </View>

          <View style={styles.keypad}>
            {KEYS.map((key) => {
              const isClear = key === "Clear";
              const isBackspace = key === "⌫";

              return (
                <TouchableOpacity
                  key={key}
                  activeOpacity={0.7}
                  disabled={!editable}
                  onPress={() => handleKeyPress(key)}
                  style={[
                    styles.key,
                    isClear && styles.clearKey,
                    isBackspace && styles.backspaceKey,
                    !editable && styles.disabledKey,
                  ]}
                >
                  <Text
                    style={[
                      styles.keyText,
                      (isClear || isBackspace) &&
                        styles.specialKeyText,
                    ]}
                  >
                    {key}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.submitContainer}>
            <CustomButton
              title=""
              imageType="submit"
              imageWidth={130}
              imageHeight={40}
              onPress={onSubmit}
              disabled={!editable}
            />
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 15,
    paddingTop: 5,
    paddingBottom: 3,
    borderTopWidth: 1,
    borderTopColor: "#E9E4D5",
  },

  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 5,
  },

  title: {
    fontSize: 17,
    fontWeight: "800",
    color: COLORS.dashboardInk,
  },

  closeText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#777777",
  },

  answerBox: {
    minHeight: 40,
    backgroundColor: "#FFFDF3",
    borderWidth: 1.3,
    borderColor: "#DCCF91",
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 10,
  },

  answerText: {
    fontSize: 19,
    fontWeight: "800",
    color: "#26334A",
  },

  placeholder: {
    fontSize: 14,
    fontWeight: "500",
    color: "#AAA58F",
  },

  keypad: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 4,
    marginTop: 6,
  },

  key: {
    width: "31.5%",
    height: 31,
    backgroundColor: "#F2F0D5",
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E4DDAE",
  },

  keyText: {
    fontSize: 17,
    fontWeight: "800",
    color: "#26334A",
  },

  clearKey: {
    backgroundColor: "#FCE2E2",
    borderColor: "#F3BABA",
  },

  backspaceKey: {
    backgroundColor: "#DDEEFF",
    borderColor: "#B7D8F4",
  },

  specialKeyText: {
    fontSize: 12,
  },

  disabledKey: {
    opacity: 0.45,
  },

  submitContainer: {
    alignItems: "center",
    marginTop: 4,
  },
});
