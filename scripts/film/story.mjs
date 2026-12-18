export async function movie({ assets, width: W, height: H }) {
  const c = document.querySelector("canvas"),
    x = c.getContext("2d", { alpha: false });
  const img = {};
  await Promise.all(
    Object.entries(assets).map(async ([name, data]) => {
      if (name.startsWith("geist")) {
        const font = new FontFace(name, `url(${data})`, { weight: "100 900" });
        document.fonts.add(await font.load());
        return;
      }
      const im = new Image();
      im.src = data;
      await im.decode();
      img[name] = im;
    }),
  );
  const white = "#f5f7fc",
    ink = "#101931",
    blue = "#3155e7",
    coral = "#ff927c",
    mint = "#86f8d4",
    soft = "#cfdaff";
  const ease = (z) =>
    z <= 0 ? 0 : z >= 1 ? 1 : z * z * z * (10 + z * (-15 + 6 * z));
  const mix = (a, b, k) => a + (b - a) * k;
  function layer(fn, opacity = 1, tx = 0, ty = 0) {
    if (opacity <= 0) return;
    x.save();
    x.globalAlpha *= opacity;
    x.translate(tx, ty);
    fn();
    x.restore();
  }
  function rect(a, b, w, h, r, fill, stroke, l = 2) {
    x.beginPath();
    x.roundRect(a, b, w, h, r);
    if (fill) {
      x.fillStyle = fill;
      x.fill();
    }
    if (stroke) {
      x.strokeStyle = stroke;
      x.lineWidth = l;
      x.stroke();
    }
  }
  function line(a, b, d, e, col, l = 2) {
    x.strokeStyle = col;
    x.lineWidth = l;
    x.beginPath();
    x.moveTo(a, b);
    x.lineTo(d, e);
    x.stroke();
  }
  function font(size, weight = 540, mono = false) {
    x.font = `${weight} ${size}px ${mono ? "geist-mono" : "geist"}`;
    x.letterSpacing = (mono ? 0 : -size * 0.04) + "px";
  }
  function text(
    value,
    a,
    b,
    size,
    color = white,
    weight = 540,
    mono = false,
    align = "left",
  ) {
    font(size, weight, mono);
    x.fillStyle = color;
    x.textAlign = align;
    x.fillText(value, a, b);
  }
  const g = x.createLinearGradient(130, 0, 1240, 970);
  g.addColorStop(0, "#3659e7");
  g.addColorStop(1, "#1834ad");
  rect(0, 0, W, H, 0, g);
  for (let i = 0; i <= W; i += 30)
    for (let j = 0; j <= H; j += 30) rect(i, j, 2.2, 2.2, 1, "#ffffff32");
  const background = await createImageBitmap(c);
  function pointer(a, b, p = 2) {
    layer(
      () => {
        if (p >= 0 && p <= 1)
          layer(
            () =>
              rect(
                -p * 65,
                -p * 65,
                130 * p,
                130 * p,
                p * 65,
                null,
                "#ff683e",
                6,
              ),
            1 - p,
          );
        const k =
          p < 0 || p > 1
            ? 1
            : 1 - 0.18 * Math.sin(Math.PI * Math.min(1, p * 1.6));
        x.scale(k, k);
        x.beginPath();
        x.moveTo(0, 0);
        x.lineTo(17, 64);
        x.lineTo(29, 47);
        x.lineTo(49, 75);
        x.lineTo(62, 65);
        x.lineTo(42, 39);
        x.lineTo(65, 36);
        x.closePath();
        x.lineJoin = "round";
        x.strokeStyle = white;
        x.lineWidth = 8;
        x.stroke();
        x.fillStyle = ink;
        x.fill();
      },
      1,
      a,
      b,
    );
  }
  function dimension(a, b, w, label, col) {
    line(a, b, a + w, b, col, 2.5);
    for (const left of [a, a + w]) {
      line(left, b - 11, left, b + 11, col, 3);
      rect(left - 5, b - 5, 10, 10, 1, blue, col);
    }
    text(label, a + w / 2, b - 20, 24, col, 540, true, "center");
  }
  function corner(a, b, w, h, col) {
    rect(a, b, w, h, 0, null, col);
    for (const l of [a, a + w])
      for (const t of [b, b + h]) rect(l - 6, t - 6, 12, 12, 0, blue, col);
  }
  function poster() {
    x.drawImage(background, 0, 0);
    layer(
      () => {
        rect(155, 335, 848, 222, 36, "#0f1d6b55");
        rect(155, 317, 848, 222, 36, white);
        const v = "Continue to checkout";
        font(112, 680);
        const end = 219 + x.measureText(v).width;
        text(v, 219, 468, 112, coral, 680);
        layer(() => {
          x.beginPath();
          x.rect(155, 300, 848, 260);
          x.clip();
          text(v, 219, 468, 112, ink, 680);
        });
        corner(142, 304, 861, 248, white);
        line(1003, 217, 1003, 631, coral, 5);
        dimension(
          1003,
          217,
          end - 1003,
          "+" + Math.round(end - 1003) + " px",
          coral,
        );
        x.setLineDash([8, 9]);
        line(end, 217, end, 548, coral, 2);
        x.setLineDash([]);
        rect(1003, 317, end - 1003, 222, 0, "#ff927c16", coral);
      },
      1,
      7,
      24,
    );
    layer(
      () => {
        x.scale(1.95, 1.95);
        pointer(0, 0);
      },
      1,
      852,
      514,
    );
  }
  poster();
  const cover = c.toDataURL("image/webp", 0.97);
  const sample =
    "Review and confirm your updated subscription preferences before continuing";
  const pieces = sample.split(" ");
  const beats = [
    [0, "01", "Pick a button.", "Use the page you’re testing."],
    [2.65, "02", "Try a longer label.", "Run the same check with more text."],
    [4.9, "03", "Find the cutoff.", "The last words are hidden."],
    [7.45, "04", "Preview a fix.", "Let the label wrap onto new lines."],
    [10.4, "05", "Check the result.", "The label fits with room to wrap."],
    [13.05, "06", "Retest your CSS.", "Apply the change in your project."],
    [16.12, "07", "Keep the check.", "Copy the draft into a Playwright test."],
  ];
  const shots = [
    [0, "welcome", 126],
    [2.65, "selection", 319],
    [4.9, "suite", 523],
    [7.45, "recipe", 0],
    [10.4, "css-preview", 167],
    [13.05, "applied", 0],
    [14.6, "retest", 180],
    [16.12, "result", 702],
    [17.4, "compact", 866],
  ];
  const A = 936,
    B = 103,
    R = 1.65,
    T = 412;
  function panel(name, top) {
    rect(A, B, R * 360, T * R, 24, "white");
    x.clip();
    if (name === "applied") {
      x.translate(A, B);
      x.scale(R, R);
      rect(16, 26, 328, 226, 11, ink);
      text("checkout.css", 36, 66, 17, white, 590, true);
      line(16, 86, 343, 86, "#374562", 1);
      text(".checkout {", 34, 122, 16, white, 530, true);
      text("  white-space: normal;", 34, 154, 16, mint, 530, true);
      text("  overflow-wrap: anywhere;", 34, 186, 16, mint, 530, true);
      text("}", 34, 218, 16, white, 530, true);
      x.drawImage(img.retest, 0, 469, 360, 82, 0, 279, 360, 82);
      return;
    }
    if (name === "compact") {
      x.translate(A, B);
      x.scale(R, R);
      x.drawImage(img.result, 0, 866, 360, 180, 0, 0, 360, 180);
      rect(16, 182, 328, 36, 8, "#edf0ef");
      rect(179, 185, 161, 30, 7, "white");
      text("Standalone", 98, 205, 13, "#5e646b", 580, false, "center");
      text("Compact", 259, 205, 13, ink, 580, false, "center");
      x.drawImage(img.result, 0, 1098, 360, 194, 0, 227, 360, 194);
      return;
    }
    if (name === "recipe") {
      x.translate(A, B);
      x.scale(R, R);
      text("CSS experiment", 20, 43, 19, ink, 650);
      text("CSS recipe", 20, 95, 14, ink, 620);
      rect(19, 110, 322, 50, 8, null, "#aab0bc", 1);
      text("Wrap text", 34, 141, 16, ink, 530);
      line(305, 133, 311, 139, ink);
      line(311, 139, 317, 133, ink);
      text(
        "Let long words and labels break across lines.",
        20,
        187,
        14,
        "#535969",
      );
      rect(19, 207, 322, 92, 9, "#f5f7fc");
      text("white-space: normal;", 34, 245, 15, ink, 480, true);
      text("overflow-wrap: anywhere;", 34, 272, 15, ink, 480, true);
      rect(19, 324, 322, 52, 9, white, "#81868b", 1);
      text("Preview fix", 180, 357, 17, ink, 630, false, "center");
      return;
    }
    x.drawImage(img[name], 0, top, 360, T, A, B, 360 * R, T * R);
  }
  const motion = [
    [0, 783, 753],
    [1, 1243, 587],
    [1.24, 1243, 587],
    [2.18, 502, 526],
    [2.65, 502, 526],
    [4.17, 1270, 545],
    [5, 1270, 545],
    [5.99, 563, 518],
    [6.4, 563, 518],
    [7.21, 1225, 664],
    [7.66, 1225, 664],
    [9.66, 1235, 681],
    [10.5, 1235, 681],
    [11.64, 1390, 704],
    [13, 1390, 704],
    [14.31, 1393, 646],
    [14.7, 1393, 646],
    [15.72, 1235, 729],
    [16, 1235, 729],
    [17, 1378, 531],
    [17.39, 1378, 531],
    [17.97, 1252, 594],
    [18.65, 1252, 594],
  ];
  const clicks = [1.1, 2.38, 4.61, 7.29, 10.14, 14.45, 15.92, 17.32, 18.28];
  const lines = [];
  font(35, 650);
  let current = "",
    left = 0;
  for (const word of pieces) {
    const next = current ? current + " " + word : word;
    if (x.measureText(next).width > 358) {
      lines.push([current, left]);
      left = x.measureText(sample.slice(0, sample.indexOf(word))).width;
      current = word;
    } else current = next;
  }
  lines.push([current, left]);
  function paint(t) {
    const k = (a, d = 0.55) => ease((t - a) / d);
    x.drawImage(background, 0, 0);
    const finish = k(18.56, 0.91);
    layer(
      () => {
        rect(76, 76, 241, 69, 15, white);
        x.drawImage(img.brand, 94, 88, 205, 44);
        for (const [i, [start, num, title, sub]] of beats.entries()) {
          const enter = i ? k(start - 0.18, 0.48) : 1,
            out = beats[i + 1] ? k(beats[i + 1][0] - 0.42, 0.37) : 0;
          layer(
            () => {
              text(num + "   /   07", 78, 223, 24, soft, 550, true);
              text(title, 73, 314, 78, white, 690);
              text(sub, 77, 367, 34, white, 460);
            },
            enter * (1 - out),
            0,
            (1 - enter) * 18 - out * 21,
          );
        }
        const expanded = k(4.53, 0.6),
          wrap = k(10.22, 0.77);
        const w = 422,
          h = 108 + wrap * (lines.length - 1) * 43,
          a = 238,
          b = 520 - (h - 108) * 0.41;
        const selected = k(1.67, 0.48);
        const good = k(10.85, 0.46);
        const col = good > 0.5 ? mint : expanded ? coral : white;
        layer(() => {
          corner(a - 10, b - 10, w + 20, h + 20, col);
          layer(() => dimension(a, b - 48, w, "172 px", col), 1 - wrap);
        }, selected);
        rect(a, b + 9, w, h, 16, "#14225a65");
        rect(a, b, w, h, 16, white);
        layer(() => {
          x.beginPath();
          x.rect(a, b, w, h);
          x.clip();
          if (expanded < 1)
            layer(
              () =>
                text(
                  "Continue",
                  a + w / 2,
                  b + 66,
                  36,
                  ink,
                  650,
                  false,
                  "center",
                ),
              1 - expanded,
              -expanded * 45,
            );
          layer(() => {
            for (const [i, [value, offset]] of lines.entries()) {
              font(35, 650);
              const start = mix(
                37 + offset,
                (w - x.measureText(value).width) / 2,
                wrap,
              );
              text(
                value,
                a + start + (1 - expanded) * 130,
                b + 66 + i * 43 * wrap,
                35,
                ink,
                650,
              );
            }
          }, expanded);
        });
        layer(
          () => {
            const end = 660 + 232 * k(4.95, 0.5);
            x.setLineDash([7, 7]);
            rect(660, b + 29, end - 660, 51, 0, "#ff927c26", coral);
            x.setLineDash([]);
            rect(672, b + 100, 193, 54, 8, coral);
            text("+398 px", 768, b + 136, 29, ink, 590, true, "center");
          },
          k(4.95, 0.3) * (1 - k(10.12, 0.27)),
        );
        layer(
          () => {
            rect(271, 764, 356, 66, 33, mint);
            text("398 px → 0 px", 449, 807, 31, ink, 610, true, "center");
          },
          good,
          0,
          (1 - good) * 24,
        );
        for (const [i, [start, name, top]] of shots.entries()) {
          const enter = i ? k(start - 0.08, 0.42) : 1,
            out = shots[i + 1] ? k(shots[i + 1][0] - 0.08, 0.42) : 0;
          if (enter * (1 - out) === 0) continue;
          layer(
            () =>
              panel(name, top + (name === "retest" ? 122 * k(15.25, 0.42) : 0)),
            enter * (1 - out),
            0,
            (1 - enter) * 58 - out * 42,
          );
        }
        const index = motion.findLastIndex(([at]) => at <= t);
        const [at, a0, b0] = motion[index],
          [end, a1, b1] = motion[index + 1] ?? [25, a0, b0];
        const move = k(at, end - at),
          event = clicks.findLast((at) => t >= at) ?? -10;
        pointer(
          mix(a0, a1, move),
          mix(b0, b1, move) - Math.sin(Math.PI * move) * 62,
          (t - event) / 0.44,
        );
      },
      1 - finish,
      -finish * 192,
      0,
    );
    layer(
      () => {
        rect(90, 94, 1420, 708, 34, ink);
        text("checkout.spec.ts", 161, 184, 30, soft, 530, true);
        line(90, 224, 1510, 224, "#394362");
        const rows = [
          ["await expectLabelFits(page, {", white],
          ['  testId: "checkout",', mint],
          ['  text: "Review and confirm your updated " +', mint],
          ['        "subscription preferences before continuing",', mint],
          ["  width: 1280, height: 720,", white],
          ["  depth: 0, parents: []", white],
          ["});", white],
        ];
        for (const [i, [lineText, color]] of rows.entries()) {
          const progress = k(18.99 + i * 0.135, 0.35);
          layer(
            () => text(lineText, 161, 297 + i * 53, 37, color, 490, true),
            progress,
            0,
            (1 - progress) * 19,
          );
        }
        const pass = k(20.27, 0.44);
        layer(
          () => {
            rect(153, 694, 33, 33, 17, mint);
            line(162, 711, 168, 717, ink, 3);
            line(168, 717, 178, 705, ink, 3);
            text("1 passed", 210, 725, 38, mint, 620);
            text(
              "Full label visible",
              1439,
              723,
              31,
              white,
              500,
              false,
              "right",
            );
          },
          pass,
          0,
          (1 - pass) * 15,
        );
      },
      finish,
      320 * (1 - finish),
      0,
    );
  }
  window.paint = paint;
  window.proof = () => {
    const o = document.createElement("canvas");
    o.width = 1200;
    o.height = 1350;
    const ctx = o.getContext("2d");
    for (const [i, t] of [0, 3.5, 5.8, 8.9, 11.5, 15, 17.96, 21.3].entries()) {
      paint(t);
      ctx.drawImage(c, (i % 2) * 600, Math.floor(i / 2) * 337.5, 600, 337.5);
    }
    return o.toDataURL("image/jpeg", 0.89);
  };
  return cover;
}
