import { router } from "expo-router";

import { useCompose } from "@/state/ComposeContext";
import { useLetters } from "@/state/LettersContext";

// Shared "Send" handler for the three review screens.
// New letters go to Sealed and sent; edits to a sent letter go straight back to Sent.
export function useSendLetter() {
  const { send, editingId } = useCompose();
  const { showOnLetters } = useLetters();
  return {
    label: editingId ? "Save changes" : "Send",
    onSend: () => {
      const id = send();
      if (editingId) {
        showOnLetters({ view: "Sent", highlightId: id, notice: "Changes saved" });
        router.dismissTo("/letters");
      } else {
        router.replace({ pathname: "/sealed/[id]", params: { id } });
      }
    },
  };
}
