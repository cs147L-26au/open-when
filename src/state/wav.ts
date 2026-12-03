// Joins WAV recordings into one file so "Add to recording" plays back with no gap.
// Speech recognition saves each take as uncompressed PCM WAV, so joining is just
// putting the audio data back to back under one new header.
import { File, Paths } from "expo-file-system";

type Wav = {
  fmt: Uint8Array; // body of the "fmt " chunk, copied as-is
  audioFormat: number;
  channels: number;
  sampleRate: number;
  bitsPerSample: number;
  data: Uint8Array;
};

const ascii = (b: Uint8Array, at: number) => String.fromCharCode(b[at], b[at + 1], b[at + 2], b[at + 3]);

function parseWav(bytes: Uint8Array): Wav | null {
  if (bytes.length < 44 || ascii(bytes, 0) !== "RIFF" || ascii(bytes, 8) !== "WAVE") return null;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let fmt: Uint8Array | null = null;
  let data: Uint8Array | null = null;
  let at = 12;
  while (at + 8 <= bytes.length) {
    const id = ascii(bytes, at);
    let size = view.getUint32(at + 4, true);
    const bodyStart = at + 8;
    // Some writers leave the data size unset; treat it as "the rest of the file".
    if (id === "data" && (size === 0 || size === 0xffffffff || bodyStart + size > bytes.length)) size = bytes.length - bodyStart;
    const body = bytes.subarray(bodyStart, bodyStart + size);
    if (id === "fmt ") fmt = body;
    if (id === "data") data = body;
    at = bodyStart + size + (size % 2);
  }
  if (!fmt || !data || fmt.length < 16) return null;
  const f = new DataView(fmt.buffer, fmt.byteOffset, fmt.byteLength);
  return {
    fmt,
    audioFormat: f.getUint16(0, true),
    channels: f.getUint16(2, true),
    sampleRate: f.getUint32(4, true),
    bitsPerSample: f.getUint16(14, true),
    data,
  };
}

const bytesPerSecond = (w: Wav) => w.sampleRate * w.channels * (w.bitsPerSample / 8);

/** Length of a WAV file in seconds, or null if it can’t be read. */
export async function wavSeconds(uri: string): Promise<number | null> {
  try {
    const w = parseWav(await new File(uri).bytes());
    return w ? w.data.length / bytesPerSecond(w) : null;
  } catch {
    return null;
  }
}

/**
 * Joins WAV files (same sample rate, channels, and bit depth) into a new file in the cache.
 * Returns null if any file isn’t a WAV or the formats differ; the caller then keeps them separate.
 */
export async function joinWavFiles(uris: string[]): Promise<{ uri: string; seconds: number } | null> {
  try {
    const wavs = await Promise.all(uris.map(async (u) => parseWav(await new File(u).bytes())));
    if (wavs.some((w) => !w)) return null;
    const list = wavs as Wav[];
    const first = list[0];
    const same = list.every(
      (w) => w.audioFormat === first.audioFormat && w.channels === first.channels && w.sampleRate === first.sampleRate && w.bitsPerSample === first.bitsPerSample,
    );
    if (!same) return null;

    const dataLength = list.reduce((n, w) => n + w.data.length, 0);
    const fmtLength = first.fmt.length;
    const headerLength = 12 + 8 + fmtLength + 8;
    const out = new Uint8Array(headerLength + dataLength);
    const view = new DataView(out.buffer);
    const writeAscii = (at: number, s: string) => [...s].forEach((c, i) => (out[at + i] = c.charCodeAt(0)));

    writeAscii(0, "RIFF");
    view.setUint32(4, out.length - 8, true);
    writeAscii(8, "WAVE");
    writeAscii(12, "fmt ");
    view.setUint32(16, fmtLength, true);
    out.set(first.fmt, 20);
    writeAscii(20 + fmtLength, "data");
    view.setUint32(24 + fmtLength, dataLength, true);
    let at = headerLength;
    for (const w of list) {
      out.set(w.data, at);
      at += w.data.length;
    }

    const file = new File(Paths.cache, `voice-letter-${Date.now()}.wav`);
    file.create();
    await file.write(out);
    return { uri: file.uri, seconds: dataLength / bytesPerSecond(first) };
  } catch {
    return null;
  }
}
