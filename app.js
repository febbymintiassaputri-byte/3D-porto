import { createGrass } from "./grass.js";
import { mountProfileStickers } from "./profile-stickers.js";

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const gummyGlyphs = {
  p: [79, "M18 111 V59 M19 69 C32 44 62 47 62 74 C62 102 32 106 19 89"],
  r: [65, "M18 105 V59 M19 77 C20 63 31 54 47 57"],
  t: [70, "M31 36 V89 C31 104 39 109 53 102 M16 60 H53"],
  f: [70, "M29 105 V47 C29 27 38 19 53 24 M16 62 H50"],
  l: [36, "M18 24 V105"],
  i: [37, "M18 64 V105 M18 34 H18.1"],
  o: [78, "M39 48 C60 46 75 60 75 82 C75 104 61 117 39 117 C17 117 3 105 3 84 C3 62 17 48 39 48 Z M39 97 C32 93 23 85 23 79 C23 71 33 69 39 75 C45 69 55 71 55 79 C55 85 46 93 39 97 Z"],
  e: [77, "M38 47 C58 47 73 61 73 81 C73 86 69 90 64 90 H28 C31 99 43 103 55 97 C61 93 69 95 70 102 C71 107 65 113 60 117 C54 121 47 123 38 123 C17 123 3 107 3 85 C3 62 17 47 38 47 Z M26 74 H51 C48 62 31 63 26 74 Z"],
  m: [106, "M18 105 V62 M19 75 C24 48 54 50 54 77 V105 M55 77 C59 49 88 50 88 76 V105"],
  a: [78, "M59 59 V105 M58 69 C43 49 17 57 17 82 C17 108 42 114 59 96"],
  k: [76, "M18 25 V105 M57 57 L20 83 M37 73 L57 105"],
  s: [73, "M57 60 C36 46 13 54 17 70 C20 83 54 76 56 94 C58 112 34 119 15 106"],
  h: [78, "M18 25 V105 M19 78 C31 49 60 50 60 77 V105"],
};
const gummyMasks = new Map();

function attachGlyph(letter, character) {
  const [width, outline] = gummyGlyphs[character];
  if (!gummyMasks.has(character)) {
    const mask = document.createElement("canvas");
    mask.width = width * 3;
    mask.height = 130 * 3;
    const brush = mask.getContext("2d");
    brush.scale(3, 3);
    brush.lineWidth = character === "s" ? 23 : 30;
    brush.lineJoin = "round";
    brush.lineCap = "round";
    const shape = new Path2D(outline);
    if (character === "o" || character === "e") brush.fill(shape, "evenodd");
    else brush.stroke(shape);
    gummyMasks.set(character, mask.toDataURL("image/png"));
  }
  letter.classList.add("drawn-glyph");
  letter.style.setProperty("--glyph-width", `${width / 130}em`);
  letter.style.setProperty("--glyph-mask", `url("${gummyMasks.get(character)}")`);
}

