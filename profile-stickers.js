const sheets = {
  a: { width: 675, height: 1200, url: "./assets/profile-sticker-sheet-a.jpg" },
  b: { width: 736, height: 1308, url: "./assets/profile-sticker-sheet-b.jpg" },
  flowers: { width: 736, height: 1308, url: "./assets/cosmos-border.jpg" },
};

const stickers = {
  apple: ["Apel merah", "a", [286, 42, 192, 188], "ellipse(49% 49% at 50% 50%)"],
  button: ["Kancing hijau", "a", [518, 48, 148, 153], "ellipse(49% 48% at 50% 50%)"],
  red: ["Kancing merah", "a", [45, 299, 150, 148], "ellipse(48% 48% at 50% 50%)"],
  bloom: ["Bunga kain", "a", [237, 250, 212, 209], "polygon(16% 13%,28% 2%,38% 5%,49% 16%,62% 2%,75% 0%,85% 7%,91% 18%,90% 32%,85% 40%,97% 45%,100% 56%,96% 69%,85% 77%,71% 77%,69% 88%,62% 97%,51% 100%,39% 96%,30% 88%,29% 79%,17% 82%,6% 75%,1% 64%,4% 51%,12% 43%,19% 40%,10% 32%,8% 22%)"],
  biscuit: ["Biskuit", "a", [477, 225, 165, 229], "inset(2% 2% 2% 2% round 13%)"],
  berries: ["Keranjang stroberi", "a", [5, 449, 239, 258], "polygon(2% 52%,5% 39%,11% 32%,8% 20%,16% 15%,19% 7%,23% 10%,26% 12%,39% 7%,46% 11%,57% 7%,61% 1%,68% 2%,74% 9%,78% 17%,88% 20%,92% 27%,99% 29%,95% 39%,91% 40%,94% 56%,89% 71%,85% 97%,12% 100%,8% 82%)"],
  orange: ["Irisan jeruk", "a", [5, 730, 253, 258], "ellipse(49% 49% at 50% 50%)"],
  toast: ["Roti selai", "a", [453, 829, 174, 170], "polygon(3% 78%,7% 59%,15% 38%,15% 22%,22% 12%,36% 4%,53% 4%,71% 9%,86% 17%,95% 29%,98% 39%,96% 52%,87% 62%,84% 78%,78% 96%,71% 98%,45% 90%,22% 84%)"],
  berry: ["Gantungan stroberi", "b", [8, 289, 138, 196], "polygon(2% 29%,9% 19%,19% 14%,28% 13%,32% 6%,43% 3%,50% 6%,57% 13%,70% 14%,83% 19%,94% 27%,98% 40%,93% 55%,87% 69%,75% 83%,63% 94%,52% 99%,36% 96%,24% 89%,14% 76%,7% 61%,3% 46%)"],
  slice: ["Irisan stroberi", "b", [253, 232, 205, 205], "ellipse(48% 49% at 50% 50%)"],
  kiwi: ["Irisan kiwi", "b", [14, 490, 165, 146], "ellipse(48% 48% at 50% 50%)"],
  clover: ["Semanggi", "b", [212, 600, 173, 170], "polygon(0% 70%,14% 67%,25% 61%,19% 47%,16% 35%,22% 27%,31% 28%,29% 16%,33% 8%,43% 5%,52% 12%,56% 20%,59% 7%,65% 0%,74% 1%,80% 7%,82% 17%,94% 14%,99% 23%,98% 33%,91% 41%,84% 48%,94% 53%,99% 60%,99% 69%,93% 75%,82% 75%,84% 87%,79% 97%,70% 99%,60% 94%,56% 86%,50% 95%,42% 94%,32% 86%,28% 76%,22% 71%,11% 73%,0% 73%)"],
  raspberry: ["Raspberry", "b", [350, 695, 164, 174], "ellipse(49% 49% at 50% 50%)"],
  lemon: ["Irisan lemon", "b", [516, 883, 201, 205], "ellipse(48% 49% at 50% 50%)"],
  yellow: ["Kancing bunga", "b", [10, 1118, 183, 185], "polygon(5% 41%,14% 32%,20% 30%,25% 14%,32% 5%,44% 2%,56% 6%,65% 13%,76% 13%,86% 22%,92% 29%,98% 41%,95% 52%,89% 61%,92% 78%,88% 85%,78% 88%,65% 91%,55% 97%,43% 99%,29% 95%,20% 89%,15% 77%,7% 70%,2% 60%)"],
  washi: ["Stiker apel bulat", "b", [513, 1107, 185, 184], "ellipse(47% 48% at 50% 50%)"],
  cosmosPink: ["Bunga kosmos pink", "flowers", [561, 119, 70, 82], "polygon(47% 2%,58% 12%,71% 7%,81% 18%,81% 33%,99% 38%,99% 48%,86% 62%,81% 66%,86% 83%,74% 92%,55% 85%,45% 99%,34% 93%,28% 81%,14% 86%,5% 78%,10% 60%,0% 48%,7% 34%,21% 31%,20% 15%,31% 7%,41% 16%)"],
};

