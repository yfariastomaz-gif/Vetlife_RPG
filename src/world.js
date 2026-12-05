(() => {
const VL = (window.VetLife = window.VetLife || {});
const { CHARACTERS, MAP_AREAS, WORLD_WIDTH, WORLD_HEIGHT } = VL.data;
const { getPetSprite, getPlayerFrames, getPropSprite, drawPixelSprite } = VL.sprites;

const VIEW_W = 480;
const VIEW_H = 300;
const TILE = 16;

// Escadarias de madeira conectando os terraços (Norte <-> Centro <-> Sul)
const STAIRS = [
  // Terraço Norte <-> Centro (corte no penhasco y: 344..372)
  { x: 180, y: 340, w: 56, h: 36, minLevel: 10 },
  { x: 525, y: 340, w: 56, h: 36, minLevel: 11 },
  { x: 765, y: 340, w: 56, h: 36, minLevel: 12 },
  { x: 985, y: 340, w: 56, h: 36, minLevel: 13 },
  { x: 1240, y: 340, w: 56, h: 36, minLevel: 14 },
  { x: 1440, y: 340, w: 56, h: 36, minLevel: 15 },
  // Terraço Centro <-> Sul (corte no penhasco y: 774..802)
  { x: 240, y: 770, w: 56, h: 36, minLevel: 7 },
  { x: 700, y: 770, w: 56, h: 36, minLevel: 5 },
  { x: 1015, y: 770, w: 56, h: 36, minLevel: 8 },
  { x: 1350, y: 770, w: 56, h: 36, minLevel: 9 }
];

// Prédios detalhados em estilo Stardew Valley
const BUILDINGS = [
  { id: "reception_b", area: "central", x: 730, y: 410, w: 140, h: 86, roof: "#a84434", roofHi: "#c95b45", wall: "#d49a5a", trim: "#784422", label: "RECEPÇÃO", chimney: true },
  { id: "bath_b",      area: "bath_wing", x: 1250, y: 390, w: 130, h: 82, roof: "#43759c", roofHi: "#5f98c4", wall: "#dfc397", trim: "#59422b", label: "BANHO & TOSA", chimney: true },
  { id: "consult_b",   area: "consult_wing", x: 160, y: 390, w: 136, h: 84, roof: "#4c8056", roofHi: "#6aa672", wall: "#efe3c8", trim: "#5d4a35", label: "CONSULTÓRIO", chimney: true },
  { id: "kennel_b",    area: "kennel_terrace", x: 650, y: 845, w: 136, h: 82, roof: "#9c6239", roofHi: "#bf7d4d", wall: "#deb986", trim: "#5e3b22", label: "ALOJAMENTO", chimney: false },
  { id: "play_b",      area: "play_park", x: 110, y: 615, w: 116, h: 74, roof: "#5b8f47", roofHi: "#7bb360", wall: "#e2cf9e", trim: "#544029", label: "RECREAÇÃO", chimney: false },
  { id: "storage_b",   area: "storage_yard", x: 1030, y: 845, w: 126, h: 80, roof: "#855233", roofHi: "#a86b44", wall: "#c9a675", trim: "#54341e", label: "ESTOQUE", chimney: false },
  { id: "triage_b",    area: "triage_room", x: 720, y: 95, w: 120, h: 76, roof: "#8f3f4d", roofHi: "#b85869", wall: "#f2e5cb", trim: "#5e3e36", label: "TRIAGEM", chimney: true },
  { id: "pavilion_b",  area: "event_pavilion", x: 1210, y: 100, w: 118, h: 76, roof: "#a87a32", roofHi: "#d49f46", wall: "#f5ebd2", trim: "#694a24", label: "EVENTOS", chimney: false }
];

// Estações interativas no mundo (place corresponde ao task.place)
const STATIONS = [
  { id: "reception", area: "central",        x: 800,  y: 516, prop: "reception",   label: "Recepção & Fichas", unlockLevel: 1 },
  { id: "food",      area: "central",        x: 640,  y: 595, prop: "food",        label: "Comedouros",        unlockLevel: 1 },
  { id: "water",     area: "central",        x: 960,  y: 595, prop: "water",       label: "Bebedouro Central", unlockLevel: 1 },
  { id: "bath",      area: "bath_wing",      x: 1315, y: 498, prop: "water",       label: "Banheira & Tosa",   unlockLevel: 2 },
  { id: "groom",     area: "groom_deck",     x: 1315, y: 675, prop: "groom",       label: "Deck de Escovação", unlockLevel: 3 },
  { id: "consult",   area: "consult_wing",   x: 228,  y: 498, prop: "consult",     label: "Mesa Clínica",      unlockLevel: 4 },
  { id: "kennel",    area: "kennel_terrace", x: 718,  y: 952, prop: "cushion",     label: "Caminhas & Baia",   unlockLevel: 5 },
  { id: "play",      area: "play_park",      x: 280,  y: 700, prop: "yard",        label: "Área de Brincadeiras", unlockLevel: 6 },
  { id: "yard",      area: "forest_walk",    x: 265,  y: 985, prop: "yard",        label: "Trilha do Bosque",  unlockLevel: 7 },
  { id: "storage",   area: "storage_yard",   x: 1093, y: 952, prop: "storage_box", label: "Depósito",          unlockLevel: 8 },
  { id: "pond",      area: "turtle_pond",    x: 1415, y: 912, prop: "water",       label: "Lagoa Cristalina",  unlockLevel: 9 },
  { id: "recovery",  area: "recovery_annex", x: 200,  y: 205, prop: "cushion",     label: "Ala de Recuperação", unlockLevel: 10 },
  { id: "garden",    area: "herb_garden",    x: 500,  y: 205, prop: "herb_bed",    label: "Horta de Petiscos", unlockLevel: 11 },
  { id: "triage",    area: "triage_room",    x: 780,  y: 198, prop: "consult",     label: "Posto de Triagem",  unlockLevel: 12 },
  { id: "hilltop",   area: "hilltop_lookout",x: 1040, y: 195, prop: "yard",        label: "Mirante Norte",     unlockLevel: 13 },
  { id: "pavilion",  area: "event_pavilion", x: 1269, y: 200, prop: "reception",   label: "Pavilhão Eventos",  unlockLevel: 14 },
  { id: "sanctuary", area: "sanctuary",      x: 1470, y: 205, prop: "cushion",     label: "Santuário Dourado", unlockLevel: 15 }
];

// Pacientes pixel-art espalhados pelas áreas
const WORLD_PETS = [
  { id: "bidu",     name: "Bidu",     kind: "Cão Caramelo",    sprite: "dog_golden",    x: 745,  y: 645, unlockLevel: 1,  place: "central_pet" },
  { id: "luna",     name: "Luna",     kind: "Gata Laranja",    sprite: "cat_orange",    x: 865,  y: 635, unlockLevel: 1,  place: "central_pet" },
  { id: "misty",    name: "Misty",    kind: "Gata Cinza",      sprite: "cat_gray",      x: 1215, y: 525, unlockLevel: 2,  place: "bath" },
  { id: "pipoca_p", name: "Pipoca",   kind: "Coelha Branca",   sprite: "rabbit_cream",  x: 1245, y: 690, unlockLevel: 3,  place: "groom" },
  { id: "nox",      name: "Nox",      kind: "Gato Preto",      sprite: "cat_black",     x: 345,  y: 520, unlockLevel: 4,  place: "consult" },
  { id: "rex",      name: "Rex",      kind: "Cão Orelhudo",    sprite: "dog_floppy",    x: 645,  y: 1015,unlockLevel: 5,  place: "kennel" },
  { id: "bolt",     name: "Bolt",     kind: "Cão Bandana",     sprite: "dog_husky",     x: 375,  y: 715, unlockLevel: 6,  place: "play" },
  { id: "tuga",     name: "Tuga",     kind: "Tartaruga Verde", sprite: "turtle_green",  x: 195,  y: 1015,unlockLevel: 7,  place: "yard" },
  { id: "mel",      name: "Mel",      kind: "Gata Dourada",    sprite: "cat_gold",      x: 1015, y: 1005,unlockLevel: 8,  place: "storage" },
  { id: "ametista", name: "Ametista", kind: "Tartaruga Roxa",  sprite: "turtle_purple", x: 1365, y: 1030,unlockLevel: 9,  place: "pond" },
  { id: "toby",     name: "Toby",     kind: "Cão Marrom",      sprite: "dog_brown",     x: 165,  y: 245, unlockLevel: 10, place: "recovery" },
  { id: "perola",   name: "Pérola",   kind: "Gata Creme",      sprite: "cat_cream",     x: 455,  y: 245, unlockLevel: 11, place: "garden" },
  { id: "max",      name: "Max",      kind: "Cão Pastor",      sprite: "dog_shepherd",  x: 845,  y: 235, unlockLevel: 12, place: "triage" },
  { id: "cacau",    name: "Cacau",    kind: "Cãozinho",        sprite: "dog_brown",     x: 1040, y: 245, unlockLevel: 13, place: "hilltop" },
  { id: "estrela",  name: "Estrela",  kind: "Gata Dourada",    sprite: "cat_gold",      x: 1470, y: 255, unlockLevel: 15, place: "sanctuary" }
];

// Árvores estilo Stardew Valley (pine e broadleaf)
const TREES = [
  // Central e bordas
  { x: 555, y: 405, type: "pine" }, { x: 1045, y: 405, type: "broad" }, { x: 560, y: 735, type: "broad" },
  // Bath & Groom
  { x: 1140, y: 420, type: "pine" }, { x: 1495, y: 420, type: "pine" }, { x: 1490, y: 690, type: "broad" },
  // Consult & Play
  { x: 85, y: 430, type: "broad" }, { x: 465, y: 425, type: "pine" }, { x: 455, y: 750, type: "broad" },
  // Bosque (Trilha do Bosque)
  { x: 95, y: 890, type: "pine" }, { x: 165, y: 940, type: "pine" }, { x: 350, y: 895, type: "pine" },
  { x: 430, y: 960, type: "pine" }, { x: 120, y: 1090, type: "broad" }, { x: 390, y: 1100, type: "pine" },
  // Kennel & Storage & Pond
  { x: 565, y: 880, type: "broad" }, { x: 860, y: 1060, type: "pine" }, { x: 960, y: 1080, type: "broad" },
  { x: 1215, y: 880, type: "pine" }, { x: 1500, y: 860, type: "broad" }, { x: 1490, y: 1090, type: "pine" },
  // Terraço Norte
  { x: 95, y: 120, type: "pine" }, { x: 300, y: 120, type: "broad" }, { x: 410, y: 115, type: "broad" },
  { x: 600, y: 125, type: "pine" }, { x: 960, y: 110, type: "pine" }, { x: 1110, y: 120, type: "broad" },
  { x: 1410, y: 105, type: "broad" }, { x: 1520, y: 125, type: "pine" }
];

// ---------- DESENHO DO TERRENO ESTÁTICO (1600x1200) ----------

function seeded(i) {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function drawDirtPath(ctx, x, y, w, h) {
  ctx.fillStyle = "#c9965c";
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = "#dba96e";
  ctx.fillRect(x + 2, y + 2, w - 4, h - 4);
  ctx.fillStyle = "#b5814a";
  for (let py = y + 4; py < y + h - 4; py += 12) {
    for (let px = x + 4; px < x + w - 4; px += 14) {
      if (seeded(px * 7 + py) > 0.55) {
        ctx.fillRect(px, py, 3, 2);
      }
    }
  }
}

function drawCliffBand(ctx, y) {
  // Borda superior gramada + parede rochosa em camadas estilo Stardew
  ctx.fillStyle = "#4d873b";
  ctx.fillRect(40, y - 4, WORLD_WIDTH - 80, 6);
  ctx.fillStyle = "#5c4732";
  ctx.fillRect(40, y + 2, WORLD_WIDTH - 80, 26);
  ctx.fillStyle = "#7a5e42";
  for (let x = 44; x < WORLD_WIDTH - 48; x += 16) {
    ctx.fillRect(x, y + 4, 13, 10);
    ctx.fillStyle = "#664d36";
    ctx.fillRect(x + 2, y + 15, 11, 9);
    ctx.fillStyle = "#7a5e42";
  }
  ctx.fillStyle = "#3b2c1e";
  ctx.fillRect(40, y + 26, WORLD_WIDTH - 80, 3);
}

function drawStairs(ctx, s) {
  ctx.fillStyle = "#4d321c";
  ctx.fillRect(s.x - 2, s.y, s.w + 4, s.h);
  ctx.fillStyle = "#a36c3e";
  ctx.fillRect(s.x, s.y, s.w, s.h);
  for (let sy = s.y + 3; sy < s.y + s.h - 2; sy += 6) {
    ctx.fillStyle = "#c78b54";
    ctx.fillRect(s.x + 3, sy, s.w - 6, 4);
    ctx.fillStyle = "#6b4322";
    ctx.fillRect(s.x + 3, sy + 4, s.w - 6, 1);
  }
  // Corrimão
  ctx.fillStyle = "#6b4322";
  ctx.fillRect(s.x, s.y, 4, s.h);
  ctx.fillRect(s.x + s.w - 4, s.y, 4, s.h);
}

function buildTerrainCanvas() {
  const c = document.createElement("canvas");
  c.width = WORLD_WIDTH;
  c.height = WORLD_HEIGHT;
  const ctx = c.getContext("2d");
  ctx.imageSmoothingEnabled = false;

  // Gramado base texturizado 16x16
  for (let y = 0; y < WORLD_HEIGHT; y += TILE) {
    for (let x = 0; x < WORLD_WIDTH; x += TILE) {
      const n = seeded(x * 31 + y * 17);
      ctx.fillStyle = n > 0.66 ? "#6aa847" : n > 0.33 ? "#629e40" : "#5a963a";
      ctx.fillRect(x, y, TILE, TILE);
      if (n > 0.78) {
        ctx.fillStyle = "#7cbd54";
        ctx.fillRect(x + 4, y + 5, 2, 3);
        ctx.fillRect(x + 7, y + 6, 2, 2);
      } else if (n < 0.14) {
        ctx.fillStyle = "#4e8732";
        ctx.fillRect(x + 9, y + 10, 3, 2);
      }
    }
  }

  // Moldura de floresta/cerca ao redor do mapa inteiro
  ctx.fillStyle = "#3f6e2b";
  ctx.fillRect(0, 0, WORLD_WIDTH, 38);
  ctx.fillRect(0, WORLD_HEIGHT - 38, WORLD_WIDTH, 38);
  ctx.fillRect(0, 0, 38, WORLD_HEIGHT);
  ctx.fillRect(WORLD_WIDTH - 38, 0, 38, WORLD_HEIGHT);

  // Cerca de madeira externa
  ctx.fillStyle = "#7a4c2a";
  for (let x = 38; x < WORLD_WIDTH - 38; x += 16) {
    ctx.fillRect(x, 34, 4, 10);
    ctx.fillRect(x, WORLD_HEIGHT - 44, 4, 10);
  }
  ctx.fillRect(38, 37, WORLD_WIDTH - 76, 3);
  ctx.fillRect(38, WORLD_HEIGHT - 41, WORLD_WIDTH - 76, 3);

  // Caminhos principais conectando todo o mundo
  drawDirtPath(ctx, 80, 520, 1420, 44);   // Avenida central Leste-Oeste
  drawDirtPath(ctx, 770, 195, 48, 860);   // Avenida Norte-Sul central
  drawDirtPath(ctx, 185, 195, 1290, 34);  // Trilha do Terraço Norte
  drawDirtPath(ctx, 240, 950, 1180, 40);  // Trilha do Terraço Sul
  drawDirtPath(ctx, 240, 520, 44, 470);   // Ramo Oeste (Consultório -> Parque -> Bosque)
  drawDirtPath(ctx, 1345, 520, 44, 470);  // Ramo Leste (Banho -> Escovação -> Lagoa)

  // Penhascos entre terraços
  drawCliffBand(ctx, 346);
  drawCliffBand(ctx, 776);

  // Escadarias
  STAIRS.forEach(s => drawStairs(ctx, s));

  // Lagoa das Tartarugas (Sudeste)
  ctx.fillStyle = "#786752";
  ctx.beginPath();
  ctx.ellipse(1415, 975, 92, 66, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#2f7cb8";
  ctx.beginPath();
  ctx.ellipse(1415, 975, 84, 58, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#48a1db";
  ctx.beginPath();
  ctx.ellipse(1410, 970, 68, 44, 0, 0, Math.PI * 2);
  ctx.fill();

  // Canteiros da Horta de Petiscos (Norte)
  for (let i = 0; i < 3; i++) {
    const bx = 420 + i * 58;
    ctx.fillStyle = "#6e4627";
    ctx.fillRect(bx, 145, 46, 26);
    ctx.fillStyle = "#4c321d";
    ctx.fillRect(bx + 3, 148, 40, 20);
    ctx.fillStyle = "#69b84f";
    for (let cx = bx + 7; cx < bx + 38; cx += 10) {
      ctx.fillRect(cx, 152, 6, 6);
      ctx.fillStyle = i === 0 ? "#e87e38" : i === 1 ? "#e85467" : "#f0d459";
      ctx.fillRect(cx + 2, 153, 3, 3);
      ctx.fillStyle = "#69b84f";
    }
  }

  // Pavimento dourado no Santuário (Nível 15)
  ctx.fillStyle = "#d9b45b";
  ctx.fillRect(1425, 165, 90, 90);
  ctx.fillStyle = "#f2d685";
  ctx.fillRect(1432, 172, 76, 76);

  // Flores silvestres e pedrinhas espalhadas
  const flowerColors = ["#f5e36c", "#f28599", "#94d2f7", "#ffffff"];
  for (let i = 0; i < 180; i++) {
    const fx = 55 + Math.floor(seeded(i * 13) * (WORLD_WIDTH - 110));
    const fy = 55 + Math.floor(seeded(i * 29) * (WORLD_HEIGHT - 110));
    if (Math.abs(fy - 358) < 22 || Math.abs(fy - 788) < 22) continue;
    if (i % 4 === 0) {
      ctx.fillStyle = "#7c858e";
      ctx.fillRect(fx, fy, 4, 3);
      ctx.fillStyle = "#a3adb8";
      ctx.fillRect(fx, fy, 2, 2);
    } else {
      ctx.fillStyle = "#3f752b";
      ctx.fillRect(fx, fy + 2, 3, 2);
      ctx.fillStyle = flowerColors[i % flowerColors.length];
      ctx.fillRect(fx, fy, 3, 3);
    }
  }

  return c;
}

// ---------- DESENHO DE ELEMENTOS 2.5D ORDENADOS POR Y ----------

function drawStardewTree(ctx, t) {
  const { x, y, type } = t;
  // Sombra
  ctx.fillStyle = "rgba(22, 36, 18, 0.28)";
  ctx.beginPath();
  ctx.ellipse(x, y + 3, 15, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Tronco
  ctx.fillStyle = "#3b2313";
  ctx.fillRect(x - 5, y - 14, 10, 18);
  ctx.fillStyle = "#7a4a28";
  ctx.fillRect(x - 4, y - 13, 8, 16);
  ctx.fillStyle = "#9c6238";
  ctx.fillRect(x - 3, y - 13, 3, 15);

  if (type === "pine") {
    const layers = [
      { dy: -16, w: 30, h: 16, c1: "#1f4d28", c2: "#2e6b36", c3: "#488f4c" },
      { dy: -27, w: 24, h: 15, c1: "#23572c", c2: "#357a3d", c3: "#54a156" },
      { dy: -37, w: 16, h: 13, c1: "#2a6332", c2: "#408c47", c3: "#68b863" }
    ];
    for (const l of layers) {
      ctx.fillStyle = l.c1;
      ctx.beginPath();
      ctx.moveTo(x - l.w / 2, y + l.dy);
      ctx.lineTo(x, y + l.dy - l.h);
      ctx.lineTo(x + l.w / 2, y + l.dy);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = l.c2;
      ctx.beginPath();
      ctx.moveTo(x - l.w / 2 + 3, y + l.dy - 2);
      ctx.lineTo(x, y + l.dy - l.h + 1);
      ctx.lineTo(x + l.w / 2 - 4, y + l.dy - 2);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = l.c3;
      ctx.fillRect(x - 2, y + l.dy - l.h + 4, 3, 5);
    }
  } else {
    ctx.fillStyle = "#1f4a24";
    ctx.beginPath(); ctx.arc(x, y - 24, 17, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#347838";
    ctx.beginPath(); ctx.arc(x, y - 25, 15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#4fa148";
    ctx.beginPath(); ctx.arc(x - 4, y - 28, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#76c45a";
    ctx.fillRect(x - 7, y - 33, 5, 4);
    ctx.fillRect(x + 2, y - 27, 4, 3);
  }
}

function drawStardewBuilding(ctx, b, time) {
  const { x, y, w, h, roof, roofHi, wall, trim, label, chimney } = b;
  const roofH = Math.round(h * 0.48);
  const bodyY = y + roofH - 4;
  const bodyH = h - roofH + 4;

  // Sombra no chão
  ctx.fillStyle = "rgba(20, 32, 18, 0.28)";
  ctx.fillRect(x - 4, y + h - 4, w + 8, 10);

  // Varanda de madeira
  ctx.fillStyle = "#6b4123";
  ctx.fillRect(x + 6, y + h - 6, w - 12, 10);
  ctx.fillStyle = "#9e653a";
  ctx.fillRect(x + 8, y + h - 5, w - 16, 7);

  // Parede principal com ripas
  ctx.fillStyle = trim;
  ctx.fillRect(x, bodyY, w, bodyH);
  ctx.fillStyle = wall;
  ctx.fillRect(x + 3, bodyY + 2, w - 6, bodyH - 5);
  ctx.fillStyle = "rgba(0,0,0,0.08)";
  for (let py = bodyY + 6; py < bodyY + bodyH - 6; py += 6) {
    ctx.fillRect(x + 3, py, w - 6, 1);
  }

  // Porta central
  const dx = Math.round(x + w / 2 - 10);
  const dy = y + h - 30;
  ctx.fillStyle = "#4d2b16";
  ctx.fillRect(dx, dy, 20, 26);
  ctx.fillStyle = "#7c4724";
  ctx.fillRect(dx + 2, dy + 2, 16, 23);
  ctx.fillStyle = "#e8c456";
  ctx.fillRect(dx + 14, dy + 13, 2, 3);

  // Janelas com floreira
  for (const wx of [x + 14, x + w - 32]) {
    const wy = bodyY + 10;
    ctx.fillStyle = "#4d2b16";
    ctx.fillRect(wx, wy, 18, 16);
    ctx.fillStyle = "#8fd4f0";
    ctx.fillRect(wx + 2, wy + 2, 14, 12);
    ctx.fillStyle = "#ffffffaa";
    ctx.fillRect(wx + 3, wy + 3, 4, 4);
    ctx.fillStyle = "#4d2b16";
    ctx.fillRect(wx + 8, wy + 2, 2, 12);
    ctx.fillRect(wx + 2, wy + 7, 14, 2);
    // Floreira
    ctx.fillStyle = "#6e4223";
    ctx.fillRect(wx - 1, wy + 15, 20, 5);
    ctx.fillStyle = "#4e9443";
    ctx.fillRect(wx + 1, wy + 13, 16, 3);
    ctx.fillStyle = "#f07189";
    ctx.fillRect(wx + 3, wy + 12, 3, 3);
    ctx.fillRect(wx + 11, wy + 12, 3, 3);
  }

  // Chaminé com fumaça animada
  if (chimney) {
    const cx = x + w - 26;
    ctx.fillStyle = "#5c4d49";
    ctx.fillRect(cx, y - 6, 14, 22);
    ctx.fillStyle = "#8a7670";
    ctx.fillRect(cx + 2, y - 4, 10, 18);
    ctx.fillStyle = "#3d3330";
    ctx.fillRect(cx - 1, y - 8, 16, 4);
    // Fumaça
    for (let i = 0; i < 3; i++) {
      const p = ((time * 0.6 + i * 0.33) % 1);
      const sy = y - 12 - p * 18;
      const sx = cx + 7 + Math.sin(time * 2 + i * 2) * 3;
      ctx.fillStyle = `rgba(255,250,240,${(1 - p) * 0.55})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 3 + p * 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Telhado em telhas
  ctx.fillStyle = "#2b1c14";
  ctx.fillRect(x - 5, y + 3, w + 10, roofH);
  ctx.fillStyle = roof;
  ctx.fillRect(x - 3, y + 5, w + 6, roofH - 4);
  ctx.fillStyle = roofHi;
  for (let ry = y + 7; ry < y + roofH - 2; ry += 7) {
    ctx.fillRect(x - 1, ry, w + 2, 2);
  }
  // Placa de nome
  ctx.fillStyle = "#472c18";
  ctx.fillRect(x + w / 2 - 42, y + 11, 84, 13);
  ctx.fillStyle = "#f2dfb3";
  ctx.fillRect(x + w / 2 - 40, y + 12, 80, 11);
  ctx.fillStyle = "#3b2313";
  ctx.font = "bold 7px monospace";
  ctx.textAlign = "center";
  ctx.fillText(label, x + w / 2, y + 20);
  ctx.textAlign = "left";
}

function createWorld(canvas) {
  const screen = canvas.getContext("2d");
  const pixelCanvas = document.createElement("canvas");
  pixelCanvas.width = VIEW_W;
  pixelCanvas.height = VIEW_H;
  const ctx = pixelCanvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;

  const terrainCanvas = buildTerrainCanvas();
  const world = {
    near: null,
    location: "Pátio Central & Recepção",
    camX: 560,
    camY: 430,
    particles: [],
    butterflies: Array.from({ length: 12 }, (_, i) => ({
      x: 120 + i * 115,
      y: 120 + (i * 83) % 900,
      phase: i * 1.4,
      color: ["#ffe27a", "#f598b4", "#9ee3ff"][i % 3]
    }))
  };

  function getAreaAt(x, y) {
    return MAP_AREAS.find(a => x >= a.x && x <= a.x + a.w && y >= a.y && y <= a.y + a.h);
  }

  function isPointWalkable(x, y, level) {
    if (x < 46 || x > WORLD_WIDTH - 46 || y < 46 || y > WORLD_HEIGHT - 46) {
      return { ok: false, lockedArea: null };
    }
    const area = getAreaAt(x, y);
    if (area && area.unlockLevel > level) {
      return { ok: false, lockedArea: area };
    }
    // Penhascos (y 346..372 e 776..802) só permitem passagem pelas escadas desbloqueadas
    if (y >= 344 && y <= 372) {
      const stair = STAIRS.find(s => s.y < 500 && x >= s.x + 2 && x <= s.x + s.w - 2);
      if (!stair) return { ok: false, lockedArea: null };
      if (level < stair.minLevel) return { ok: false, lockedArea: MAP_AREAS.find(a => a.unlockLevel === stair.minLevel) || null };
    }
    if (y >= 774 && y <= 802) {
      const stair = STAIRS.find(s => s.y > 500 && x >= s.x + 2 && x <= s.x + s.w - 2);
      if (!stair) return { ok: false, lockedArea: null };
      if (level < stair.minLevel) return { ok: false, lockedArea: MAP_AREAS.find(a => a.unlockLevel === stair.minLevel) || null };
    }
    // Colisão com a base dos prédios
    for (const b of BUILDINGS) {
      if (x >= b.x + 2 && x <= b.x + b.w - 2 && y >= b.y + 30 && y <= b.y + b.h - 4) {
        return { ok: false, lockedArea: null };
      }
    }
    // Colisão com a água da lagoa
    const dx = x - 1415, dy = y - 975;
    if ((dx * dx) / (76 * 76) + (dy * dy) / (50 * 50) < 1) {
      return { ok: false, lockedArea: null };
    }
    return { ok: true, lockedArea: null };
  }

  let lockedToastCooldown = 0;

  function movePlayer(state, dx, dy, dt, onBlockedArea) {
    const speed = 118 * dt;
    const p = state.player;
    if (dx === 0 && dy === 0) {
      p.moving = false;
      p.walkTime = 0;
      return;
    }
    const len = Math.hypot(dx, dy);
    const vx = (dx / len) * speed;
    const vy = (dy / len) * speed;
    p.facing = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up");
    p.moving = true;
    p.walkTime = (p.walkTime || 0) + dt * 8;

    const tryX = isPointWalkable(p.x + vx, p.y, state.level);
    if (tryX.ok) p.x += vx;
    else if (tryX.lockedArea && lockedToastCooldown <= 0) {
      lockedToastCooldown = 1.8;
      onBlockedArea?.(tryX.lockedArea);
    }

    const tryY = isPointWalkable(p.x, p.y + vy, state.level);
    if (tryY.ok) p.y += vy;
    else if (tryY.lockedArea && lockedToastCooldown <= 0) {
      lockedToastCooldown = 1.8;
      onBlockedArea?.(tryY.lockedArea);
    }
  }

  function nearest(state) {
    const targets = [
      ...STATIONS.filter(s => s.unlockLevel <= state.level).map(s => ({ ...s, type: "station" })),
      ...WORLD_PETS.filter(p => p.unlockLevel <= state.level).map(p => ({ ...p, type: "pet", label: p.name }))
    ];
    let found = null;
    let best = 36;
    for (const t of targets) {
      const d = Math.hypot(state.player.x - t.x, state.player.y - t.y);
      if (d < best) {
        best = d;
        found = t;
      }
    }
    return found;
  }

  function spawnCelebration(x, y, text) {
    world.particles.push({ x, y: y - 16, vy: -22, life: 1.4, maxLife: 1.4, text, color: "#ffe787" });
    for (let i = 0; i < 10; i++) {
      const a = (Math.PI * 2 * i) / 10;
      world.particles.push({
        x, y: y - 8,
        vx: Math.cos(a) * 28,
        vy: Math.sin(a) * 20 - 15,
        life: 0.9, maxLife: 0.9,
        color: ["#ff8da1", "#ffe478", "#9ef08d"][i % 3]
      });
    }
  }

  function drawMinimap(state, pendingPlaces) {
    const mw = 84, mh = 63;
    const mx = VIEW_W - mw - 6, my = 6;
    ctx.fillStyle = "rgba(18, 30, 24, 0.85)";
    ctx.fillRect(mx - 2, my - 2, mw + 4, mh + 4);
    ctx.strokeStyle = "#d9b775";
    ctx.lineWidth = 1;
    ctx.strokeRect(mx - 1.5, my - 1.5, mw + 3, mh + 3);

    const sx = mw / WORLD_WIDTH;
    const sy = mh / WORLD_HEIGHT;

    for (const a of MAP_AREAS) {
      const unlocked = a.unlockLevel <= state.level;
      ctx.fillStyle = unlocked ? "#5a9c48" : "#28382e";
      ctx.fillRect(mx + a.x * sx, my + a.y * sy, Math.max(2, a.w * sx - 0.5), Math.max(2, a.h * sy - 0.5));
    }

    // Pontos de missão ativos
    const pulse = Math.sin(performance.now() * 0.008) > 0;
    for (const st of STATIONS) {
      if (st.unlockLevel <= state.level && pendingPlaces.has(st.id)) {
        ctx.fillStyle = pulse ? "#ffe678" : "#f2a33c";
        ctx.fillRect(Math.round(mx + st.x * sx) - 1, Math.round(my + st.y * sy) - 1, 3, 3);
      }
    }

    // Posição do jogador
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(Math.round(mx + state.player.x * sx) - 1, Math.round(my + state.player.y * sy) - 1, 3, 3);
  }

  function render(state, dt = 0.016) {
    if (lockedToastCooldown > 0) lockedToastCooldown -= dt;
    const time = performance.now() * 0.001;

    // Câmera suave seguindo o jogador
    const targetX = Math.max(0, Math.min(WORLD_WIDTH - VIEW_W, state.player.x - VIEW_W / 2));
    const targetY = Math.max(0, Math.min(WORLD_HEIGHT - VIEW_H, state.player.y - VIEW_H / 2));
    world.camX += (targetX - world.camX) * 0.18;
    world.camY += (targetY - world.camY) * 0.18;
    const cx = Math.round(world.camX);
    const cy = Math.round(world.camY);

    ctx.clearRect(0, 0, VIEW_W, VIEW_H);
    ctx.drawImage(terrainCanvas, cx, cy, VIEW_W, VIEW_H, 0, 0, VIEW_W, VIEW_H);

    // Reflexos animados na Lagoa das Tartarugas
    ctx.save();
    ctx.translate(-cx, -cy);
    if (state.level >= 9) {
      ctx.fillStyle = "rgba(180, 235, 255, 0.55)";
      for (let i = 0; i < 4; i++) {
        const rx = 1380 + Math.sin(time * 1.4 + i * 2) * 28;
        const ry = 955 + i * 12;
        ctx.fillRect(rx, ry, 10, 2);
      }
    }

    const pendingTasks = state.tasks.filter(t => !t.done);
    const pendingPlaces = new Set(pendingTasks.map(t => t.place));

    world.near = nearest(state);

    // Lista de entidades ordenáveis por Y (2.5D painter's algorithm)
    const drawList = [];

    for (const b of BUILDINGS) {
      const area = MAP_AREAS.find(a => a.id === b.area);
      if (!area) continue;
      drawList.push({
        sortY: b.y + b.h,
        draw: () => drawStardewBuilding(ctx, b, time)
      });
    }

    for (const t of TREES) {
      drawList.push({
        sortY: t.y,
        draw: () => drawStardewTree(ctx, t)
      });
    }

    for (const st of STATIONS) {
      if (st.unlockLevel > state.level) continue;
      const hasTask = pendingPlaces.has(st.id);
      drawList.push({
        sortY: st.y + 6,
        draw: () => {
          ctx.fillStyle = "rgba(20, 32, 18, 0.28)";
          ctx.beginPath(); ctx.ellipse(st.x, st.y + 6, 9, 3, 0, 0, Math.PI * 2); ctx.fill();
          drawPixelSprite(ctx, getPropSprite(st.prop), st.x, st.y, 1);
          if (world.near && world.near.id === st.id) {
            ctx.strokeStyle = "#ffe58a";
            ctx.lineWidth = 1.5;
            ctx.beginPath(); ctx.arc(st.x, st.y, 16, 0, Math.PI * 2); ctx.stroke();
          }
          if (hasTask) {
            const bob = Math.sin(time * 5) * 2;
            ctx.fillStyle = "#3b2410";
            ctx.fillRect(st.x - 5, st.y - 22 + bob, 10, 11);
            ctx.fillStyle = "#ffd95e";
            ctx.fillRect(st.x - 4, st.y - 21 + bob, 8, 9);
            ctx.fillStyle = "#3b2410";
            ctx.font = "bold 8px monospace";
            ctx.textAlign = "center";
            ctx.fillText("!", st.x, st.y - 13 + bob);
            ctx.textAlign = "left";
          }
        }
      });
    }

    for (const pet of WORLD_PETS) {
      if (pet.unlockLevel > state.level) continue;
      const hasTask = pendingPlaces.has(pet.place);
      drawList.push({
        sortY: pet.y + 6,
        draw: () => {
          const hop = Math.sin(time * 3 + pet.x * 0.05) > 0.7 ? -1 : 0;
          ctx.fillStyle = "rgba(20, 32, 18, 0.3)";
          ctx.beginPath(); ctx.ellipse(pet.x, pet.y + 6, 7, 3, 0, 0, Math.PI * 2); ctx.fill();
          drawPixelSprite(ctx, getPetSprite(pet.sprite), pet.x, pet.y + hop, 1);
          if (world.near && world.near.id === pet.id) {
            ctx.strokeStyle = "#ffe58a";
            ctx.lineWidth = 1.5;
            ctx.beginPath(); ctx.arc(pet.x, pet.y, 14, 0, Math.PI * 2); ctx.stroke();
          }
          ctx.fillStyle = "rgba(24, 38, 28, 0.75)";
          ctx.fillRect(pet.x - 16, pet.y + 8, 32, 8);
          ctx.fillStyle = "#fff3d1";
          ctx.font = "bold 6px monospace";
          ctx.textAlign = "center";
          ctx.fillText(pet.name, pet.x, pet.y + 14);
          if (hasTask) {
            const bob = Math.sin(time * 5 + 1) * 2;
            ctx.fillStyle = "#ffd95e";
            ctx.fillRect(pet.x - 3, pet.y - 17 + bob, 6, 7);
            ctx.fillStyle = "#3b2410";
            ctx.font = "bold 7px monospace";
            ctx.fillText("!", pet.x, pet.y - 11 + bob);
          }
          ctx.textAlign = "left";
        }
      });
    }

    // Jogador
    const char = CHARACTERS.find(c => c.id === state.characterId) || CHARACTERS[0];
    const frames = getPlayerFrames(char.sprite);
    const p = state.player;
    const walkIdx = p.moving ? [1, 0, 2, 0][Math.floor(p.walkTime) % 4] : 0;
    let frameSprite = frames.down[walkIdx];
    let flipX = false;
    if (p.facing === "up") frameSprite = frames.up[walkIdx];
    else if (p.facing === "left") { frameSprite = frames.side[walkIdx]; flipX = true; }
    else if (p.facing === "right") { frameSprite = frames.side[walkIdx]; }

    drawList.push({
      sortY: p.y + 8,
      draw: () => {
        ctx.fillStyle = "rgba(20, 32, 18, 0.35)";
        ctx.beginPath(); ctx.ellipse(p.x, p.y + 8, 7, 3, 0, 0, Math.PI * 2); ctx.fill();
        drawPixelSprite(ctx, frameSprite, p.x, p.y, 1, flipX);
      }
    });

    drawList.sort((a, b) => a.sortY - b.sortY);
    for (const item of drawList) item.draw();

    // Borboletas animadas nas áreas desbloqueadas
    for (const bf of world.butterflies) {
      const bx = bf.x + Math.sin(time * 1.3 + bf.phase) * 18;
      const by = bf.y + Math.cos(time * 1.9 + bf.phase) * 10;
      const area = getAreaAt(bx, by);
      if (area && area.unlockLevel > state.level) continue;
      ctx.fillStyle = bf.color;
      const wing = Math.sin(time * 12 + bf.phase) > 0 ? 2 : 1;
      ctx.fillRect(Math.round(bx) - wing, Math.round(by), wing * 2 + 1, 2);
    }

    // Áreas bloqueadas: névoa suave + cerca de bloqueio + placa de nível
    for (const area of MAP_AREAS) {
      if (area.unlockLevel <= state.level) continue;
      ctx.fillStyle = "rgba(18, 30, 24, 0.56)";
      ctx.fillRect(area.x, area.y, area.w, area.h);
      ctx.strokeStyle = "#8a5a32";
      ctx.lineWidth = 2;
      ctx.strokeRect(area.x + 1, area.y + 1, area.w - 2, area.h - 2);

      // Placa no centro da área bloqueada
      const lx = Math.round(area.x + area.w / 2);
      const ly = Math.round(area.y + area.h / 2);
      ctx.fillStyle = "#3b2616";
      ctx.fillRect(lx - 58, ly - 15, 116, 30);
      ctx.fillStyle = "#f2dfb3";
      ctx.fillRect(lx - 56, ly - 13, 112, 26);
      ctx.fillStyle = "#3b2616";
      ctx.font = "bold 7px monospace";
      ctx.textAlign = "center";
      ctx.fillText(`BLOQUEADO · NÍVEL ${area.unlockLevel}`, lx, ly - 2);
      ctx.fillStyle = "#7a5330";
      ctx.font = "6px monospace";
      ctx.fillText(area.name.slice(0, 22), lx, ly + 8);
      ctx.textAlign = "left";
    }

    // Partículas de celebração
    for (let i = world.particles.length - 1; i >= 0; i--) {
      const pt = world.particles[i];
      pt.life -= dt;
      if (pt.life <= 0) { world.particles.splice(i, 1); continue; }
      pt.x += (pt.vx || 0) * dt;
      pt.y += (pt.vy || 0) * dt;
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      if (pt.text) {
        ctx.fillStyle = "#26180d";
        ctx.font = "bold 8px monospace";
        ctx.textAlign = "center";
        ctx.fillText(pt.text, pt.x + 1, pt.y + 1);
        ctx.fillStyle = pt.color;
        ctx.fillText(pt.text, pt.x, pt.y);
        ctx.textAlign = "left";
      } else {
        ctx.fillStyle = pt.color;
        ctx.fillRect(Math.round(pt.x), Math.round(pt.y), 3, 3);
      }
      ctx.globalAlpha = 1;
    }

    ctx.restore();

    // Banner de região atual + Minimapa
    const currentArea = getAreaAt(p.x, p.y);
    world.location = world.near
      ? (world.near.type === "pet" ? `${currentArea?.name || "Clínica"} · Paciente ${world.near.name}` : `${currentArea?.name || "Clínica"} · ${world.near.label}`)
      : (currentArea?.name || "Pátio da Clínica");

    ctx.fillStyle = "rgba(22, 36, 28, 0.82)";
    ctx.fillRect(6, 6, 152, 16);
    ctx.fillStyle = "#f7e8c1";
    ctx.font = "bold 7px monospace";
    ctx.fillText((currentArea?.name || "CLÍNICA VETLIFE").toUpperCase(), 11, 16);

    drawMinimap(state, pendingPlaces);

    screen.imageSmoothingEnabled = false;
    screen.clearRect(0, 0, canvas.width, canvas.height);
    screen.drawImage(pixelCanvas, 0, 0, canvas.width, canvas.height);
  }

  return {
    render,
    movePlayer,
    spawnCelebration,
    getNear: () => world.near,
    getLocation: () => world.location,
    worldWidth: WORLD_WIDTH,
    worldHeight: WORLD_HEIGHT
  };
}

VL.world = { STATIONS, WORLD_PETS, createWorld };
})();
