// Moderate task: review a photo letter before sending.
import { router, useLocalSearchParams } from "expo-router";
import { StyleSheet } from "react-native";

import { Button } from "@/components/Button";
import { ComposeScaffold } from "@/components/ComposeScaffold";
import { RecipientHeader } from "@/components/RecipientHeader";
import { SamplePhoto } from "@/components/SamplePhoto";
import { useCompose } from "@/state/ComposeContext";
import { useSendLetter } from "@/state/useSendLetter";
import { radius } from "@/theme/tokens";

export default function ReviewPhoto() {
  const { from } = useLocalSearchParams<{ from?: string }>();
  const { draft } = useCompose();
  const { label, onSend } = useSendLetter();
  if (!draft.photo) return null;

  // Came from the camera: go back to it. Came straight from New message (editing): open the camera.
  const change = () => (from === "camera" ? router.back() : router.replace("/compose/photo"));

  return (
    <ComposeScaffold
      title="Review message"
      footer={
        <>
          <Button label="Change photo" variant="soft" onPress={change} />
          <Button label={label} onPress={onSend} />
        </>
      }
    >
      <RecipientHeader toId={draft.toId} openWhen={draft.openWhen} />
      <SamplePhoto index={draft.photo.sample} style={styles.photo} />
    </ComposeScaffold>
  );
}

const styles = StyleSheet.create({
  photo: { height: 300, borderRadius: radius.lg },
});