const sheetImages = new Map();
const stickerSilhouettes = new Map();

function renderStickerSilhouette(icon) {
  if (stickerSilhouettes.has(icon)) return stickerSilhouettes.get(icon);
  const [, sheetId, [x, y, width, height]] = stickers[icon];
  const sheet = sheets[sheetId];
  if (!sheetImages.has(sheetId)) {
    const image = new Image();
    image.src = sheet.url;
    sheetImages.set(sheetId, image.decode().then(() => image));
  }
  const render = sheetImages.get(sheetId).then((image) => {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    context.drawImage(image, x, y, width, height, 0, 0, width, height);
    const pixels = context.getImageData(0, 0, width, height);
    const { data } = pixels;
    const total = width * height;
    const outside = new Uint8Array(total);
    const queue = new Int32Array(total);
    let count = 0;
    function add(index) {
      if (outside[index]) return;
      const at = index * 4;
      const low = Math.min(data[at], data[at + 1], data[at + 2]);
      const high = Math.max(data[at], data[at + 1], data[at + 2]);
      if (low < 224 || high - low > 30) return;
      outside[index] = 1;
      queue[count++] = index;
    }
    for (let column = 0; column < width; column++) {
      add(column);
      add(total - width + column);
    }
    for (let row = 0; row < height; row++) {
      add(row * width);
      add(row * width + width - 1);
    }
    for (let visited = 0; visited < count; visited++) {
      const index = queue[visited];
      const column = index % width;
      if (column > 0) add(index - 1);
      if (column < width - 1) add(index + 1);
      if (index >= width) add(index - width);
      if (index < total - width) add(index + width);
    }
    for (let index = 0; index < total; index++) {
      const at = index * 4;
      if (outside[index]) {
        data[at + 3] = 0;
        continue;
      }
      const column = index % width;
      const touchesOutside = outside[index - width] || outside[index + width]
        || (column > 0 && outside[index - 1]) || (column < width - 1 && outside[index + 1]);
      if (!touchesOutside) continue;
      const low = Math.min(data[at], data[at + 1], data[at + 2]);
      if (low < 155) continue;
      const alpha = Math.min(1, Math.max(0.1, (247 - low) / 92));
      for (let channel = 0; channel < 3; channel++) {
        data[at + channel] = Math.max(0, (data[at + channel] - 255 * (1 - alpha)) / alpha);
      }
      data[at + 3] = Math.round(alpha * 255);
    }
    context.putImageData(pixels, 0, 0);
    return canvas.toDataURL("image/png");
  });
  stickerSilhouettes.set(icon, render);
  return render;
}

function sprite(icon) {
  const [label, sheetId, [x, y, width, height], contour] = stickers[icon];
  const sheet = sheets[sheetId];
  const crop = document.createElement("span");
  crop.className = "reference-sticker-art";
  crop.setAttribute("aria-hidden", "true");
  crop.style.setProperty("--paper-shape", contour);
  crop.style.setProperty("--art-width", `${100 * width / Math.max(width, height)}%`);
  crop.style.setProperty("--art-height", `${100 * height / Math.max(width, height)}%`);
  crop.style.setProperty("--art-image", `url("${sheet.url}")`);
  crop.style.setProperty("--art-size", `${100 * sheet.width / width}% ${100 * sheet.height / height}%`);
  crop.style.setProperty("--art-position", `${100 * x / (sheet.width - width)}% ${100 * y / (sheet.height - height)}%`);
  function applySilhouette(target) {
    if (sheetId === "flowers") return;
    renderStickerSilhouette(icon).then((image) => {
      const url = `url("${image}")`;
      target.style.setProperty("--art-image", url);
      target.style.setProperty("--art-mask", url);
      target.style.setProperty("--art-position", "center");
      target.style.setProperty("--art-size", "100% 100%");
    }).catch(() => {});
  }
  applySilhouette(crop);
  return { label, crop, applySilhouette };
}