function createTitle(scene) {
  const title = scene.querySelector("[data-gummy]");
  const canvas = scene.querySelector(".particles");
  const context = canvas.getContext("2d");
  const particles = [];
  let frame = 0;

  const observer = new ResizeObserver(() => {
    const ratio = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(scene.clientWidth * ratio);
    canvas.height = Math.round(scene.clientHeight * ratio);
    context?.setTransform(ratio, 0, 0, ratio, 0, 0);
  });
  observer.observe(scene);

  function drawParticles() {
    context.clearRect(0, 0, scene.clientWidth, scene.clientHeight);
    for (let index = particles.length - 1; index >= 0; index--) {
      const particle = particles[index];
      particle.x += particle.dx + Math.sin(particle.life * 0.14 + particle.phase) * 0.47;
      particle.y += particle.dy;
      particle.life -= 1;
      if (particle.life <= 0) {
        particles.splice(index, 1);
        continue;
      }
      const { x, y, size, hue } = particle;
      context.globalAlpha = Math.min(1, particle.life / 24);
      const reflection = context.createRadialGradient(x - size * 0.32, y - size * 0.38, 0, x, y, size);
      reflection.addColorStop(0, "#ffffffe8");
      reflection.addColorStop(0.29, `hsl(${hue} 100% 85% / 0.31)`);
      reflection.addColorStop(0.73, `hsl(${hue} 90% 85% / 0.11)`);
      reflection.addColorStop(1, `hsl(${hue} 100% 88% / 0.74)`);
      context.fillStyle = reflection;
      context.strokeStyle = "#fffaffb0";
      context.lineWidth = 0.8;
      context.beginPath();
      context.arc(x, y, size, 0, Math.PI * 2);
      context.fill();
      context.stroke();
    }
    context.globalAlpha = 1;
    frame = particles.length ? requestAnimationFrame(drawParticles) : 0;
  }

  function burst(letter) {
    if (!context) return;
    const bounds = letter.getBoundingClientRect();
    const sceneBounds = scene.getBoundingClientRect();
    const hues = [326, 45, 212, 269];
    for (let index = 0; index < 10; index++) {
      particles.push({
        x: bounds.left - sceneBounds.left + bounds.width / 2,
        y: bounds.top - sceneBounds.top + bounds.height * 0.3,
        dx: (Math.random() - 0.5) * 2.7,
        dy: -1.25 - Math.random() * 2.25,
        size: 4.5 + Math.random() * 9,
        life: 53 + Math.random() * 24,
        phase: Math.random() * 6,
        hue: hues[index % hues.length],
      });
    }
    if (!frame) frame = requestAnimationFrame(drawParticles);
  }

  const words = title.textContent.split(" ");
  title.replaceChildren();
  words.forEach((text, wordIndex) => {
    if (wordIndex) title.append(" ");
    const word = document.createElement("span");
    word.className = "word3d";
    for (const character of text) {
      const letter = document.createElement("button");
      letter.className = "letter gummy-letter";
      letter.type = "button";
      const drawn = Object.hasOwn(gummyGlyphs, character);
      if (drawn) attachGlyph(letter, character);
      if (drawn && character === "o") letter.classList.add("gummy-heart");
      letter.setAttribute("aria-label", `Lompatkan huruf ${character.toUpperCase()}`);
      for (let depth = 14; depth >= 0; depth--) {
        const layer = document.createElement("span");
        layer.className = depth ? "letter-layer letter-edge" : "letter-layer letter-front";
        layer.style.setProperty("--depth", depth);
        layer.textContent = drawn ? "" : character;
        layer.setAttribute("aria-hidden", "true");
        letter.append(layer);
      }
      if (scene.classList.contains("hero") || scene.classList.contains("contact")) {
        const back = letter.lastElementChild.cloneNode(true);
        back.className = "letter-layer letter-back";
        back.style.setProperty("--depth", 14);
        letter.append(back);
      }
      const fontGlyph = document.createElement("span");
      fontGlyph.className = "letter-font";
      fontGlyph.textContent = character;
      fontGlyph.setAttribute("aria-hidden", "true");
      letter.append(fontGlyph);

      let animation;
      if (scene.classList.contains("contact")) {
        letter.addEventListener("pointerenter", (event) => {
          if (event.pointerType !== "mouse" || reduceMotion.matches || animation?.playState === "running") return;
          animation = letter.animate([
            { transform: "perspective(650px) rotateY(0deg)" },
            { transform: "perspective(650px) rotateY(180deg)", offset: 0.49 },
            { transform: "perspective(650px) rotateY(360deg)" },
          ], { duration: 910, easing: "ease-in-out" });
        });
      }
      letter.addEventListener("click", () => {
        if (reduceMotion.matches) return;
        animation?.cancel();
        const pose = (height, stretchX, stretchY, turn = 0, tilt = 0) =>
          `perspective(700px) translate3d(0, ${height}em, 0.01em) rotateY(${turn}deg) rotateZ(${tilt}deg) scale(${stretchX}, ${stretchY})`;
        animation = letter.animate([
          { transform: pose(0, 1, 1), offset: 0 },
          { transform: pose(0.045, 1.13, 0.82), offset: 0.09 },
          { transform: pose(-0.69, 0.94, 1.12, 74, -12), offset: 0.26 },
          { transform: pose(-1.05, 1.03, 1.025, 179, 10), offset: 0.46 },
          { transform: pose(-0.77, 1.015, 1, 301, -7), offset: 0.64 },
          { transform: pose(0.035, 1.13, 0.85, 360), offset: 0.81 },
          { transform: pose(-0.14, 0.98, 1.07, 360), offset: 0.91 },
          { transform: pose(0, 1, 1, 360), offset: 1 },
        ], { duration: 1730, easing: "ease-in-out" });
        burst(letter);
      });
      word.append(letter);
    }
    title.append(word);
  });
  title.classList.add("is-layered");
}

