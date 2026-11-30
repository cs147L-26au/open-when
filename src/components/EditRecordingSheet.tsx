import { router } from "expo-router";

import { ActionSheet } from "@/components/ActionSheet";
import { formatTime } from "@/components/Waveform";

// "Edit recording" choices (Figma "Voice – review · edit recording"), used on
// Review message and Edit message. Add keeps what's there; Redo starts over.
export function EditRecordingSheet({ visible, seconds, onClose }: { visible: boolean; seconds: number; onClose: () => void }) {
  const go = (mode: "add" | "redo") => {
    onClose();
    router.push({ pathname: "/compose/voice", params: { mode } });
  };
  return (
    <ActionSheet
      visible={visible}
      caption={`Your recording · ${formatTime(seconds)}`}
      onDismiss={onClose}
      actions={[
        { label: "Add to recording", onPress: () => go("add") },
        { label: "Redo recording", onPress: () => go("redo") },
        { label: "Cancel", onPress: onClose },
      ]}
    />
  );
}