const tray = [
  ["berries", 20, 22, 45, -13], ["button", 48, 19, 28, 7], ["berry", 76, 20, 39, 10],
  ["orange", 34, 52, 35, -9], ["bloom", 66, 51, 44, 9],
  ["clover", 16, 77, 35, -17], ["toast", 45, 78, 42, -7], ["yellow", 78, 79, 36, 12],
];
const collage = [
  ["berries", 15, 37, 96, -12], ["bloom", 39, 27, 73, 12], ["biscuit", 61, 30, 70, -13],
  ["toast", 83, 39, 75, 16], ["orange", 25, 79, 68, 11], ["slice", 53, 75, 58, -9],
  ["kiwi", 73, 72, 61, 14], ["berry", 8, 82, 34, -14], ["red", 16, 11, 22, -17],
  ["button", 31, 14, 24, -13], ["yellow", 51, 14, 24, 20], ["clover", 71, 13, 30, 11],
  ["raspberry", 91, 11, 21, 21], ["lemon", 93, 70, 38, -14], ["button", 36, 82, 24, -8],
  ["berry", 43, 63, 26, 15], ["clover", 62, 82, 29, -10], ["yellow", 84, 84, 22, 7],
  ["red", 95, 90, 16, 14], ["washi", 9, 58, 25, 12], ["cosmosPink", 47, 44, 27, -13],
  ["raspberry", 68, 52, 22, -8], ["bloom", 11, 96, 17, 16], ["button", 55, 97, 15, -18],
];
const edgeStickers = [
  ["berries", 4, 20, 124, -18], ["bloom", 95, 22, 123, 16], ["berry", 8, 34, 83, 20],
  ["biscuit", 93, 38, 99, -14], ["orange", 3, 52, 119, 8], ["clover", 97, 54, 103, 31],
  ["kiwi", 8, 66, 87, -16], ["yellow", 91, 69, 88, 17], ["toast", 5, 80, 111, -18],
  ["lemon", 95, 82, 109, 19], ["raspberry", 13, 92, 74, 14], ["button", 88, 94, 65, -9],
];
const closingStickers = [
  ["picnic-biscuits", 13, 17, 186, -12], ["picnic-candy", 86, 18, 176, 18],
  ["picnic-camera", 89, 82, 184, 13], ["picnic-glasses", 11, 83, 172, -15],
  ["picnic-strawberry", 73, 89, 91, 12], ["clover", 27, 13, 62, -17],
  ["yellow", 63, 12, 55, 17], ["red", 33, 88, 50, -7],
  ["bloom", 24, 76, 83, 12], ["orange", 8, 48, 74, -17],
  ["biscuit", 92, 49, 66, 13], ["raspberry", 93, 35, 36, 13],
  ["berry", 8, 57, 48, -20], ["button", 94, 67, 42, -11],
  ["lemon", 80, 9, 42, -8], ["washi", 42, 15, 49, 14],
];
const picnicLabels = {
  biscuits: "Biskuit selai", candy: "Permen pink", camera: "Kamera pink",
  glasses: "Kacamata hati", strawberry: "Stroberi",
};

function peelableArt(icon) {
  if (!icon.startsWith("picnic-")) return sprite(icon);
  const name = icon.slice("picnic-".length);
  const crop = document.createElement("span");
  crop.className = `reference-sticker-art contact-sticker-art sprite-${name}`;
  crop.setAttribute("aria-hidden", "true");
  return { label: picnicLabels[name], crop, applySilhouette() {} };
}

function foldPolygons(crease, horizontal, vertical) {
  const polygon = (points) => `polygon(${points.map(([x, y]) => `${horizontal < 0 ? 100 - x : x}% ${vertical < 0 ? 100 - y : y}%`).join(", ")})`;
  if (crease < 100) {
    return [
      polygon([[0, 0], [crease, 0], [0, crease]]),
      polygon([[crease, 0], [100, 0], [100, 100], [0, 100], [0, crease]]),
    ];
  }
  const fold = crease - 100;
  return [
    polygon([[0, 0], [100, 0], [100, fold], [fold, 100], [0, 100]]),
    polygon([[100, fold], [100, 100], [fold, 100]]),
  ];
}

