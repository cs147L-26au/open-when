// Complex task, step 1: New collection (Figma "New collection", "– friend added", "– name added").
// Opened from the Collections tab, a friend’s profile (`to` preset), or Move message → "New collection…"
// (`moveFrom` + `moveMessage`: the message moves into the new collection once it’s made).
import { router, useLocalSearchParams } from "expo-router";

import { CollectionForm } from "@/components/CollectionForm";
import { useCollections } from "@/state/CollectionsContext";

export default function NewCollection() {
  const { to, moveFrom, moveMessage } = useLocalSearchParams<{ to?: string; moveFrom?: string; moveMessage?: string }>();
  const { createCollection, moveMessage: move, showNotice } = useCollections();

  return (
    <CollectionForm
      title="New collection"
      submitLabel="Create collection"
      stampy="Big week ahead for them? Fill it with little surprises."
      initialToId={to}
      onSubmit={(toId, name) => {
        const id = createCollection(toId, name);
        if (moveFrom && moveMessage) {
          move(moveFrom, moveMessage, id);
          showNotice(`Moved to ${name}`);
          router.dismissTo({ pathname: "/collections/[id]", params: { id: moveFrom } });
          return;
        }
        showNotice("Collection created");
        router.replace({ pathname: "/collections/[id]", params: { id } });
      }}
    />
  );
}
