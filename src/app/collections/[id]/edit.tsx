// Complex task: Edit collection (Figma "Edit collection"). Rename it or pick a different friend
// (only while it’s a draft: once sent, the letters already belong to that friend).
import { router, useLocalSearchParams } from "expo-router";

import { CollectionForm } from "@/components/CollectionForm";
import { getFriend } from "@/data/compose";
import { useCollections } from "@/state/CollectionsContext";

export default function EditCollection() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getCollection, updateCollection, showNotice } = useCollections();
  const collection = getCollection(id);
  if (!collection) return null;

  return (
    <CollectionForm
      title="Edit collection"
      submitLabel="Save changes"
      stampy={
        collection.sentAt
          ? `It’s already with ${getFriend(collection.toId)?.name ?? "your friend"}, so you can only change the name.`
          : "Fix the name or pick a different friend. Your letters stay put."
      }
      recipientLocked={!!collection.sentAt}
      initialToId={collection.toId}
      initialName={collection.name}
      onSubmit={(toId, name) => {
        updateCollection(collection.id, { toId, name });
        showNotice("Changes saved");
        router.back();
      }}
    />
  );
}
