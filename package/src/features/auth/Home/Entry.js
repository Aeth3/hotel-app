import { StyleSheet, Text, View } from "react-native";
import Screen from "../../../../components/layout/Screen";
import { COLORS } from "package/src/legacyApp";

const getScreenStyle = (paddingVertical) => ({
  paddingVertical,
});

export default function Entry({ route }) {
  return (
    <Screen style={getScreenStyle(route?.params?.paddingTop)}>
      <View style={styles.container}>
        <Text
          style={styles.title}
        >
          Start building now
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
  },
  title: {
    color: COLORS.primary,
    alignSelf: "center",
    fontWeight: "700",
    fontSize: 30,
  },
});