document.querySelectorAll(".landscape").forEach(createTitle);

async function loadDisplayFont() {
  try {
    const response = await fetch(new URL("./display-font", import.meta.url));
    if (response.status !== 200) return;
    const bytes = await response.arrayBuffer();
    const font = await new FontFace("Guby Bambam Display", bytes).load();
    document.fonts.add(font);
    document.documentElement.classList.add("display-font-ready");
  } catch {
    // A compatible webfont can be added without blocking the existing titles.
  }
}

loadDisplayFont();
const hero = document.querySelector("#awal");
createGrass(document.querySelector(".meadow-world"), reduceMotion);
new IntersectionObserver(([entry]) => {
  document.body.classList.toggle("has-navigation", !entry.isIntersecting);
}, { rootMargin: "-90px 0px 0px" }).observe(hero);

const links = [...document.querySelectorAll(".navigation a")];
const scrollSections = [hero, ...links.map((link) => document.querySelector(link.hash))];
const navigationObserver = new IntersectionObserver((entries) => {
  const visible = entries.find((entry) => entry.isIntersecting);
  if (!visible) return;
  for (const link of links) {
    if (link.hash === `#${visible.target.id}`) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
}, { rootMargin: "-35% 0px -55%" });
scrollSections.forEach((section) => navigationObserver.observe(section));

const tabs = [...document.querySelectorAll('[role="tab"]')];
function selectTab(active) {
  for (const tab of tabs) {
    const selected = tab === active;
    tab.setAttribute("aria-selected", String(selected));
    tab.tabIndex = selected ? 0 : -1;
    document.getElementById(tab.getAttribute("aria-controls")).hidden = !selected;
  }
}
for (const [index, tab] of tabs.entries()) {
  tab.addEventListener("click", () => selectTab(tab));
  tab.addEventListener("keydown", (event) => {
    const destinations = {
      ArrowLeft: (index - 1 + tabs.length) % tabs.length,
      ArrowRight: (index + 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    };
    if (!Object.hasOwn(destinations, event.key)) return;
    event.preventDefault();
    const next = tabs[destinations[event.key]];
    selectTab(next);
    next.focus();
  });
}

mountProfileStickers(reduceMotion);

const ticker = document.querySelector(".ticker");
const tickerControl = ticker.querySelector(".ticker-control");
tickerControl.addEventListener("click", () => {
  const paused = ticker.classList.toggle("is-paused");
  tickerControl.textContent = paused ? "▶" : "Ⅱ";
  tickerControl.setAttribute("aria-label", paused ? "Lanjutkan tulisan berjalan" : "Jeda tulisan berjalan");
});

const profilePhoto = document.querySelector("#profile-photo");
const profileInitial = document.querySelector(".profile-initial");
const photoTrigger = document.querySelector("#profile-photo-trigger");
const photoFile = document.querySelector("#profile-photo-file");
const photoStatus = document.querySelector("#profile-photo-status");
const photoStorageKey = "febby-portfolio-photo";
const profileCard = document.querySelector("#profile-card");
const cardStage = profileCard.parentElement;
const flowerDivider = document.querySelector(".flower-divider");
const flipCard = document.querySelector("#flip-card");
const frontFace = profileCard.querySelector(".id-side-front");
const backFace = profileCard.querySelector(".id-side-back");
let cardDrag = null;
let cardMoved = false;
let cardSwing = 0;
let cordRest = 100;
let cardX = 0;
let cardY = 0;
let cardGoalX = 0;
let cardGoalY = 0;
let lastCardFrame = 0;
let cardRelease = null;
const charm = profileCard.querySelector(".badge-charm");

function positionHangingCard(x, y) {
  cardX = x;
  cardY = y;
  const length = Math.hypot(x, cordRest + y);
  const angle = -Math.atan2(x, cordRest + y) * 180 / Math.PI;
  cardStage.style.setProperty("--cord-length", `${length}px`);
  cardStage.style.setProperty("--cord-angle", `${angle}deg`);
  cardStage.style.setProperty("--cord-width", `${Math.max(5.5, 13 - Math.max(0, length - cordRest) / 20)}px`);
  profileCard.style.setProperty("--card-x", `${x}px`);
  profileCard.style.setProperty("--card-y", `${y}px`);
  profileCard.style.setProperty("--card-sway", `${angle * 0.47}deg`);
  charm.style.setProperty("--charm-sway", `${angle * -0.54 - 12}deg`);
}

function setCordAnchor() {
  const band = flowerDivider.getBoundingClientRect();
  const slot = cardStage.getBoundingClientRect();
  cordRest = matchMedia("(max-width: 760px)").matches
    ? 70
    : Math.max(82, slot.top - (band.top + band.height * 0.55));
  cardStage.style.setProperty("--cord-rest", `${cordRest}px`);
  positionHangingCard(cardX, cardY);
}

function animateCard(time) {
  cardSwing = 0;
  const elapsed = Math.max(0, time - lastCardFrame);
  lastCardFrame = time;
  if (cardDrag) {
    const follow = 1 - Math.exp(-elapsed / 43);
    const dx = (cardGoalX - cardX) * follow;
    const dy = (cardGoalY - cardY) * follow;
    positionHangingCard(cardX + dx, cardY + dy);
    if (Math.abs(cardGoalX - cardX) + Math.abs(cardGoalY - cardY) < 0.35) return;
  } else if (cardRelease) {
    const seconds = Math.max(0, (time - cardRelease.started) / 1000);
    if (seconds >= 2.65) {
      positionHangingCard(0, 0);
      cardRelease = null;
      return;
    }
    const fade = Math.exp(-1.85 * seconds) * Math.min(1, (2.65 - seconds) * 2.5);
    const x = cardRelease.x * Math.cos(seconds * 5.9) * fade;
    const y = cardRelease.y * Math.cos(seconds * 5.55) * fade;
    positionHangingCard(x, Math.max(-cordRest * 0.36, y));
  } else return;
  cardSwing = requestAnimationFrame(animateCard);
}

function requestCardFrame() {
  if (!cardSwing) {
    lastCardFrame = performance.now();
    cardSwing = requestAnimationFrame(animateCard);
  }
}

function settleCard() {
  if (reduceMotion.matches) { positionHangingCard(0, 0); return; }
  cardRelease = { x: cardX, y: cardY, started: performance.now() };
  requestCardFrame();
}

function turnCard() {
  const turned = profileCard.classList.toggle("is-flipped");
  flipCard.setAttribute("aria-pressed", String(turned));
  flipCard.textContent = turned ? "Lihat depan" : "Balik kartu";
  frontFace.inert = turned;
  backFace.inert = !turned;
}

flipCard.addEventListener("click", turnCard);
const cardLayout = new ResizeObserver(setCordAnchor);
cardLayout.observe(profileCard.closest(".about-layout"));
cardLayout.observe(flowerDivider);
window.addEventListener("resize", setCordAnchor);
flipCard.addEventListener("keydown", (event) => {
  if (!["ArrowLeft", "ArrowRight", "ArrowDown"].includes(event.key)) return;
  event.preventDefault();
  positionHangingCard(event.key === "ArrowLeft" ? -38 : event.key === "ArrowRight" ? 38 : 0, event.key === "ArrowDown" ? 58 : 12);
  settleCard();
});
profileCard.addEventListener("pointerdown", (event) => {
  if (event.button !== 0 || event.target.closest("button, input") || cardDrag) return;
  cancelAnimationFrame(cardSwing);
  cardSwing = 0;
  cardRelease = null;
  cardMoved = false;
  cardDrag = { id: event.pointerId, x: event.clientX, y: event.clientY, offsetX: cardX, offsetY: cardY };
  profileCard.setPointerCapture(event.pointerId);
});
profileCard.addEventListener("pointermove", (event) => {
  if (cardDrag?.id !== event.pointerId) return;
  const dx = event.clientX - cardDrag.x;
  const dy = event.clientY - cardDrag.y;
  if (!cardMoved && Math.hypot(dx, dy) < 5) return;
  cardMoved = true;
  profileCard.classList.add("is-dragging");
  const stretch = Math.max(0, cardDrag.offsetY + dy);
  cardGoalX = 114 * Math.tanh((cardDrag.offsetX + dx) / 112);
  cardGoalY = 207 * Math.tanh(stretch / 174);
  if (reduceMotion.matches) positionHangingCard(cardGoalX, cardGoalY);
  else requestCardFrame();
});
profileCard.addEventListener("lostpointercapture", () => {
  cardDrag = null;
  profileCard.classList.remove("is-dragging");
  settleCard();
});
profileCard.addEventListener("click", (event) => {
  if (event.target.closest("button, input") || cardMoved) return;
  turnCard();
});

function displayProfilePhoto(source) {
  profilePhoto.src = source;
  profilePhoto.hidden = false;
  profileInitial.hidden = true;
  photoTrigger.textContent = "Ganti foto";
}

try {
  const savedPhoto = localStorage.getItem(photoStorageKey);
  if (savedPhoto) displayProfilePhoto(savedPhoto);
} catch {
  // The photo picker still works for the current visit.
}

photoTrigger.addEventListener("click", () => photoFile.click());
photoFile.addEventListener("change", async () => {
  const [file] = photoFile.files;
  if (!file) return;
  photoTrigger.disabled = true;
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const size = Math.min(image.naturalWidth, image.naturalHeight);
    const outputSize = Math.min(size, 680);
    const canvas = document.createElement("canvas");
    canvas.width = outputSize;
    canvas.height = outputSize;
    canvas.getContext("2d").drawImage(
      image, (image.naturalWidth - size) / 2, (image.naturalHeight - size) * 0.35,
      size, size, 0, 0, outputSize, outputSize,
    );
    const source = canvas.toDataURL("image/webp", 0.86);
    displayProfilePhoto(source);
    try {
      localStorage.setItem(photoStorageKey, source);
      photoStatus.textContent = "Tersimpan di browser ini.";
    } catch {
      photoStatus.textContent = "Foto tampil selama halaman ini dibuka.";
    }
  } catch {
    photoStatus.textContent = "Foto tidak bisa dibuka. Coba file JPG, PNG, atau WebP.";
  } finally {
    URL.revokeObjectURL(url);
    photoFile.value = "";
    photoTrigger.disabled = false;
  }
});

const projectCards = [...document.querySelectorAll(".project-card")];
const previewHandlers = new Map();
const previewObserver = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (!entry.isIntersecting) previewHandlers.get(entry.target)?.();
  }
});

