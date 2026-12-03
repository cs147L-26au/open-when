import { useState } from "react";
import { View } from "react-native";

import { Button } from "@/components/Button";
import { ComposeScaffold } from "@/components/ComposeScaffold";
import { Dropdown } from "@/components/Dropdown";
import { LockedField } from "@/components/LockedField";
import { StampyLine } from "@/components/StampyLine";
import { TextField } from "@/components/TextField";
import { getFriend } from "@/data/compose";
import { useFriends } from "@/state/FriendsContext";
import { spacing } from "@/theme/tokens";

type Props = {
  title: string;
  submitLabel: string;
  stampy: string;
  initialToId?: string;
  initialName?: string;
  /** Sent collections keep their friend: the letters are already theirs. */
  recipientLocked?: boolean;
  onSubmit: (toId: string, name: string) => void;
};

export const COLLECTION_NAME_LIMIT = 40;

// Shared by "New collection" and "Edit collection": who it’s for and what it’s called.
// The button stays disabled until both are filled in (Figma "Create collection · disabled").
export function CollectionForm({ title, submitLabel, stampy, initialToId, initialName = "", recipientLocked, onSubmit }: Props) {
  const { friends } = useFriends();
  const [toId, setToId] = useState(initialToId ?? "");
  const [name, setName] = useState(initialName);
  // Your friends, plus whoever the collection was already addressed to.
  const options = [...friends.map((f) => f.id), ...(toId && !friends.some((f) => f.id === toId) ? [toId] : [])];
  const ready = !!toId && !!name.trim();

  return (
    <ComposeScaffold
      title={title}
      bottom={<StampyLine text={stampy} />}
      footer={<Button label={submitLabel} disabled={!ready} onPress={() => ready && onSubmit(toId, name.trim())} />}
    >
      <View style={{ gap: spacing.md }}>
        {recipientLocked ? (
          <LockedField label="To" value={getFriend(toId)?.name ?? toId} />
        ) : (
        <Dropdown
          label="To"
          value={toId}
          options={options}
          getLabel={(id) => getFriend(id)?.name ?? id}
          placeholder="Choose a friend"
          containerStyle={{}}
          inline
          onChange={setToId}
        />
        )}
        <TextField
          label="Collection name"
          value={name}
          onChangeText={setName}
          placeholder="Name your collection"
          maxLength={COLLECTION_NAME_LIMIT}
          autoCapitalize="sentences"
          autoCorrect
          returnKeyType="done"
          onSubmitEditing={() => ready && onSubmit(toId, name.trim())}
        />
      </View>
    </ComposeScaffold>
  );
}
