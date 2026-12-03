// Opening a letter someone sent you, from Letters › Received or a received collection.
// Locked letters show one popup: date letters stay sealed until their day, while feeling letters
// can be opened now (the envelope then opens by itself) or saved for when Stampy brings them.
import { router } from "expo-router";
import { useState } from "react";

import { ActionDialog } from "@/components/ActionDialog";
import { longDate } from "@/data/compose";
import { Letter, letterTitle } from "@/data/letters";

/** `fromCollection` makes Done / Not now on the letter screens return to the collection. */
export function useOpenReceived(fromCollection = false) {
  const [locked, setLocked] = useState<Letter | null>(null);
  const params = (id: string, extra?: { open: string }) => ({ id, ...(fromCollection ? { back: "1" } : {}), ...extra });

  const open = (letter: Letter) => {
    if (letter.status === "locked") setLocked(letter);
    else if (letter.status === "opened") router.push({ pathname: "/letter/[id]/listen", params: params(letter.id) });
    else router.push({ pathname: "/letter/[id]", params: params(letter.id) });
  };

  const close = () => setLocked(null);
  const onDate = !!locked?.opensOn;

  const lockedDialog = (
    <ActionDialog
      visible={!!locked}
      overline="STILL LOCKED"
      title={!locked ? "" : locked.opensOn ? `Opens ${longDate(locked.opensOn)}` : letterTitle(locked)}
      message={
        !locked
          ? ""
          : onDate
            ? `${locked.from} picked this day for it, so it stays sealed until then.`
            : "Stampy will bring it when your ring senses it, or you can open it now."
      }
      onDismiss={close}
      actions={
        onDate
          ? [{ label: "Got it", tone: "primary", onPress: close }]
          : [
              {
                label: "Open it now",
                tone: "primary",
                onPress: () => {
                  const id = locked!.id;
                  close();
                  router.push({ pathname: "/letter/[id]", params: params(id, { open: "1" }) });
                },
              },
              { label: "Save it for later", onPress: close },
            ]
      }
    />
  );

  return { open, lockedDialog };
}
