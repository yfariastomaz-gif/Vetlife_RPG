(() => {
const VL = (window.VetLife = window.VetLife || {});
const cache = new Map();

function makeCanvas(w, h) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  return { c, ctx };
}

function drawGrid(grid, palette, scale = 1) {
  const h = grid.length;
  const w = Math.max(...grid.map(r => r.length));
  const { c, ctx } = makeCanvas(w * scale, h * scale);
  for (let y = 0; y < h; y++) {
    const row = grid[y];
    for (let x = 0; x < w; x++) {
      const ch = row[x];
      if (ch === "." || ch === " ") continue;
      const color = palette[ch];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(x * scale, y * scale, scale, scale);
    }
  }
  return c;
}

// ---------- PALETAS E MATRIZES DOS PETS (14x14 / 16x14) ----------

const CAT_GRID = [
  "..o........o..",
  ".oPo......oPo.",
  ".oBBo....oBBo.",
  ".oBBBBooBBBBo.",
  "oBBBBBBBBBBBBo",
  "oBBWBBMMBBWBBo",
  "oBBEBBBBBBBEBo",
  "oBBBBNNNNBBBBo",
  ".oBBBBBBBBBBoo",
  "..oBBCCCCBBo..",
  "..oBBBBBBBBo..",
  "..oBBBBBBoBo..",
  "..oBoBBooBBo..",
  "...oo..oo.oo.."
];

const CAT_PALETTES = {
  cat_orange: { o: "#3b1d12", B: "#e57b25", M: "#f4a546", P: "#f5b59c", W: "#ffe5bd", E: "#24140d", N: "#cf4d3d", C: "#ffd384" },
  cat_gray:   { o: "#24242b", B: "#676b75", M: "#8a8f9b", P: "#e8a3b0", W: "#dce0e8", E: "#1c1c22", N: "#d98895", C: "#cfd4de" },
  cat_gold:   { o: "#3a2210", B: "#eeb148", M: "#fbd478", P: "#f6b79f", W: "#fff0be", E: "#2a160c", N: "#d96b4e", C: "#7d4ea8" },
  cat_cream:  { o: "#3d2f2b", B: "#f4e5d2", M: "#fff6ea", P: "#f7b5c1", W: "#ffffff", E: "#578cb8", N: "#e596a3", C: "#d7c3af" },
  cat_black:  { o: "#16151c", B: "#373644", M: "#504f63", P: "#746d86", W: "#504f63", E: "#f2c641", N: "#8f6f8a", C: "#272633" }
};

const DOG_SITTING_GRID = [
  "..oo......oo..",
  ".oBBo....oBBo.",
  "oBBBBooooBBBBo",
  "oBBoBBBBBBBoBo",
  "oBoBBEBBBEBoBo",
  ".ooBBBBBBBBoo.",
  "..oBBNNNNBBo..",
  "..oBBTTTTBBo..",
  "...oCCCCCCo...",
  "..oBBBBBBBBo..",
  "..oBBMMMMBBo..",
  "..oBBMMMMBBo..",
  "..oBoBBBBooBo.",
  "...oo.oo..oo.."
];

const DOG_UP_EARS_GRID = [
  "..oo......oo..",
  ".oBBo....oBBo.",
  ".oBPo....oBPo.",
  ".oBBooooooBBo.",
  ".oBBBBBBBBBBoo",
  ".oBBBEBBBEBBBo",
  ".oBBBBNNBBBBBo",
  "..oBBBTTBBBBo.",
  "...oCCCCCCo...",
  "..oBBBBBBBBo..",
  "..oBBMMMMBBo..",
  "..oBBMMMMBBo..",
  "..oBoBBBBooBo.",
  "...oo.oo..oo.."
];

const DOG_PALETTES = {
  dog_golden:   { o: "#3a1e10", B: "#cf832e", M: "#f0b454", P: "#e9a16b", E: "#221208", N: "#291a14", T: "#d94b45", C: "#4f75c9" },
  dog_husky:    { o: "#202229", B: "#4c515c", M: "#e4e7ed", P: "#d99ea7", E: "#17181f", N: "#1a1b22", T: "#e06d78", C: "#bd3e3e" },
  dog_floppy:   { o: "#3b1c0e", B: "#9d5a34", M: "#e2b274", P: "#c88652", E: "#22120a", N: "#26150f", T: "#db4d4b", C: "#cc3e3b" },
  dog_brown:    { o: "#2d160b", B: "#6e3d21", M: "#9d5d36", P: "#8a4d2a", E: "#1c0e06", N: "#1b100b", T: "#d64f49", C: "#4f7d47" },
  dog_shepherd: { o: "#351a0c", B: "#b86426", M: "#eca14b", P: "#e8a57a", E: "#211007", N: "#23140e", T: "#e2433f", C: "#a62e2e" }
};

const TURTLE_GRID = [
  "....oooooo....",
  "..ooSSSSSSoo..",
  ".oSSLLLLLLSSo.",
  ".oSLSSSSSSLSo.",
  "oSSLSSSSSSLSSo",
  "oSSSSSSSSSSSSo",
  "oDDDDDDDDDDDDooo",
  ".ooBBBBBBBBBoBBo",
  "..oBBBo.oBBBoBEo",
  "..oBBBo.oBBBoBBo",
  "..oooo...ooooooo"
];

const TURTLE_PALETTES = {
  turtle_purple: { o: "#231a30", S: "#8e5be0", L: "#b78cf7", D: "#5b3596", B: "#4ba64f", E: "#f2c641" },
  turtle_green:  { o: "#212817", S: "#448a3b", L: "#75bd54", D: "#2b5927", B: "#d1a86d", E: "#241910" }
};

const RABBIT_GRID = [
  "..oo......oo..",
  ".oBBo....oBBo.",
  ".oBPo....oBPo.",
  ".oBPo....oBPo.",
  "..oBooooooBo..",
  ".oBBBBBBBBBBo.",
  "oBBBEBBBBBEBB.",
  "oBBBBPNNPBBBBo",
  ".oBBBBBBBBBBo.",
  "..oBBMMMMBBo..",
  "..oBBMMMMBBo..",
  "..oBoBBBBooBo.",
  "...oo.oo..oo.."
];

const RABBIT_PALETTE = {
  o: "#45332d", B: "#f6efe2", M: "#ffffff", P: "#f4aebc", E: "#33221d", N: "#eb8b9d"
};

// ---------- PERSONAGENS HUMANOS ESTILO STARDEW (14x22) ----------

function buildHumanFrames(pal) {
  // Gera 3 frames (idle, walk1, walk2) para frente (down), costas (up) e lado (side)
  const down0 = [
    "....oooooo....",
    "...oHHHHHHo...",
    "..oHLLLLLLHo..",
    "..oHHSSSSHHo..",
    "..oHSEBBESHo..",
    "..oHSSSSSSHo..",
    "...oSSMMSSo...",
    "..ooCCCCCCoo..",
    ".oTTTTTTTTTTo.",
    ".oSTTTTTTTTSo.",
    ".oSTTTBBTTTSo.",
    "..oTTTTTTTTTo.",
    "...oPPPPPPPo..",
    "...oPPooPPPo..",
    "...oPPo.oPPo..",
    "...oFFo.oFFo..",
    "....oo...oo..."
  ];
  const down1 = [
    "....oooooo....",
    "...oHHHHHHo...",
    "..oHLLLLLLHo..",
    "..oHHSSSSHHo..",
    "..oHSEBBESHo..",
    "..oHSSSSSSHo..",
    "...oSSMMSSo...",
    "..ooCCCCCCoo..",
    ".oTTTTTTTTTTo.",
    "oSSTTTTTTTTSo.",
    ".oSTTTBBTTTSo.",
    "..oTTTTTTTTTo.",
    "...oPPPPPPPo..",
    "...oPPooPPPo..",
    "...oFFo.oPPo..",
    "....oo..oFFo..",
    ".........oo..."
  ];
  const down2 = [
    "....oooooo....",
    "...oHHHHHHo...",
    "..oHLLLLLLHo..",
    "..oHHSSSSHHo..",
    "..oHSEBBESHo..",
    "..oHSSSSSSHo..",
    "...oSSMMSSo...",
    "..ooCCCCCCoo..",
    ".oTTTTTTTTTTo.",
    ".oSTTTTTTTTSSo",
    ".oSTTTBBTTTSo.",
    "..oTTTTTTTTTo.",
    "...oPPPPPPPo..",
    "...oPPooPPPo..",
    "...oPPo.oFFo..",
    "...oFFo..oo...",
    "....oo........"
  ];

  const up0 = [
    "....oooooo....",
    "...oHHHHHHo...",
    "..oHLLLLLLHo..",
    "..oHHHHHHHHo..",
    "..oHHHHHHHHo..",
    "..oHHHHHHHHo..",
    "...oHHHHHHo...",
    "..ooCCCCCCoo..",
    ".oTTTTTTTTTTo.",
    ".oSTTTTTTTTSo.",
    ".oTTTTTTTTTSo.",
    "..oTTTTTTTTTo.",
    "...oPPPPPPPo..",
    "...oPPooPPPo..",
    "...oPPo.oPPo..",
    "...oFFo.oFFo..",
    "....oo...oo..."
  ];
  const up1 = [
    ...up0.slice(0, 14),
    "...oFFo.oPPo..",
    "....oo..oFFo..",
    ".........oo..."
  ];
  const up2 = [
    ...up0.slice(0, 14),
    "...oPPo.oFFo..",
    "...oFFo..oo...",
    "....oo........"
  ];

  const side0 = [
    "....oooooo....",
    "...oHHHHHHo...",
    "..oHLLLLHHHo..",
    "..oHHSSSSSHo..",
    "..oHHSESBSHo..",
    "..oHHSSSSSHo..",
    "...oHSSSSo....",
    "...oCCCCCCo...",
    "..oTTTTTTTTTo.",
    "..oTTTSTTTTTo.",
    "..oTTTSTTTTTo.",
    "...oTTTTTTTo..",
    "...oPPPPPPo...",
    "...oPPoPPPo...",
    "...oPPo.oPPo..",
    "...oFFo.oFFo..",
    "....oo...oo..."
  ];
  const side1 = [
    ...side0.slice(0, 14),
    "..oPPo...oPPo.",
    "..oFFo...oFFo.",
    "...oo.....oo.."
  ];
  const side2 = [
    ...side0.slice(0, 14),
    "....oPPooPPo..",
    "....oFFooFFo..",
    ".....oo..oo..."
  ];

  return {
    down: [drawGrid(down0, pal), drawGrid(down1, pal), drawGrid(down2, pal)],
    up:   [drawGrid(up0, pal),   drawGrid(up1, pal),   drawGrid(up2, pal)],
    side: [drawGrid(side0, pal), drawGrid(side1, pal), drawGrid(side2, pal)]
  };
}

const HUMAN_PALETTES = {
  // Mimi: inspirada na personagem da imagem 2 (cabelo cereja/rosa, laço azul, jaleco branco-azulado)
  mimi: {
    o: "#2c1722", H: "#b61c4c", L: "#e84a70", S: "#f5c7a3", E: "#1c1f2e", B: "#ffffff",
    M: "#de8a78", C: "#2d60c7", T: "#eef5ff", P: "#9cbbe8", F: "#304f99"
  },
  // Thor: inspirado no personagem da imagem 2 (cabelo castanho, terno/colete escuro elegante e gravata)
  thor: {
    o: "#211611", H: "#6f3d1f", L: "#9c5930", S: "#f1be96", E: "#2167a8", B: "#ffffff",
    M: "#9e5c36", C: "#78538a", T: "#322c2a", P: "#24201f", F: "#171413"
  },
  // Pipoca: estrategista com cabelo dourado e avental verde botânico
  pipoca: {
    o: "#2d2316", H: "#c99238", L: "#f0c665", S: "#f8cfb0", E: "#3a5a38", B: "#ffffff",
    M: "#d9927c", C: "#e8a545", T: "#4f8a4b", P: "#3f5363", F: "#5a3c28"
  }
};

// ---------- PROPS DE ESTAÇÃO EM PIXEL ART (16x16 / 20x20) ----------

const PROP_MATRICES = {
  food: {
    pal: { o: "#2c1a10", W: "#8c522d", L: "#b87444", K: "#c9742a", D: "#914d18", M: "#dcd5c5" },
    grid: [
      "................",
      "....oooooooo....",
      "..ooKKKKKKKKoo..",
      ".oKKDKKDKKDKKKo.",
      "oMMDDDDDDDDDDMMo",
      "oWMMMMMMMMMMMMWo",
      "oWWLLLLLLLLLLWWo",
      "oWWWWWWWWWWWWWWo",
      ".oWWWWWWWWWWWWo.",
      "..oooooooooooo.."
    ]
  },
  water: {
    pal: { o: "#222933", S: "#7b8794", L: "#aeb9c7", D: "#525c69", B: "#3c9be0", C: "#8ce0ff" },
    grid: [
      ".....oooooo.....",
      "....oSSSSSSo....",
      "....oSLLLLSo....",
      ".....oSSSSo.....",
      "..ooooBBBBoooo..",
      ".oSSLLCCCCLLSSo.",
      "oSSBBBBBBBBBBSSo",
      "oSDDDDDDDDDDDDSo",
      "oSSDDDDDDDDDDSSo",
      ".oSSSSSSSSSSSSo.",
      "..oooooooooooo.."
    ]
  },
  groom: {
    pal: { o: "#2c1d14", W: "#9c6239", L: "#c48454", P: "#e86e8a", B: "#6bc9e8", C: "#f7f3e8" },
    grid: [
      "......oooo......",
      "....ooPPPPoo....",
      "...oPPCCCCPPo...",
      "..ooBBBBBBBBo...",
      ".oWWLLLLLLLLWWo.",
      "oWWWWWWWWWWWWWWo",
      ".oWWWWWWWWWWWWo.",
      "..oWWo....oWWo..",
      "..oWWo....oWWo..",
      "..oWWo....oWWo..",
      "...oo......oo..."
    ]
  },
  yard: {
    pal: { o: "#2b1c12", W: "#8b542f", L: "#ba7949", G: "#4f9b49", Y: "#e8c448", R: "#d95043" },
    grid: [
      ".....oooooo.....",
      "....oYYYYYYo....",
      "...oYRRRRRRYo...",
      "....oYYYYYYo....",
      "......oWWo......",
      "..ooooWWWWoooo..",
      ".oLLLLLLLLLLLLo.",
      "..ooooWWWWoooo..",
      "......oWWo......",
      ".....oGGGGoo....",
      "....oooooooo...."
    ]
  },
  reception: {
    pal: { o: "#2b1c12", W: "#7b4827", L: "#ad6b3e", P: "#f7f1dc", T: "#5679b8", G: "#e8bd4c" },
    grid: [
      "....oooooooo....",
      "...oPPPPPPPPo...",
      "...oPTTTTTTPo...",
      "...oPPPPPPPPo...",
      ".ooWLLLLLLLLWoo.",
      "oWWWWGGGGGGWWWWo",
      "oWWWWWWWWWWWWWWo",
      "oWWLLLLLLLLLLWWo",
      "oWWWWWWWWWWWWWWo",
      ".oooooooooooooo."
    ]
  },
  consult: {
    pal: { o: "#22292f", M: "#d5e0e6", W: "#ffffff", R: "#d94545", B: "#4a82bd", S: "#7a8c99" },
    grid: [
      "....oooooooo....",
      "...oWWWWWWWWo...",
      "...oWWWRRWWWo...",
      "...oWWRRRRWWo...",
      "...oWWWRRWWWo...",
      ".ooMMMMMMMMMMoo.",
      "oSSBBBBBBBBBBSSo",
      "oSSSSSSSSSSSSSSo",
      ".oSSo......oSSo.",
      "..oo........oo.."
    ]
  },
  storage_box: {
    pal: { o: "#2b1a0e", W: "#9c6034", L: "#c98b55", D: "#6b3d1e", Y: "#e6b84c" },
    grid: [
      "..oooooooooooo..",
      ".oLLLLLLLLLLLLo.",
      "oLLDDDDDDDDDDLLo",
      "oWWYYYYYYYYYYWWo",
      "oWWWWWWWWWWWWWWo",
      "oWWDDDDDDDDDDWWo",
      "oWWWWWWWWWWWWWWo",
      "oDDDDDDDDDDDDDDo",
      ".oooooooooooooo."
    ]
  },
  herb_bed: {
    pal: { o: "#241d14", W: "#7d4d2c", D: "#523522", G: "#4ba147", L: "#88d65e", R: "#e85f77" },
    grid: [
      "..oooooooooooo..",
      ".oGGGGLLGGGGLLo.",
      "oGGLLRGGLLGGGRGo",
      "oWWDDDDDDDDDDWWo",
      "oWWDDDDDDDDDDWWo",
      "oWWWWWWWWWWWWWWo",
      ".oooooooooooooo."
    ]
  },
  cushion: {
    pal: { o: "#2b1b24", C: "#d9626b", L: "#f2969c", D: "#9e3b46", Y: "#f5d782" },
    grid: [
      "....oooooooo....",
      "..ooLLLLLLLLoo..",
      ".oLLCCCCCCCCLLo.",
      "oLCCYYYYYYYYCCLo",
      "oCCCCCCCCCCCCCDo",
      "oDDDDDDDDDDDDDDo",
      ".oooooooooooooo."
    ]
  }
};

function initSprites() {
  if (cache.size > 0) return;

  // Pets
  for (const [key, pal] of Object.entries(CAT_PALETTES)) {
    cache.set(key, drawGrid(CAT_GRID, pal));
  }
  cache.set("dog_golden", drawGrid(DOG_SITTING_GRID, DOG_PALETTES.dog_golden));
  cache.set("dog_floppy", drawGrid(DOG_SITTING_GRID, DOG_PALETTES.dog_floppy));
  cache.set("dog_brown", drawGrid(DOG_SITTING_GRID, DOG_PALETTES.dog_brown));
  cache.set("dog_husky", drawGrid(DOG_UP_EARS_GRID, DOG_PALETTES.dog_husky));
  cache.set("dog_shepherd", drawGrid(DOG_UP_EARS_GRID, DOG_PALETTES.dog_shepherd));
  cache.set("turtle_purple", drawGrid(TURTLE_GRID, TURTLE_PALETTES.turtle_purple));
  cache.set("turtle_green", drawGrid(TURTLE_GRID, TURTLE_PALETTES.turtle_green));
  cache.set("rabbit_cream", drawGrid(RABBIT_GRID, RABBIT_PALETTE));

  // Humanos
  for (const [id, pal] of Object.entries(HUMAN_PALETTES)) {
    cache.set(`player_${id}`, buildHumanFrames(pal));
  }

  // Props
  for (const [id, spec] of Object.entries(PROP_MATRICES)) {
    cache.set(`prop_${id}`, drawGrid(spec.grid, spec.pal));
  }
}

function getPetSprite(key) {
  initSprites();
  return cache.get(key) || cache.get("dog_golden");
}

function getPlayerFrames(characterId) {
  initSprites();
  return cache.get(`player_${characterId}`) || cache.get("player_mimi");
}

function getPropSprite(key) {
  initSprites();
  return cache.get(`prop_${key}`) || cache.get("prop_storage_box");
}

// Desenha um sprite pixelado centralizado em (x, y) no canvas do mundo
function drawPixelSprite(ctx, sprite, x, y, scale = 1, flipX = false) {
  if (!sprite) return;
  const w = sprite.width * scale;
  const h = sprite.height * scale;
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  if (flipX) ctx.scale(-1, 1);
  ctx.drawImage(sprite, Math.round(-w / 2), Math.round(-h / 2), w, h);
  ctx.restore();
}

// Gera DataURL ampliado (crisp pixel art) para usar na UI HTML (avatares, modais, etc.)
const urlCache = new Map();
function getCharacterPortraitURL(characterId, scale = 4) {
  const cacheKey = `portrait_${characterId}_${scale}`;
  if (urlCache.has(cacheKey)) return urlCache.get(cacheKey);
  const frames = getPlayerFrames(characterId);
  const sprite = frames.down[0];
  const { c, ctx } = makeCanvas(sprite.width * scale, sprite.height * scale);
  ctx.drawImage(sprite, 0, 0, c.width, c.height);
  const url = c.toDataURL();
  urlCache.set(cacheKey, url);
  return url;
}

function getPetPortraitURL(petKey, scale = 3) {
  const cacheKey = `pet_${petKey}_${scale}`;
  if (urlCache.has(cacheKey)) return urlCache.get(cacheKey);
  const sprite = getPetSprite(petKey);
  const { c, ctx } = makeCanvas(sprite.width * scale, sprite.height * scale);
  ctx.drawImage(sprite, 0, 0, c.width, c.height);
  const url = c.toDataURL();
  urlCache.set(cacheKey, url);
  return url;
}

VL.sprites = {
  getPetSprite,
  getPlayerFrames,
  getPropSprite,
  drawPixelSprite,
  getCharacterPortraitURL,
  getPetPortraitURL
};
})();
