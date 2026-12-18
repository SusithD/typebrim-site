import { Buffer } from "node:buffer";
const b = (hex) => Buffer.from(hex, "hex");
function uint(value, width = 1) {
  while (value >= 2 ** (8 * width)) width++;
  const buffer = Buffer.alloc(width);
  buffer.writeUIntBE(value, 0, width);
  return buffer;
}
function node(tag, ...parts) {
  const payload = Buffer.concat(
    parts.map((p) =>
      typeof p === "number"
        ? uint(p)
        : typeof p === "string"
          ? Buffer.from(p)
          : p,
    ),
  );
  let n = 1;
  while (payload.length >= 2 ** (7 * n) - 1) n++;
  return Buffer.concat([
    b(tag),
    uint(payload.length + 2 ** (7 * n), n),
    payload,
  ]);
}
export function mux(chunks, width, height, fps) {
  const header = node(
    "1a45dfa3",
    node("4286", 1),
    node("42f7", 1),
    node("42f2", 4),
    node("42f3", 8),
    node("4282", "webm"),
    node("4287", 4),
    node("4285", 2),
  );
  const duration = Buffer.alloc(8);
  duration.writeDoubleBE((chunks.length * 1000) / fps);
  const info = node(
    "1549a966",
    node("2ad7b1", 1000000),
    node("4d80", "Typebrim"),
    node("5741", "Typebrim"),
    node("4489", duration),
  );
  const track = node(
    "1654ae6b",
    node(
      "ae",
      node("d7", 1),
      node("73c5", 1),
      node("83", 1),
      node("86", "V_VP9"),
      node("23e383", Math.round(1e9 / fps)),
      node("e0", node("b0", width), node("ba", height)),
    ),
  );
  const groups = [];
  for (const { key, ms, data } of chunks) {
    if (key) groups.push({ ms, blocks: [] });
    const group = groups.at(-1);
    group.blocks.push(
      node(
        "a3",
        b("81"),
        uint(ms - group.ms, 2),
        key ? b("80") : b("00"),
        Buffer.from(data, "base64"),
      ),
    );
  }
  let offset = info.length + track.length;
  const cues = [];
  const clusters = groups.map(({ ms, blocks }) => {
    const cluster = node("1f43b675", node("e7", ms), ...blocks);
    cues.push(
      node("bb", node("b3", ms), node("b7", node("f7", 1), node("f1", offset))),
    );
    offset += cluster.length;
    return cluster;
  });
  return Buffer.concat([
    header,
    node("18538067", info, track, ...clusters, node("1c53bb6b", ...cues)),
  ]);
}
