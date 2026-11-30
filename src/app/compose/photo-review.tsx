// Moderate task: review a photo letter before sending.
import { router } from "expo-router";
import { StyleSheet } from "react-native";

import { Button } from "@/components/Button";
import { ComposeScaffold } from "@/components/ComposeScaffold";
import { LetterPhoto } from "@/components/LetterPhoto";
import { RecipientHeader } from "@/components/RecipientHeader";
import { useCompose } from "@/state/ComposeContext";
import { useSendLetter } from "@/state/useSendLetter";

export default function ReviewPhoto() {
  const { draft } = useCompose();
  const { label, onSend } = useSendLetter();
  if (!draft.photo) return null;

  // Back to the camera screen, where they can retake or choose a different photo.
  const change = () => (router.canGoBack() ? router.back() : router.replace("/compose/photo"));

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
      <LetterPhoto photo={draft.photo} style={styles.photo} />
    </ComposeScaffold>
  );
}

const styles = StyleSheet.create({
  photo: { height: 360 },
});