export function mountProfileStickers(reduceMotion) {
  const playfield = document.querySelector(".sticker-playfield");
  const wall = document.querySelector(".scrapbook-trim");
  const edges = document.querySelector(".profile-edge-stickers");
  for (const [icon, x, y, size, tilt] of collage) {
    const { crop } = sprite(icon);
    const tile = document.createElement("span");
    tile.className = "collage-sticker";
    tile.style.left = `${x}%`;
    tile.style.top = `${y}%`;
    tile.style.setProperty("--sticker-size", `${size}px`);
    tile.style.rotate = `${tilt}deg`;
    tile.append(crop);
    wall.append(tile);
  }
  for (const [icon, x, y, size, tilt] of edgeStickers) {
    const tile = document.createElement("span");
    tile.className = "edge-sticker";
    tile.style.left = `${x}%`;
    tile.style.top = `${y}%`;
    tile.style.setProperty("--edge-size", `${size}px`);
    tile.style.setProperty("--edge-tilt", `${tilt}deg`);
    tile.append(sprite(icon).crop);
    edges.append(tile);
  }

  mountPeelableStickers(playfield, tray, reduceMotion);
  mountPeelableStickers(document.querySelector(".contact-ornaments"), closingStickers, reduceMotion);

  const divider = document.querySelector(".flower-divider");
  for (let index = 0; index < 158; index++) {
    const tuft = document.createElement("span");
    tuft.className = "divider-tuft";
    tuft.style.left = `${index * 37 % 103 - 1}%`;
    const row = [11, 22, 69, 86][index % 4];
    tuft.style.top = `${row + index * 13 % 19}%`;
    tuft.style.setProperty("--tuft-width", `${22 + index * 23 % 57}px`);
    tuft.style.setProperty("--tuft-height", `${22 + index * 19 % 52}px`);
    tuft.style.setProperty("--tuft-tilt", `${index * 17 % 46 - 23}deg`);
    tuft.style.setProperty("--tuft-opacity", `${0.35 + index * 0.11 % 0.55}`);
    divider.append(tuft);
  }
  for (const [index, x] of [4, 12, 21, 31, 40, 52, 61, 70, 79, 88, 97].entries()) {
    const flower = document.createElement("span");
    flower.className = "divider-blossom";
    flower.style.left = `${x}%`;
    flower.style.top = `${28 + (index * 23) % 39}%`;
    flower.style.setProperty("--blossom-size", `${39 + (index * 23) % 55}px`);
    flower.style.rotate = `${(index * 43) % 120 - 60}deg`;
    flower.append(sprite("cosmosPink").crop);
    divider.append(flower);
  }
  document.querySelector(".badge-hook").append(sprite("cosmosPink").crop);
  document.querySelector(".badge-charm").append(sprite("berry").crop);
}

