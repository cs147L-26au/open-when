// Photo and voice files for letters. On the sender's phone they're local files; before a letter is
// saved they're uploaded to the private "media" bucket at <sender>/<recipient>/<file>, and the
// saved letter keeps only that `path`. Whoever loads the letter (sender or recipient) gets a
// short-lived signed `uri` for each path. Storage rules only let those two people read the file.
import { File } from "expo-file-system";

import type { PhotoChoice, VoiceNote } from "@/data/compose";
import { db } from "@/lib/supabase";

const BUCKET = "media";
const SIGNED_URL_SECONDS = 60 * 60 * 24;

type WithMedia = { voice?: VoiceNote; photo?: PhotoChoice };

const isLocal = (uri?: string) => !!uri && !/^https?:/.test(uri);

function contentType(name: string): string {
  const ext = name.split(".").pop()?.toLowerCase();
  if (ext === "m4a" || ext === "mp4") return "audio/mp4";
  if (ext === "wav") return "audio/wav";
  if (ext === "caf") return "audio/x-caf";
  if (ext === "png") return "image/png";
  if (ext === "heic") return "image/heic";
  return "image/jpeg";
}

async function upload(uri: string, sender: string, recipient: string, itemId: string): Promise<string> {
  const name = `${itemId}-${uri.split("/").pop()?.split("?")[0] ?? "file"}`;
  const path = `${sender}/${recipient}/${name}`;
  const bytes = await new File(uri).bytes();
  const { error } = await db().storage.from(BUCKET).upload(path, bytes, { contentType: contentType(name), upsert: true });
  if (error) throw error;
  return path;
}

/** A copy ready to save: local files uploaded, and only storage paths kept (no signed URLs). */
export async function toStoredMedia<T extends WithMedia>(item: T, sender: string, recipient: string, itemId: string): Promise<T> {
  const out: T = { ...item };
  if (item.photo) {
    const p = item.photo;
    const path = p.path ?? (isLocal(p.uri) ? await upload(p.uri, sender, recipient, itemId) : undefined);
    // The signed URL expires, so a stored photo keeps only its path.
    out.photo = path ? { ...p, uri: "", path } : p;
  }
  if (item.voice) {
    const segments = await Promise.all(
      item.voice.segments.map(async (s) => {
        if (s.path) return { seconds: s.seconds, path: s.path };
        if (isLocal(s.uri)) return { seconds: s.seconds, path: await upload(s.uri!, sender, recipient, itemId) };
        return { seconds: s.seconds, uri: s.uri };
      }),
    );
    out.voice = { ...item.voice, segments };
  }
  return out;
}

/** Fills in a signed `uri` for every stored file in these items (one request for all of them). */
export async function withSignedMedia<T extends WithMedia>(items: T[]): Promise<T[]> {
  const paths = new Set<string>();
  for (const i of items) {
    if (i.photo?.path) paths.add(i.photo.path);
    i.voice?.segments.forEach((s) => s.path && paths.add(s.path));
  }
  if (paths.size === 0) return items;
  const { data, error } = await db().storage.from(BUCKET).createSignedUrls([...paths], SIGNED_URL_SECONDS);
  if (error || !data) {
    console.warn("[media] signing failed:", error?.message);
    return items;
  }
  const urls = new Map(data.filter((d) => d.signedUrl).map((d) => [d.path, d.signedUrl]));
  return items.map((i) => ({
    ...i,
    photo: i.photo?.path ? { ...i.photo, uri: urls.get(i.photo.path) ?? i.photo.uri ?? "" } : i.photo,
    voice: i.voice
      ? { ...i.voice, segments: i.voice.segments.map((s) => (s.path ? { ...s, uri: urls.get(s.path) ?? s.uri } : s)) }
      : i.voice,
  }));
}
