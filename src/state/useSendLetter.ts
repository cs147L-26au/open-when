import { router } from "expo-router";

import { useCollections } from "@/state/CollectionsContext";
import { useCompose } from "@/state/ComposeContext";
import { useLetters } from "@/state/LettersContext";
import { hapticSuccess } from "@/state/haptics";

// Shared "Send" handler for the three review screens and Edit message.
// New letters go to Sealed and sent; edits to a sent letter go straight back to Sent.
// In a collection, the message is added to (or saved in) the collection instead.
export function useSendLetter() {
  const { send, editingId, target } = useCompose();
  const { showOnLetters } = useLetters();
  const { showNotice, getCollection } = useCollections();

  let label = editingId ? "Save changes" : "Send";
  if (target) label = target.messageId ? "Save changes" : "Add to collection";

  return {
    label,
    onSend: () => {
      const id = send();
      hapticSuccess();
      if (target) {
        showNotice(target.messageId ? "Changes saved" : `Added to ${getCollection(target.collectionId)?.name ?? "collection"}`);
        router.dismissTo({ pathname: "/collections/[id]", params: { id: target.collectionId } });
      } else if (editingId) {
        showOnLetters({ view: "Sent", highlightId: id, notice: "Changes saved" });
        router.dismissTo("/letters");
      } else {
        router.replace({ pathname: "/sealed/[id]", params: { id } });
      }
    },
  };
}