for (const card of projectCards) {
  const video = card.querySelector("[data-preview]");
  const toggle = card.querySelector(".preview-toggle");
  const title = card.querySelector(".project-title").textContent;
  let manual = false;
  let requested = false;
  let hoverPaused = false;
  let hovering = false;

  function pausePreview() {
    requested = false;
    video.pause();
  }

  function startPreview() {
    for (const [other, pause] of previewHandlers) {
      if (other !== card) pause();
    }
    if (!video.src) video.src = video.dataset.preview;
    requested = true;
    video.play().catch(() => {
      requested = false;
      manual = false;
    });
  }

  previewHandlers.set(card, () => {
    manual = false;
    pausePreview();
  });
  previewObserver.observe(card);
  video.addEventListener("playing", () => {
    toggle.setAttribute("aria-pressed", "true");
    toggle.setAttribute("aria-label", `Jeda preview ${title}`);
    toggle.firstElementChild.textContent = "Ⅱ";
  });
  video.addEventListener("pause", () => {
    toggle.setAttribute("aria-pressed", "false");
    toggle.setAttribute("aria-label", `Putar preview ${title}`);
    toggle.firstElementChild.textContent = "▶";
  });
  card.addEventListener("pointerenter", (event) => {
    if (event.pointerType !== "mouse") return;
    hovering = true;
    if (!reduceMotion.matches && !hoverPaused) startPreview();
  });
  card.addEventListener("pointerleave", () => {
    hovering = false;
    hoverPaused = false;
    if (!manual) pausePreview();
  });
  toggle.addEventListener("click", () => {
    if (requested) {
      manual = false;
      hoverPaused = hovering;
      pausePreview();
    } else {
      manual = true;
      startPreview();
    }
  });
  card.querySelector(".project-open").addEventListener("click", () => {
    manual = false;
    pausePreview();
  });
}

