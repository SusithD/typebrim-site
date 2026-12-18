export async function movie({ assets, width, height }) {
  const { frames, camera, moves, clicks, cover, screen } = assets;
  const canvas = document.querySelector("canvas");
  const ctx = canvas.getContext("2d", { alpha: false });
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  const ease = (t) => t * t * t * (10 + t * (-15 + t * 6));
  function interpolate(keys, t) {
    const i = Math.max(
      0,
      keys.findLastIndex(([start]) => start <= t),
    );
    const from = keys[i],
      to = keys[i + 1];
    if (!to) return from.slice(1);
    const k = ease(Math.max(0, (t - from[0]) / (to[0] - from[0])));
    return from.slice(1).map((value, j) => value + (to[j + 1] - value) * k);
  }
  let previous, shot;
  async function captureImage(frame) {
    if (previous === frame) return shot;
    const image = new Image();
    image.src = "data:image/png;base64," + frame.source;
    await image.decode();
    previous = frame;
    shot = image;
    return shot;
  }
  function crop(image, [cx, cy, w]) {
    w = Math.min(w, screen.w, (screen.h * width) / height);
    const h = (w * height) / width;
    const left = Math.max(0, Math.min(screen.w - w, cx - w / 2));
    const top = Math.max(0, Math.min(screen.h - h, cy - h / 2));
    const d = image.width / screen.w;
    ctx.drawImage(image, left * d, top * d, w * d, h * d, 0, 0, width, height);
    return (x, y) => [((x - left) * width) / w, ((y - top) * width) / w];
  }
  function arrow(x, y, t) {
    const click = clicks.findLast((value) => value <= t + 0.12);
    const distance = Math.abs(t - (click ?? -1));
    const press = Math.max(0, 1 - distance / 0.12);
    ctx.save();
    ctx.translate(x, y);
    if (click !== undefined && t >= click && t < click + 0.39) {
      const k = (t - click) / 0.39;
      ctx.beginPath();
      ctx.arc(0, 0, 9 + 32 * (1 - (1 - k) ** 2), 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(255,144,94," + (1 - k) * 0.85 + ")";
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    const size = 1 - 0.16 * press;
    ctx.scale(size, size);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(4, 39);
    ctx.lineTo(13, 30);
    ctx.lineTo(22, 47);
    ctx.lineTo(30, 42);
    ctx.lineTo(20, 26);
    ctx.lineTo(34, 24);
    ctx.closePath();
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#0c0d10";
    ctx.lineWidth = 3;
    ctx.shadowColor = "#0009";
    ctx.shadowBlur = 7;
    ctx.shadowOffsetY = 3;
    ctx.stroke();
    ctx.shadowColor = "transparent";
    ctx.fillStyle = "#fff";
    ctx.fill();
    ctx.restore();
  }
  crop(await captureImage(frames[0]), cover);
  const poster = canvas.toDataURL("image/webp", 0.98);
  async function paint(t) {
    const frame = frames.findLast((f) => f.t <= t) ?? frames[0];
    const point = crop(await captureImage(frame), interpolate(camera, t));
    const [cx, cy] = point(...interpolate(moves, t));
    arrow(cx, cy, t);
  }
  window.paint = paint;
  window.proof = async () => {
    const out = document.createElement("canvas");
    out.width = 1200;
    out.height = 1688;
    const ctx = out.getContext("2d");
    const img = new Image();
    img.src = poster;
    await img.decode();
    ctx.drawImage(img, 0, 0, 600, 338);
    for (const [i, t] of [
      0, 3, 5, 7.6, 9.6, 12.4, 14.8, 17.2, 20.8,
    ].entries()) {
      await paint(t);
      ctx.drawImage(
        canvas,
        ((i + 1) % 2) * 600,
        Math.floor((i + 1) / 2) * 337.5,
        600,
        337.5,
      );
    }
    return out.toDataURL("image/jpeg", 0.91);
  };
  return poster;
}
