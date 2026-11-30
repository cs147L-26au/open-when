// Moderate task: review a text letter before sending.
import { router } from "expo-router";

import { Button } from "@/components/Button";
import { LetterCard } from "@/components/LetterCard";
import { ComposeScaffold } from "@/components/ComposeScaffold";
import { RecipientHeader } from "@/components/RecipientHeader";
import { getFriend, openWhenShort } from "@/data/compose";
import { useCompose } from "@/state/ComposeContext";
import { useSendLetter } from "@/state/useSendLetter";

export default function ReviewText() {
  const { draft } = useCompose();
  const { label, onSend } = useSendLetter();
  const friend = getFriend(draft.toId);
  return (
    <ComposeScaffold
      title="Review message"
      footer={
        <>
          <Button label="Edit text" variant="soft" onPress={() => router.back()} />
          <Button label={label} onPress={onSend} />
        </>
      }
    >
      <RecipientHeader toId={draft.toId} openWhen={draft.openWhen} />
      <LetterCard overline={friend && draft.openWhen ? openWhenShort(friend, draft.openWhen) : ""} text={draft.text} />
    </ComposeScaffold>
  );
}