const projects = {
  luna: {
    title: "Luna Adira",
    type: "AESTHETIC · SOFTWARE ENGINEERING",
    summary: "Portofolio software engineer dan creative technologist untuk aplikasi web, mobile, dan media interaktif.",
    approach: "Pembuka bergaya ilustrasi garis memakai lanskap yang bergerak, lalu karya dibagi menjadi bagian software engineering dan creative technology.",
    image: "./assets/project-luna.webp",
    alt: "Halaman Luna Adira dengan ilustrasi garis, perbukitan, dan kereta",
    url: "https://aesthetic-portfolio-1.vercel.app/",
  },
  zea: {
    title: "Zea Adisty",
    type: "AESTHETIC · DESAIN GRAFIS",
    summary: "Portofolio desain grafis yang menampilkan poster, feed Instagram, dan visual untuk acara.",
    approach: "Pembuka dikelilingi kolase karya. Galeri mengarahkan pengunjung ke proyek terbaru, dengan area bermain stiker sebagai bagian interaktif.",
    image: "./assets/project-zea.webp",
    alt: "Halaman Zea Adisty dengan judul hitam di tengah kolase proyek",
    url: "https://aesthetic-portfolio-2-tau.vercel.app/",
  },
  nara: {
    title: "Nara Pradipta",
    type: "PROFESSIONAL · ARSITEKTUR & CAD",
    summary: "Portofolio arsitektur dan CAD yang memuat studi ruang, gambar, dan proyek terpilih.",
    approach: "Profil dan pengalaman disusun dalam layout yang tenang, dengan navigasi ke proyek, buku, dan catatan personal.",
    image: "./assets/project-nara.webp",
    alt: "Halaman Nara Pradipta dengan cuplikan kereta, potret, dan pengantar",
    url: "https://professional-portfolio-2-gules.vercel.app/",
  },
  adam: {
    title: "Adam Julian",
    type: "PROFESSIONAL · AI ENGINEERING",
    summary: "Portofolio AI engineer yang menampilkan pengembangan produk LLM, retrieval, dan evaluasi.",
    approach: "Identitas monokrom dan tipografi bertitik membuka halaman, diikuti proyek terpilih serta uraian proses evaluasi.",
    image: "./assets/project-adam.webp",
    alt: "Halaman Adam Julian dengan potret monokrom dan tipografi bertitik",
    url: "https://professional-portfolio-1-eosin.vercel.app/",
  },
};