function mountPeelableStickers(playfield, layout, reduceMotion) {
  let stickerLayer = 3;
  const fitStickers = new ResizeObserver(() => {
    for (const fit of positions) fit();
  });
  const positions = [];
  for (const [icon, originX, originY, size, tilt] of layout) {
    const { label, crop, applySilhouette } = peelableArt(icon);
    const sticker = document.createElement("button");
    sticker.type = "button";
    sticker.className = "sticker";
    sticker.setAttribute("aria-label", `Stiker ${label.toLowerCase()}`);
    sticker.style.setProperty("--sticker-size", `${size}px`);
    sticker.style.setProperty("--sticker-tilt", `${tilt}deg`);
    const base = document.createElement("span");
    const flap = document.createElement("span");
    base.className = "sticker-base";
    flap.className = "sticker-flap";
    const backing = crop.cloneNode();
    backing.classList.add("sticker-backing");
    const flapFront = crop.cloneNode();
    applySilhouette(backing);
    applySilhouette(flapFront);
    base.append(crop);
    flap.append(backing, flapFront);
    sticker.append(base, flap);
    playfield.append(sticker);
    let x = originX / 100;
    let y = originY / 100;
    let grip = null;
    let foldFrame = 0;
    let lastFrame = 0;
    let fold = 0;
    let targetFold = 0;
    let targetPosition = null;
    let peelX = 1;
    let peelY = 1;

    function place(nextX, nextY, blend = 1) {
      const marginX = sticker.offsetWidth / playfield.clientWidth / 2;
      const marginY = sticker.offsetHeight / playfield.clientHeight / 2;
      const clampedX = Math.min(1 - marginX, Math.max(marginX, nextX));
      const clampedY = Math.min(1 - marginY, Math.max(marginY, nextY));
      x += (clampedX - x) * blend;
      y += (clampedY - y) * blend;
      if (Math.abs(clampedX - x) * playfield.clientWidth < 0.35) x = clampedX;
      if (Math.abs(clampedY - y) * playfield.clientHeight < 0.35) y = clampedY;
      sticker.dataset.x = x;
      sticker.dataset.y = y;
      sticker.style.left = `${x * 100}%`;
      sticker.style.top = `${y * 100}%`;
      return x !== clampedX || y !== clampedY;
    }

    function showFold(progress) {
      if (progress === 0 || progress === 1) {
        base.style.removeProperty("clip-path");
        flap.hidden = true;
        return;
      }
      const crease = (1 - progress) * 200;
      const origin = crease / 2;
      const [flat, peeled] = foldPolygons(crease, peelX, peelY);
      // Uncurl around the crease as the last corner lifts, so both sides stay joined.
      const uncurl = Math.max(0, (progress - 0.68) / 0.32);
      const angle = 155 * (1 - uncurl * uncurl * (3 - 2 * uncurl));
      base.style.clipPath = flat;
      flap.hidden = false;
      flap.style.clipPath = peeled;
      flap.style.transformOrigin = `${peelX < 0 ? 100 - origin : origin}% ${peelY < 0 ? 100 - origin : origin}%`;
      flap.style.transform = `perspective(650px) rotate3d(${peelY}, ${-peelX}, 0, ${angle}deg)`;
      backing.hidden = angle < 90;
      flapFront.hidden = !backing.hidden;
    }

    function paintSticker(time) {
      foldFrame = 0;
      const reduced = reduceMotion.matches;
      const elapsed = lastFrame ? time - lastFrame : 16;
      lastFrame = time;
      const blend = reduced ? 1 : 1 - Math.exp(-elapsed / 28);
      const nextFold = fold + (targetFold - fold) * blend;
      fold = Math.abs(targetFold - nextFold) < 0.003 ? targetFold : nextFold;
      showFold(reduced ? 0 : fold);

      let moving = false;
      if (fold === 1 && targetPosition) {
        const { x: nextX, y: nextY } = targetPosition;
        moving = place(nextX, nextY, blend);
        sticker.classList.toggle("is-dragging", Boolean(grip));
      }
      if (fold !== targetFold || moving) requestPaint();
      else lastFrame = 0;
    }

    function requestPaint() {
      if (!foldFrame) foldFrame = requestAnimationFrame(paintSticker);
    }

    flap.hidden = true;
    place(x, y);
    positions.push(() => place(x, y));
    sticker.addEventListener("pointerdown", (event) => {
      if (event.button !== 0 || grip) return;
      sticker.style.zIndex = ++stickerLayer;
      const bounds = sticker.getBoundingClientRect();
      const offsetX = event.clientX - (bounds.left + bounds.width / 2);
      const offsetY = event.clientY - (bounds.top + bounds.height / 2);
      const radians = tilt * Math.PI / 180;
      peelX = Math.sign(offsetX * Math.cos(radians) + offsetY * Math.sin(radians)) || 1;
      peelY = Math.sign(offsetY * Math.cos(radians) - offsetX * Math.sin(radians)) || 1;
      grip = { id: event.pointerId, x: event.clientX, y: event.clientY, originX: x, originY: y,
        distance: Math.max(24, Math.min(120, sticker.offsetWidth * 0.9)), detachedAt: null };
      fold = 0;
      targetFold = 0.1;
      targetPosition = null;
      sticker.setPointerCapture(event.pointerId);
      sticker.classList.add("is-peeling");
      requestPaint();
    });

    function moveGrip(event) {
      if (grip?.id !== event.pointerId) return;
      const dx = event.clientX - grip.x;
      const dy = event.clientY - grip.y;
      const pull = Math.hypot(dx, dy);
      if (!grip.detachedAt && pull >= grip.distance) {
        const ratio = grip.distance / pull;
        grip.detachedAt = { x: dx * ratio, y: dy * ratio };
      }
      targetFold = grip.detachedAt ? 1 : 0.1 + 0.9 * pull / grip.distance;
      if (grip.detachedAt) {
        targetPosition = {
          x: grip.originX + (dx - grip.detachedAt.x) / playfield.clientWidth,
          y: grip.originY + (dy - grip.detachedAt.y) / playfield.clientHeight,
        };
      }
      requestPaint();
    }

    sticker.addEventListener("pointermove", moveGrip);
    sticker.addEventListener("pointerup", moveGrip);
    sticker.addEventListener("lostpointercapture", (event) => {
      if (grip?.id !== event.pointerId) return;
      if (!grip.detachedAt) targetFold = 0;
      grip = null;
      sticker.classList.remove("is-dragging", "is-peeling");
      requestPaint();
    });
    sticker.addEventListener("click", (event) => {
      if (event.detail || grip || reduceMotion.matches) return;
      fold = 0.32;
      targetFold = 0;
      targetPosition = null;
      requestPaint();
    });
    sticker.addEventListener("keydown", (event) => {
      const directions = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
      if (!Object.hasOwn(directions, event.key)) return;
      event.preventDefault();
      const [dx, dy] = directions[event.key];
      place(x + dx * 10 / playfield.clientWidth, y + dy * 10 / playfield.clientHeight);
    });
  }
  fitStickers.observe(playfield);
}
