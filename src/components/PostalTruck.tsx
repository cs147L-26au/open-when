import { Image } from "react-native";

// Figma "Postal delivery illustration" (Stampy waving from the teal-trim mail truck),
// shown on the Sealed and sent screen. Exported at 359 × 300 with a transparent background.
export function PostalTruck() {
  return (
    <Image
      source={require("../../assets/images/stampy-truck.png")}
      style={{ width: 359, height: 300 }}
      resizeMode="contain"
      accessibilityLabel="Stampy waving from the Open When mail truck"
    />
  );
}
