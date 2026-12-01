// Complex task: Edit collection (Figma "Edit collection"). Rename it or pick a different friend.
import { router, useLocalSearchParams } from "expo-router";

import { CollectionForm } from "@/components/CollectionForm";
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
      stampy="Fix the name or pick a different friend — your messages stay put."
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