const camera = document.querySelector("#camera-trigger");
const cameraHint = document.querySelector("#camera-help");
const cameraPrint = document.querySelector("#camera-print");
const cameraFlash = camera.querySelector(".camera-flash");
const cameraPhoto = document.querySelector("#camera-photo");
const cameraExtras = [document.querySelector("#camera-extra-one"), document.querySelector("#camera-extra-two")];
const cameraCaption = document.querySelector("#camera-caption");
const cameraStatus = document.querySelector("#camera-status");
const cameraAlbum = [
  { image: "./assets/architecture.webp", alt: "Studi visual Heydar Aliyev Centre", caption: "Studi bentuk" },
  { image: "./assets/reality-club.webp", alt: "Suasana atap kota saat matahari terbenam", caption: "Studi suasana" },
  { image: "./assets/after-signal.webp", alt: "Ilustrasi komputer retro dalam cahaya ungu", caption: "Studi cahaya" },
];
let cameraFrame = 0;
let flashAnimation;
let printAnimation;

camera.addEventListener("click", () => {
  const shot = cameraAlbum[cameraFrame];
  const otherShots = cameraAlbum.filter((entry) => entry !== shot);
  cameraExtras.forEach((photo, index) => {
    const other = otherShots[index];
    photo.src = other.image;
    photo.alt = other.alt;
  });
  cameraFrame = (cameraFrame + 1) % cameraAlbum.length;
  cameraPhoto.src = shot.image;
  cameraPhoto.alt = shot.alt;
  cameraCaption.textContent = shot.caption;
  cameraPrint.hidden = false;
  cameraHint.textContent = "Jepret lagi";
  cameraStatus.textContent = `Foto tercetak. ${shot.caption}.`;
  if (reduceMotion.matches) return;
  flashAnimation?.cancel();
  printAnimation?.cancel();
  flashAnimation = cameraFlash.animate([
    { opacity: 0 },
    { opacity: 1, offset: 0.14 },
    { opacity: 0.42, offset: 0.39 },
    { opacity: 0 },
  ], { duration: 390, easing: "ease-out" });
  printAnimation = cameraPrint.animate([
    { transform: "translateY(-65%)", opacity: 0 },
    { transform: "translateY(4%)", opacity: 1, offset: 0.8 },
    { transform: "translateY(0)", opacity: 1 },
  ], { duration: 560, easing: "cubic-bezier(.22,.75,.25,1)" });
});

const projectDialog = document.querySelector("#project-dialog");
for (const button of document.querySelectorAll("[data-project]")) {
  button.addEventListener("click", () => {
    const project = projects[button.dataset.project];
    document.querySelector("#detail-title").textContent = project.title;
    document.querySelector("#detail-type").textContent = project.type;
    document.querySelector("#detail-summary").textContent = project.summary;
    document.querySelector("#detail-approach").textContent = project.approach;
    document.querySelector("#detail-link").href = project.url;
    const image = document.querySelector("#detail-image");
    image.src = project.image;
    image.alt = project.alt;
    projectDialog.showModal();
    projectDialog.scrollTop = 0;
  });
}

const contactAddress = document.querySelector("#contact-address");
const copyStatus = document.querySelector("#copy-status");
document.querySelector("#copy-email").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(contactAddress.textContent.trim());
    copyStatus.textContent = "Email disalin.";
  } catch {
    const range = document.createRange();
    range.selectNodeContents(contactAddress);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    copyStatus.textContent = document.execCommand("copy") ? "Email disalin." : "Email dipilih. Salin dari menu browser.";
  }
});
