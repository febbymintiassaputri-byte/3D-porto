const meadow = new URL("./assets/garden-hills.webp", import.meta.url).href;

const petalColors = ["#fff9e6", "#ffa4c2", "#bca5ff", "#ffe48d", "#9feaff"];

export function createGrass(scene, reduceMotion) {
  const canvas = scene.querySelector(".grass");
  const context = canvas.getContext("2d");
  const hero = scene.querySelector(".hero");
  const heading = hero.querySelector("h1");
  const foreground = hero.querySelector(".grass-foreground");
  const frontContext = foreground.getContext("2d");
  const sample = document.createElement("canvas");
  const colors = sample.getContext("2d", { willReadFrequently: true });
  if (!context || !colors) return;

  const texture = new Image();
  let blades = [];
  let pointer = null;
  let brush = null;
  const ripples = [];
  let frame = 0;
  let last = 0;
  let width = 0;
  let height = 0;
  let radius = 100;
  let skyHeight = 0;
  let lastBrush = 0;
  let terrain = null;
  let pixelRatio = 1;
  let frontBand = null;
  let lastPaintedArea = null;

  function rebuild() {
    width = scene.clientWidth;
    height = scene.clientHeight;
    if (!width || !height) return;
    const heroHeight = hero.clientHeight;
    const ratio = Math.min(devicePixelRatio, 1.15);
    pixelRatio = ratio;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    if (frontContext) {
      const title = heading.getBoundingClientRect();
      const view = hero.getBoundingClientRect();
      const fontSize = parseFloat(getComputedStyle(heading.querySelector(".gummy-title")).fontSize);
      const bottom = Math.round(title.bottom - view.top);
      frontBand = {
        left: Math.max(0, Math.round(title.left - view.left - 15)),
        right: Math.min(width, Math.round(title.right - view.left + 15)),
        top: Math.max(0, Math.round(bottom - fontSize * 0.29)),
        bottom: Math.min(heroHeight, Math.round(bottom + fontSize * 0.09)),
      };
      foreground.width = Math.round(width * ratio);
      foreground.height = Math.round(heroHeight * ratio);
      frontContext.setTransform(ratio, 0, 0, ratio, 0, 0);
    }

    const cover = Math.max(width / texture.naturalWidth, height / texture.naturalHeight);
    const backgroundSize = getComputedStyle(scene).backgroundSize;
    const photoWidth = backgroundSize === "cover" ? texture.naturalWidth * cover : width * parseFloat(backgroundSize) / 100;
    const photoHeight = backgroundSize === "cover" ? texture.naturalHeight * cover : height;
    skyHeight = photoHeight * 0.12;
    sample.width = Math.ceil(width / 7);
    sample.height = Math.ceil(height / 7);
    colors.drawImage(texture, (width - photoWidth) / 14, 0, photoWidth / 7, photoHeight / 7);
    const { data } = colors.getImageData(0, 0, sample.width, sample.height);
    terrain = data;
    const horizon = [];
    const points = 80;
    for (let point = 0; point <= points; point++) {
      const column = Math.round(point / points * (sample.width - 1));
      let edge = Math.floor(sample.height * 0.24);
      let consecutive = 0;
      for (let row = 0; row < sample.height * 0.48; row++) {
        const offset = (row * sample.width + column) * 4;
        const greenPixel = data[offset + 1] > data[offset + 2] * 1.13 && data[offset + 1] >= data[offset] * 0.94;
        consecutive = greenPixel ? consecutive + 1 : 0;
        if (consecutive === 3) {
          edge = row - 2;
          break;
        }
      }
      horizon.push(`${(point / points * 100).toFixed(2)}% ${(edge / sample.height * 100).toFixed(2)}%`);
    }
    scene.style.setProperty("--meadow-land", `polygon(${horizon.join(", ")}, 100% 100%, 0 100%)`);
    radius = Math.max(79, Math.min(148, width * 0.121));
    blades = [];
    let seed = 24814;
    function random() {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      return seed / 4294967296;
    }

    const fieldCount = Math.min(5800, Math.round(width * height / 365));
    const heroCount = Math.min(3650, Math.round(width * heroHeight / 270));
    for (let index = 0; index < fieldCount + heroCount; index++) {
      const opening = index >= fieldCount;
      const x = random() * width;
      const y = opening ? skyHeight + random() * (heroHeight - skyHeight) : random() * height;
      const offset = (Math.floor(y / 7) * sample.width + Math.floor(x / 7)) * 4;
      const sourceR = data[offset];
      const sourceG = data[offset + 1];
      const sourceB = data[offset + 2];
      if (sourceG < sourceB * 1.19 || sourceG < sourceR * 0.95 || sourceG - sourceB < 22) continue;
      const r = sourceR * 0.44;
      const g = sourceG * 0.61;
      const b = sourceB * 0.55;
      const depth = Math.max(0, Math.min(1, (y - skyHeight) / Math.max(1, heroHeight - skyHeight)));
      const tuftSize = 9 + depth ** 1.31 * 43;
      const spread = 2 + depth * 6;
      const light = 0.77 + random() * 0.43;
      const green = Math.min(255, Math.round(g * light + 7));
      const flower = !opening && y < heroHeight + 160 && random() < 0.038;
      for (let leaf = -1; leaf <= 1; leaf++) {
        blades.push({
          x: x + leaf * spread * 0.65,
          y: y + random() * 3,
          length: tuftSize * (0.61 + random() * 0.54) + (flower && leaf === 0 ? 5 : 0),
          wide: 0.72 + depth * (1.05 + random() * 1.55),
          lean: leaf * (0.44 + random() * 0.29) + (random() - 0.5) * 0.39,
          shade: `rgb(${Math.round(r * light)},${green},${Math.round(b * light * 0.8)})`,
          highlight: `rgb(${Math.min(255,Math.round(r * light + 29))},${Math.min(255,green + 28)},${Math.min(255,Math.round(b * light + 17))})`,
          flexibility: 0.70 + random() * 0.48,
          flower: flower && leaf === 0 ? petalColors[Math.floor(random() * petalColors.length)] : null,
          flowerSize: 1.25 + depth * 3.3 * (0.7 + random() * 0.55),
          bend: 0, velocity: 0,
        });
      }
    }
    blades.sort((a, b) => a.y - b.y);
    lastPaintedArea = null;
    paint();
  }

  function paint(area = { left: 0, right: width, top: 0, bottom: height }) {
    const { left, right, top, bottom } = area;
    context.save();
    context.beginPath();
    context.rect(left, top, right - left, bottom - top);
    context.clip();
    context.clearRect(left, top, right - left, bottom - top);
    let first = 0;
    let end = blades.length;
    while (first < end) {
      const center = (first + end) >>> 1;
      if (blades[center].y < top - 8) first = center + 1;
      else end = center;
    }
    for (let index = first; index < blades.length; index++) {
      const { x, y, length, wide, lean, shade, highlight, bend, flower, flowerSize } = blades[index];
      if (y > bottom + 76) break;
      if (y - length - 10 > bottom || x + length * 2.4 < left || x - length * 2.4 > right) continue;
      const curve = lean + bend;
      const tipX = x + length * curve;
      const tipY = y - length / (1 + Math.abs(lean) * 0.32 + Math.abs(bend) * 0.29);
      const shoulderX = x + length * (lean * 0.27 + bend * 0.12);
      const shoulderY = y - length * 0.57;
      context.beginPath();
      context.moveTo(x - wide * 0.38, y);
      context.quadraticCurveTo(shoulderX - wide, shoulderY - 1, tipX, tipY);
      context.quadraticCurveTo(shoulderX + wide * 1.4, shoulderY + 2, x + wide * 0.46, y);
      context.closePath();
      context.fillStyle = shade;
      context.fill();

      if (length > 13) {
        context.beginPath();
        context.moveTo(x + wide * 0.03, y - length * 0.24);
        context.quadraticCurveTo(shoulderX + wide * 0.42, shoulderY + 1, tipX, tipY);
        context.strokeStyle = highlight;
        context.lineWidth = Math.max(0.45, wide * 0.37);
        context.stroke();
      }
      if (flower) {
        context.fillStyle = flower;
        context.beginPath();
        for (let petal = 0; petal < 5; petal++) {
          const angle = petal * Math.PI * 0.4 + curve * 0.24;
          const dx = Math.cos(angle) * flowerSize * 0.88;
          const dy = Math.sin(angle) * flowerSize * 0.69;
          context.moveTo(tipX + dx + flowerSize * 0.62, tipY + dy);
          context.ellipse(tipX + dx, tipY + dy, flowerSize * 0.62, flowerSize * 0.44, 0, 0, 2 * Math.PI);
        }
        context.fill();
        context.beginPath();
        context.arc(tipX, tipY, flowerSize * 0.46, 0, 2 * Math.PI);
        context.fillStyle = "#ffc452";
        context.fill();
      }
    }
    context.restore();
    if (frontBand && area.right >= frontBand.left && area.left <= frontBand.right
      && area.bottom >= frontBand.top && area.top <= frontBand.bottom) paintForeground();
  }

  function paintForeground() {
    const { left, right, top, bottom } = frontBand;
    const bandWidth = right - left;
    const bandHeight = bottom - top;
    if (bandWidth <= 0 || bandHeight <= 0) return;
    frontContext.clearRect(left, top, bandWidth, bandHeight);
    frontContext.drawImage(canvas,
      left * pixelRatio, top * pixelRatio, bandWidth * pixelRatio, bandHeight * pixelRatio,
      left, top, bandWidth, bandHeight);
    const fade = frontContext.createLinearGradient(0, top, 0, bottom);
    fade.addColorStop(0, "#0000");
    fade.addColorStop(0.37, "#000");
    fade.addColorStop(0.94, "#000");
    fade.addColorStop(1, "#0000");
    frontContext.globalCompositeOperation = "destination-in";
    frontContext.fillStyle = fade;
    frontContext.fillRect(left, top, bandWidth, bandHeight);
    frontContext.globalCompositeOperation = "source-over";
  }

  function tick(time) {
    frame = 0;
    if (reduceMotion.matches) return;
    const delta = Math.min(2.2, Math.max(0.34, (time - last) / 16.67));
    last = time;
    if (time - lastBrush > 980) {
      for (const blade of blades) blade.bend = blade.velocity = 0;
      pointer = null;
      brush = null;
      ripples.length = 0;
      if (lastPaintedArea) paint(lastPaintedArea);
      lastPaintedArea = null;
      return;
    }
    let moving = false;
    const area = { left: width, right: 0, top: height, bottom: 0 };
    if (pointer && time - pointer.time > 175) pointer = null;
    if (pointer) {
      brush ??= { x: pointer.x, y: pointer.y, drift: 0, strength: 0 };
      const easing = 1 - 0.62 ** delta;
      brush.x += (pointer.x - brush.x) * easing;
      brush.y += (pointer.y - brush.y) * easing;
      brush.drift += (pointer.drift - brush.drift) * easing;
      brush.strength += (1 - brush.strength) * easing;
    } else if (brush) {
      brush.strength *= 0.79 ** delta;
      if (brush.strength < 0.035) brush = null;
    }
    while (ripples.length && time - ripples[0].time >= 570) ripples.shift();
    for (const blade of blades) {
      let target = 0;
      if (brush) {
        const dx = blade.x - brush.x;
        const dy = (blade.y - blade.length * 0.43 - brush.y) * 1.18;
        const distanceSquared = dx * dx + dy * dy;
        if (distanceSquared < radius * radius) {
          const falloff = (1 - distanceSquared / (radius * radius)) ** 2;
          const push = Math.tanh(dx / 38 + brush.drift * 0.39 + blade.lean * 0.58);
          target = falloff * push * brush.strength * blade.flexibility;
        }
      }
      for (const ripple of ripples) {
        const age = (time - ripple.time) / 570;
        const dx = blade.x - ripple.x;
        const dy = (blade.y - ripple.y) * 1.28;
        const reach = radius * (age * 1.34 + 0.52);
        if (Math.abs(dx) > reach || Math.abs(dy) > reach) continue;
        const distance = Math.hypot(dx, dy);
        const wave = Math.max(0, 1 - Math.abs(distance - age * radius * 1.34) / (radius * 0.52));
        const outward = Math.min(1, Math.max(-1, dx / 38));
        target += outward * wave ** 2 * (1 - age) ** 1.4 * 0.87 * blade.flexibility;
      }
      target = Math.min(1.13, Math.max(-1.13, target));
      if (!target && !blade.bend && !blade.velocity) continue;
      area.left = Math.min(area.left, Math.floor(blade.x - blade.length * 2.4 - 8));
      area.right = Math.max(area.right, Math.ceil(blade.x + blade.length * 2.4 + 8));
      area.top = Math.min(area.top, Math.floor(blade.y - blade.length - 10));
      area.bottom = Math.max(area.bottom, Math.ceil(blade.y + 10));
      if (!target && Math.abs(blade.bend) < 0.009 && Math.abs(blade.velocity) < 0.009) {
        blade.bend = blade.velocity = 0;
        continue;
      }
      blade.velocity = (blade.velocity + (target - blade.bend) * 0.16 * delta) * 0.82 ** delta;
      blade.bend += blade.velocity * delta;
      moving = true;
    }
    if (area.right > area.left) {
      paint(area);
      lastPaintedArea = moving ? area : null;
    }
    if (moving || ripples.length || brush) frame = requestAnimationFrame(tick);
  }

  function disturb(event) {
    if (!blades.length || reduceMotion.matches || (event.pointerType === "touch" && event.type === "pointermove" && !event.buttons)) return;
    if (event.target.closest("button, a, .about-layout")) return;
    const bounds = scene.getBoundingClientRect();
    const x = event.clientX - bounds.left;
    const y = event.clientY - bounds.top;
    const offset = (Math.floor(y / 7) * sample.width + Math.floor(x / 7)) * 4;
    if (y < skyHeight || terrain[offset + 1] < terrain[offset + 2] * 1.08) {
      pointer = null;
      return;
    }
    lastBrush = performance.now();
    const dx = pointer ? x - pointer.x : 0;
    pointer = { x, y, drift: Math.tanh(dx / 18), time: lastBrush };
    if (event.type === "pointerdown") {
      ripples.push({ x, y, time: lastBrush });
      if (ripples.length > 3) ripples.shift();
    }
    if (!frame) {
      last = lastBrush;
      frame = requestAnimationFrame(tick);
    }
  }

  scene.addEventListener("pointermove", disturb, { passive: true });
  scene.addEventListener("pointerdown", disturb, { passive: true });
  scene.addEventListener("pointerleave", () => { pointer = null; });
  reduceMotion.addEventListener("change", () => {
    if (!reduceMotion.matches) return;
    cancelAnimationFrame(frame);
    frame = 0;
    pointer = null;
    brush = null;
    ripples.length = 0;
    for (const blade of blades) blade.bend = blade.velocity = 0;
    paint();
  });
  texture.onload = () => {
    const layout = new ResizeObserver(rebuild);
    layout.observe(scene);
    layout.observe(heading);
  };
  texture.src = meadow;
}
