(() => {
const VL = (window.VetLife = window.VetLife || {});
const { getPetSprite, getPropSprite, drawPixelSprite } = VL.sprites;

const W = 380;
const H = 220;

const TASK_TITLES = {
  bath:     ["Banho de Espuma", "Mova o mouse sobre o pet para ensaboar a lama e depois enxágue!"],
  groom:    ["Escovação Carinhosa", "Passe o mouse para frente e para trás sobre os nós para escovar."],
  clean:    ["Faxina na Clínica", "Mova o mouse sobre as pegadas e poeira para limpar todo o piso."],
  food:     ["Encher Comedouro", "Segure o botão do mouse na sacola para despejar ração até a faixa verde!"],
  water:    ["Trocar Bebedouro", "Segure o mouse no registro para encher o bebedouro até a marca ideal."],
  treat:    ["Receita de Petisco", "Arraste os 3 ingredientes saudáveis para a tigela (evite itens proibidos!)."],
  walk:     ["Passeio no Bosque", "Mova o mouse (ou ↑/↓) para desviar das poças e pegar 5 ossinhos!"],
  play:     ["Hora da Recreação", "Mova o mouse na horizontal para rebater a bolinha 5 vezes para o pet!"],
  comfort:  ["Carinho Suave", "Mova o mouse DEVAGAR sobre o pet para acalmá-lo sem assustar."],
  organize: ["Organizar Prateleira", "Arraste cada item até sua silhueta correspondente na estante."],
  prepare:  ["Preparar Sala Clínica", "Clique nos 4 elementos da sala (cortina, mesa, almofada e luz) para prepará-la."],
  records:  ["Conferir Prontuários", "Confira o paciente na ficha e clique/carimbe a pasta correspondente (3x)."],
  restock:  ["Repor Estoque na Esteira", "Arraste ou clique nas caixas da esteira para enviá-las à prateleira da mesma cor."],
  kit:      ["Kit de Curativo Simulado", "Arraste os materiais para a bandeja na ordem numérica 1 → 2 → 3 → 4."],
  agenda:   ["Organizar Agenda do Dia", "Arraste os 3 pacientes para os horários livres (verdes) na tabela."]
};

const PET_POOL = ["dog_golden", "cat_orange", "cat_gray", "rabbit_cream", "dog_floppy", "dog_husky"];

function runTaskMinigame(task, { openModal, closeModal, toast }, onSuccess) {
  const action = task.action || "organize";
  const [title, hint] = TASK_TITLES[action] || TASK_TITLES.organize;
  const petKey = PET_POOL[Math.abs((task.name || "").length) % PET_POOL.length];

  const html = `
    <div class="mini-game">
      <p>${hint}</p>
      <div class="mini-status" id="miniStatus">Preparando atividade...</div>
      <div class="mini-canvas-wrap">
        <canvas id="miniCanvas" width="${W}" height="${H}"></canvas>
      </div>
      <div class="mini-feedback" id="miniFeedback">Use o mouse dentro da cena acima!</div>
    </div>
  `;

  let alive = true;
  let rafId = 0;
  const cleanups = [];

  const cleanup = () => {
    if (!alive) return;
    alive = false;
    cancelAnimationFrame(rafId);
    cleanups.forEach(fn => { try { fn(); } catch {} });
  };

  openModal(title, html, [{ label: "Sair da atividade", secondary: true, onClick: cleanup }], "MINIGAME INTERATIVO", cleanup);

  const canvas = document.getElementById("miniCanvas");
  const statusEl = document.getElementById("miniStatus");
  const feedbackEl = document.getElementById("miniFeedback");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;

  const setStatus = txt => { if (statusEl) statusEl.textContent = txt; };
  const setFeedback = (txt, wrong = false) => {
    if (!feedbackEl) return;
    feedbackEl.textContent = txt;
    feedbackEl.classList.toggle("is-wrong", wrong);
  };

  const win = () => {
    if (!alive) return;
    setStatus("Concluído! 100%");
    setFeedback("Perfeito! Tarefa concluída com sucesso!");
    setTimeout(() => {
      cleanup();
      closeModal();
      toast("Minigame concluído! Tarefa registrada.");
      onSuccess();
    }, 480);
  };

  // Estado de ponteiro unificado
  const ptr = { x: W / 2, y: H / 2, prevX: W / 2, prevY: H / 2, down: false, justDown: false, justUp: false };
  const toLocal = e => {
    const r = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * W,
      y: ((e.clientY - r.top) / r.height) * H
    };
  };
  const onMove = e => { const p = toLocal(e); ptr.x = p.x; ptr.y = p.y; };
  const onDown = e => { const p = toLocal(e); ptr.x = p.x; ptr.y = p.y; ptr.down = true; ptr.justDown = true; canvas.setPointerCapture?.(e.pointerId); };
  const onUp = () => { ptr.down = false; ptr.justUp = true; };

  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerdown", onDown);
  window.addEventListener("pointerup", onUp);
  cleanups.push(() => {
    canvas.removeEventListener("pointermove", onMove);
    canvas.removeEventListener("pointerdown", onDown);
    window.removeEventListener("pointerup", onUp);
  });

  // Inicializador do minigame específico
  const game = buildGame(action, petKey, { ptr, setStatus, setFeedback, win, cleanups });

  let last = performance.now();
  function loop(now) {
    if (!alive) return;
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;

    ctx.clearRect(0, 0, W, H);
    game.update(dt, now * 0.001);
    game.draw(ctx, now * 0.001);

    ptr.prevX = ptr.x;
    ptr.prevY = ptr.y;
    ptr.justDown = false;
    ptr.justUp = false;
    rafId = requestAnimationFrame(loop);
  }
  rafId = requestAnimationFrame(loop);
}

function drawRoomBg(ctx, wallCol = "#f0dfb9", floorCol = "#c78e54") {
  ctx.fillStyle = wallCol;
  ctx.fillRect(0, 0, W, 130);
  ctx.fillStyle = "#b08254";
  ctx.fillRect(0, 126, W, 6);
  ctx.fillStyle = floorCol;
  ctx.fillRect(0, 132, W, H - 132);
  ctx.fillStyle = "rgba(0,0,0,0.08)";
  for (let y = 148; y < H; y += 18) ctx.fillRect(0, y, W, 2);
}

function stepParticles(list, dt) {
  for (let i = list.length - 1; i >= 0; i--) {
    const s = list[i];
    s.life -= dt;
    if (s.life <= 0) { list.splice(i, 1); continue; }
    s.x += (s.vx || 0) * dt;
    s.y += (s.vy || 0) * dt;
  }
}

function renderParticles(ctx, list) {
  for (const s of list) {
    ctx.globalAlpha = Math.max(0, s.life / s.max);
    ctx.fillStyle = s.color;
    if (s.circle) {
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r || 4, 0, Math.PI * 2); ctx.fill();
      if (s.rim) { ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1; ctx.stroke(); }
    } else {
      ctx.fillRect(s.x - 2, s.y - 2, 4, 4);
    }
    ctx.globalAlpha = 1;
  }
}

function buildGame(action, petKey, api) {
  const { ptr, setStatus, setFeedback, win, cleanups } = api;
  const particles = [];
  let finished = false;
  const finishOnce = () => { if (!finished) { finished = true; win(); } };

  // 1. BATH: Esfregar lama com mouse -> enxaguar espuma
  if (action === "bath") {
    let stage = "scrub"; // scrub -> rinse
    const spots = Array.from({ length: 14 }, (_, i) => ({
      x: 152 + Math.cos(i * 1.9) * 32 + (i % 3 - 1) * 10,
      y: 108 + Math.sin(i * 2.3) * 20,
      dirty: 1,
      foam: 0
    }));
    let rinseProgress = 0;
    setStatus("Etapa 1/2: Esfregue a espuma sobre a lama (0%)");

    return {
      update(dt) {
        const moveDist = Math.hypot(ptr.x - ptr.prevX, ptr.y - ptr.prevY);
        if (stage === "scrub" && moveDist > 1.5) {
          for (const s of spots) {
            if (Math.hypot(ptr.x - s.x, ptr.y - s.y) < 26 && s.dirty > 0) {
              s.dirty = Math.max(0, s.dirty - dt * 2.4);
              s.foam = Math.min(1, s.foam + dt * 2.5);
              if (Math.random() < 0.25) {
                particles.push({ x: s.x + (Math.random() - 0.5) * 14, y: s.y, vy: -24, life: 0.7, max: 0.7, r: 4, circle: true, rim: true, color: "#d4f5ff" });
              }
            }
          }
          const cleaned = spots.filter(s => s.dirty <= 0.05).length;
          setStatus(`Etapa 1/2: Esfregando lama (${Math.round((cleaned / spots.length) * 100)}%)`);
          if (cleaned === spots.length) {
            stage = "rinse";
            setFeedback("Ótimo! Agora passe o chuveiro para enxaguar a espuma!");
          }
        } else if (stage === "rinse") {
          if (Math.hypot(ptr.x - 190, ptr.y - 110) < 62) {
            rinseProgress = Math.min(100, rinseProgress + dt * 42);
            if (Math.random() < 0.65) {
              particles.push({ x: ptr.x + (Math.random() - 0.5) * 18, y: ptr.y + 8, vy: 95, life: 0.45, max: 0.45, color: "#6ecbff" });
            }
            setStatus(`Etapa 2/2: Enxaguando (${Math.round(rinseProgress)}%)`);
            if (rinseProgress >= 100) finishOnce();
          }
        }
        stepParticles(particles, dt);
      },
      draw(ctx, t) {
        drawRoomBg(ctx, "#d8eef5", "#7ea8b8");
        // Azulejos
        ctx.strokeStyle = "#b8dce8"; ctx.lineWidth = 1;
        for (let x = 0; x < W; x += 28) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 126); ctx.stroke(); }

        // Banheira traseira
        ctx.fillStyle = "#8a5632"; ctx.fillRect(108, 118, 164, 58);
        ctx.fillStyle = "#f2efe4"; ctx.fillRect(114, 122, 152, 50);

        // Pet animando dentro da banheira
        const bob = stage === "rinse" ? Math.sin(t * 14) * 2 : Math.sin(t * 3) * 1.5;
        drawPixelSprite(ctx, getPetSprite(petKey), 190, 110 + bob, 4);

        // Manchas de lama e espuma
        for (const s of spots) {
          if (s.dirty > 0.05) {
            ctx.fillStyle = `rgba(110, 68, 34, ${s.dirty * 0.88})`;
            ctx.beginPath(); ctx.arc(s.x, s.y, 9, 0, Math.PI * 2); ctx.fill();
          }
          const foamAlpha = stage === "rinse" ? s.foam * (1 - rinseProgress / 100) : s.foam;
          if (foamAlpha > 0.05) {
            ctx.fillStyle = `rgba(245, 252, 255, ${foamAlpha * 0.9})`;
            ctx.beginPath(); ctx.arc(s.x, s.y - 3, 8, 0, Math.PI * 2); ctx.fill();
          }
        }

        // Borda frontal da banheira
        ctx.fillStyle = "#dedad0"; ctx.fillRect(105, 134, 170, 14);
        ctx.fillStyle = "#ffffff"; ctx.fillRect(105, 134, 170, 5);

        // Partículas
        renderParticles(ctx, particles);

        // Cursor: Esponja ou Chuveirinho
        if (stage === "scrub") {
          ctx.fillStyle = "#f5d756"; ctx.fillRect(ptr.x - 14, ptr.y - 9, 28, 18);
          ctx.strokeStyle = "#8f6916"; ctx.lineWidth = 2; ctx.strokeRect(ptr.x - 14, ptr.y - 9, 28, 18);
          ctx.fillStyle = "#d4a82c"; ctx.fillRect(ptr.x - 7, ptr.y - 4, 4, 4); ctx.fillRect(ptr.x + 4, ptr.y + 1, 4, 4);
        } else {
          ctx.fillStyle = "#7b8d9e"; ctx.fillRect(ptr.x - 10, ptr.y - 10, 20, 10);
          ctx.fillStyle = "#b0c4d6"; ctx.fillRect(ptr.x - 13, ptr.y, 26, 6);
        }
      }
    };
  }

  // 2. GROOM: Escovar nós do pelo com movimento de vai-e-vem
  if (action === "groom") {
    const knots = Array.from({ length: 6 }, (_, i) => ({
      x: 155 + (i % 3) * 35,
      y: 95 + Math.floor(i / 3) * 34,
      hp: 100
    }));
    setStatus("Nós restantes: 6 / 6");
    return {
      update(dt) {
        const speed = Math.hypot(ptr.x - ptr.prevX, ptr.y - ptr.prevY);
        if (speed > 2) {
          for (const k of knots) {
            if (k.hp > 0 && Math.hypot(ptr.x - k.x, ptr.y - k.y) < 26) {
              k.hp = Math.max(0, k.hp - dt * 130);
              if (k.hp === 0) {
                for (let i = 0; i < 6; i++) {
                  particles.push({ x: k.x, y: k.y, vx: (Math.random() - 0.5) * 60, vy: -20 - Math.random() * 30, life: 0.6, max: 0.6, color: "#ffe775" });
                }
                setFeedback("Nó desfeito! Pelagem ficando macia!");
              }
            }
          }
          const left = knots.filter(k => k.hp > 0).length;
          setStatus(`Nós restantes: ${left} / 6`);
          if (left === 0) finishOnce();
        }
        stepParticles(particles, dt);
      },
      draw(ctx, t) {
        drawRoomBg(ctx, "#f5e3c6", "#b87c4b");
        ctx.fillStyle = "#704224"; ctx.fillRect(90, 145, 200, 18);
        drawPixelSprite(ctx, getPetSprite(petKey), 190, 112 + Math.sin(t * 2.5) * 1.5, 4.5);
        for (const k of knots) {
          if (k.hp <= 0) continue;
          ctx.strokeStyle = "#5c391e"; ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(k.x - 8, k.y); ctx.quadraticCurveTo(k.x, k.y - 8, k.x + 8, k.y);
          ctx.stroke();
        }
        renderParticles(ctx, particles);
        // Escova seguindo o mouse
        ctx.fillStyle = "#9c562c"; ctx.fillRect(ptr.x - 5, ptr.y + 4, 10, 18);
        ctx.fillStyle = "#e86e8a"; ctx.fillRect(ptr.x - 12, ptr.y - 10, 24, 15);
        ctx.fillStyle = "#f7f3e8";
        for (let bx = -9; bx <= 9; bx += 4) ctx.fillRect(ptr.x + bx, ptr.y - 8, 2, 10);
      }
    };
  }

  // 3. CLEAN: Varrer sujeiras com vassoura seguindo o mouse
  if (action === "clean") {
    const messes = Array.from({ length: 10 }, (_, i) => ({
      x: 55 + ((i * 73) % 270),
      y: 70 + ((i * 47) % 120),
      clean: 0
    }));
    setStatus("Sujeiras limpas: 0 / 10");
    return {
      update(dt) {
        const speed = Math.hypot(ptr.x - ptr.prevX, ptr.y - ptr.prevY);
        if (speed > 2) {
          for (const m of messes) {
            if (m.clean < 1 && Math.hypot(ptr.x - m.x, ptr.y - m.y) < 28) {
              m.clean = Math.min(1, m.clean + dt * 2.6);
              if (m.clean >= 1) {
                for (let i = 0; i < 5; i++) particles.push({ x: m.x, y: m.y, vx: (Math.random() - 0.5) * 50, vy: -25, life: 0.5, max: 0.5, color: "#fff5a8" });
              }
            }
          }
          const done = messes.filter(m => m.clean >= 1).length;
          setStatus(`Sujeiras limpas: ${done} / 10`);
          if (done === messes.length) finishOnce();
        }
        stepParticles(particles, dt);
      },
      draw(ctx) {
        drawRoomBg(ctx, "#e8dec3", "#c49b66");
        for (let x = 20; x < W; x += 36) for (let y = 132; y < H; y += 36) {
          ctx.strokeStyle = "rgba(0,0,0,0.06)"; ctx.strokeRect(x, y, 36, 36);
        }
        for (const m of messes) {
          if (m.clean >= 1) continue;
          ctx.globalAlpha = 1 - m.clean;
          ctx.fillStyle = "#6e4b2e";
          ctx.beginPath(); ctx.arc(m.x, m.y, 8, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(m.x - 6, m.y - 7, 3, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(m.x + 6, m.y - 7, 3, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(m.x, m.y - 10, 3, 0, Math.PI * 2); ctx.fill();
          ctx.globalAlpha = 1;
        }
        renderParticles(ctx, particles);
        // Vassoura
        ctx.fillStyle = "#8a5228"; ctx.fillRect(ptr.x - 2, ptr.y - 28, 4, 26);
        ctx.fillStyle = "#deb654"; ctx.fillRect(ptr.x - 13, ptr.y - 4, 26, 12);
        ctx.fillStyle = "#b58b33"; ctx.fillRect(ptr.x - 13, ptr.y + 4, 26, 4);
      }
    };
  }

  // 4. FOOD: Segurar para despejar ração na faixa verde
  if (action === "food") {
    let fill = 0;
    const pellets = [];
    let settledTimer = 0;
    setStatus("Segure o mouse na cena para despejar ração (Meta: 75% – 95%)");
    return {
      update(dt) {
        if (ptr.down && fill < 105) {
          fill += dt * 36;
          settledTimer = 0;
          if (Math.random() < 0.7) {
            pellets.push({ x: 185 + (Math.random() - 0.5) * 20, y: 45, vy: 110 });
          }
          setStatus(`Nível do pote: ${Math.min(100, Math.round(fill))}% (Meta: 75% – 95%)`);
          if (fill > 98) {
            fill = 0;
            setFeedback("Transbordou! Tente despejar com mais cuidado.", true);
          }
        } else if (!ptr.down && fill >= 75 && fill <= 95) {
          settledTimer += dt;
          setFeedback("Na medida exata! O paciente adorou!");
          if (settledTimer > 0.35) finishOnce();
        } else if (ptr.justUp && fill > 0 && fill < 75) {
          setFeedback("Ainda falta um pouco! Segure mais um instante.");
        }
        for (let i = pellets.length - 1; i >= 0; i--) {
          pellets[i].y += pellets[i].vy * dt;
          if (pellets[i].y > 152) pellets.splice(i, 1);
        }
      },
      draw(ctx, t) {
        drawRoomBg(ctx, "#f2e5c9", "#bf8752");
        drawPixelSprite(ctx, getPetSprite(petKey), 90, 146 + (fill >= 75 ? Math.sin(t * 14) * 3 : 0), 3.5);
        // Saco de ração no topo
        ctx.fillStyle = "#b55239"; ctx.fillRect(160, 12, 60, 38);
        ctx.fillStyle = "#e8c468"; ctx.fillRect(168, 20, 44, 18);
        // Grãos caindo
        ctx.fillStyle = "#8c4a1c";
        for (const p of pellets) ctx.fillRect(p.x, p.y, 4, 4);
        // Comedouro
        ctx.fillStyle = "#5c361e"; ctx.fillRect(138, 145, 104, 34);
        ctx.fillStyle = "#d9d2c3"; ctx.fillRect(142, 148, 96, 26);
        const hFill = Math.min(22, (fill / 100) * 22);
        ctx.fillStyle = "#b56428";
        ctx.fillRect(146, 172 - hFill, 88, hFill);
        // Medidor lateral
        ctx.fillStyle = "#24382c"; ctx.fillRect(320, 40, 22, 140);
        ctx.fillStyle = "#74b868"; ctx.fillRect(322, 40 + 140 * 0.05, 18, 140 * 0.20); // 75-95%
        ctx.fillStyle = "#f2c14e";
        const mh = Math.min(136, (fill / 100) * 136);
        ctx.fillRect(325, 178 - mh, 12, mh);
      }
    };
  }

  // 5. WATER: Encher bebedouro com torneira
  if (action === "water") {
    let level = 0;
    let holdOk = 0;
    const drops = [];
    setStatus("Segure o mouse sobre o registro para encher até a linha azul (75%–95%)");
    return {
      update(dt) {
        if (ptr.down && level < 105) {
          level += dt * 38;
          holdOk = 0;
          drops.push({ x: 190 + (Math.random() - 0.5) * 6, y: 66, vy: 130 });
          setStatus(`Água: ${Math.min(100, Math.round(level))}% (Meta: 75% – 95%)`);
          if (level > 97) {
            level = 0;
            setFeedback("Água demais! Recomeçando com cuidado.", true);
          }
        } else if (!ptr.down && level >= 75 && level <= 95) {
          holdOk += dt;
          setFeedback("Água fresquinha na medida certa!");
          if (holdOk > 0.35) finishOnce();
        }
        for (let i = drops.length - 1; i >= 0; i--) {
          drops[i].y += drops[i].vy * dt;
          if (drops[i].y > 160) drops.splice(i, 1);
        }
      },
      draw(ctx, t) {
        drawRoomBg(ctx, "#d8ede8", "#89ab9c");
        // Torneira
        ctx.fillStyle = "#6c7a89"; ctx.fillRect(140, 30, 56, 16); ctx.fillRect(182, 46, 16, 18);
        ctx.fillStyle = ptr.down ? "#57b56b" : "#d95b5b"; ctx.fillRect(156, 16, 24, 12);
        // Gotas
        ctx.fillStyle = "#48b6f5";
        for (const d of drops) ctx.fillRect(d.x, d.y, 4, 8);
        // Tanque/Bebedouro
        ctx.fillStyle = "#5c6b78"; ctx.fillRect(130, 110, 120, 74);
        ctx.fillStyle = "#dcebf2"; ctx.fillRect(136, 116, 108, 62);
        const wh = Math.min(60, (level / 100) * 60);
        ctx.fillStyle = "#3ba4e8"; ctx.fillRect(136, 178 - wh, 108, wh);
        ctx.fillStyle = "#8ce0ff";
        if (wh > 4) ctx.fillRect(136 + Math.sin(t * 8) * 3, 178 - wh, 104, 4);
        // Linha alvo
        ctx.strokeStyle = "#2b7a4b"; ctx.lineWidth = 2; ctx.setLineDash([4, 3]);
        ctx.beginPath(); ctx.moveTo(132, 126); ctx.lineTo(248, 126); ctx.stroke();
        ctx.setLineDash([]);
      }
    };
  }

  // 6. TREAT: Arrastar 3 ingredientes saudáveis para a tigela
  if (action === "treat") {
    const items = [
      { name: "Cenoura", good: true,  color: "#eb7b2d", x: 58,  y: 62, done: false },
      { name: "Chocolate", good: false, color: "#522f1c", x: 146, y: 62, done: false },
      { name: "Maçã",    good: true,  color: "#d94343", x: 234, y: 62, done: false },
      { name: "Frango",  good: true,  color: "#e6b87d", x: 322, y: 62, done: false },
      { name: "Sabão",   good: false, color: "#7ec4e8", x: 96,  y: 112, done: false }
    ];
    let dragging = null;
    let count = 0;
    setStatus("Ingredientes saudáveis na tigela: 0 / 3");
    return {
      update(dt) {
        if (ptr.justDown) {
          dragging = items.find(it => !it.done && Math.hypot(ptr.x - it.x, ptr.y - it.y) < 22) || null;
        }
        if (dragging && ptr.down) {
          dragging.x = ptr.x;
          dragging.y = ptr.y;
        }
        if (dragging && ptr.justUp) {
          if (Math.hypot(dragging.x - 190, dragging.y - 165) < 48) {
            if (dragging.good) {
              dragging.done = true;
              count++;
              setStatus(`Ingredientes saudáveis na tigela: ${count} / 3`);
              setFeedback(`${dragging.name} adicionado!`);
              for (let i = 0; i < 6; i++) particles.push({ x: 190, y: 155, vx: (Math.random() - 0.5) * 50, vy: -30, life: 0.6, max: 0.6, color: "#a5e878" });
              if (count >= 3) finishOnce();
            } else {
              dragging.x = 146; dragging.y = 62;
              setFeedback(`${dragging.name} faz mal ao pet! Use apenas itens saudáveis.`, true);
            }
          }
          dragging = null;
        }
        stepParticles(particles, dt);
      },
      draw(ctx) {
        drawRoomBg(ctx, "#f5e3be", "#9e683b");
        // Tigela no centro inferior
        ctx.fillStyle = "#b5523b"; ctx.fillRect(142, 150, 96, 38);
        ctx.fillStyle = "#e07b5e"; ctx.fillRect(148, 154, 84, 14);
        ctx.fillStyle = "#fff5e0"; ctx.font = "bold 10px monospace"; ctx.textAlign = "center";
        ctx.fillText("TIGELA", 190, 178);
        for (const it of items) {
          if (it.done) continue;
          ctx.fillStyle = "#fff8e8"; ctx.fillRect(it.x - 28, it.y - 16, 56, 32);
          ctx.strokeStyle = "#6e4b2b"; ctx.lineWidth = 2; ctx.strokeRect(it.x - 28, it.y - 16, 56, 32);
          ctx.fillStyle = it.color; ctx.beginPath(); ctx.arc(it.x, it.y - 4, 7, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#362516"; ctx.font = "bold 8px sans-serif"; ctx.fillText(it.name, it.x, it.y + 12);
        }
        ctx.textAlign = "left";
        renderParticles(ctx, particles);
      }
    };
  }

  // 7. WALK: Runner animado desviando de obstáculos e pegando 5 ossos
  if (action === "walk") {
    const lanes = [78, 128, 178];
    let lane = 1;
    let dogY = lanes[1];
    let bones = 0;
    let spawnTimer = 0.4;
    const objs = [];
    const onKey = e => {
      if (e.key === "ArrowUp" || e.key.toLowerCase() === "w") lane = Math.max(0, lane - 1);
      if (e.key === "ArrowDown" || e.key.toLowerCase() === "s") lane = Math.min(2, lane + 1);
    };
    window.addEventListener("keydown", onKey);
    cleanups.push(() => window.removeEventListener("keydown", onKey));
    setStatus("Ossinhos coletados: 0 / 5");

    return {
      update(dt) {
        // Também aceita mouse Y dentro do canvas
        if (ptr.y > 40 && ptr.y < H - 10) {
          lane = ptr.y < 103 ? 0 : ptr.y < 153 ? 1 : 2;
        }
        dogY += (lanes[lane] - dogY) * 0.25;
        spawnTimer -= dt;
        if (spawnTimer <= 0) {
          spawnTimer = 0.78;
          const isBone = Math.random() < 0.52;
          objs.push({ x: W + 20, lane: Math.floor(Math.random() * 3), type: isBone ? "bone" : "puddle" });
        }
        for (let i = objs.length - 1; i >= 0; i--) {
          const o = objs[i];
          o.x -= 155 * dt;
          if (Math.abs(o.x - 75) < 22 && Math.abs(lanes[o.lane] - dogY) < 22) {
            if (o.type === "bone") {
              bones++;
              setStatus(`Ossinhos coletados: ${bones} / 5`);
              setFeedback("Boa! Mais um ossinho no passeio!");
              objs.splice(i, 1);
              if (bones >= 5) finishOnce();
            } else {
              bones = Math.max(0, bones - 1);
              setStatus(`Ossinhos coletados: ${bones} / 5`);
              setFeedback("Ops! Pisou na poça de lama!", true);
              objs.splice(i, 1);
            }
            continue;
          }
          if (o.x < -30) objs.splice(i, 1);
        }
      },
      draw(ctx, t) {
        // Céu e trilha rolando
        ctx.fillStyle = "#87c976"; ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = "#d9a96c"; ctx.fillRect(0, 56, W, 146);
        ctx.fillStyle = "#b58248";
        for (let i = 0; i < 8; i++) {
          const px = ((i * 60 - t * 140) % (W + 60) + W + 60) % (W + 60) - 30;
          ctx.fillRect(px, 102, 24, 3);
          ctx.fillRect(px + 20, 152, 24, 3);
        }
        for (const o of objs) {
          const oy = lanes[o.lane];
          if (o.type === "bone") {
            ctx.fillStyle = "#fff7e0"; ctx.fillRect(o.x - 10, oy - 4, 20, 8);
            ctx.beginPath(); ctx.arc(o.x - 10, oy - 4, 4, 0, Math.PI * 2); ctx.arc(o.x - 10, oy + 4, 4, 0, Math.PI * 2);
            ctx.arc(o.x + 10, oy - 4, 4, 0, Math.PI * 2); ctx.arc(o.x + 10, oy + 4, 4, 0, Math.PI * 2); ctx.fill();
          } else {
            ctx.fillStyle = "#5c3d22";
            ctx.beginPath(); ctx.ellipse(o.x, oy + 4, 15, 8, 0, 0, Math.PI * 2); ctx.fill();
          }
        }
        const hop = Math.abs(Math.sin(t * 14)) * -5;
        drawPixelSprite(ctx, getPetSprite("dog_golden"), 75, dogY + hop, 2.6);
      }
    };
  }

  // 8. PLAY: Rebater a bolinha para o pet com o mouse
  if (action === "play") {
    let hits = 0;
    let ball = { x: W / 2, y: 100, vx: 115, vy: 120 };
    let petX = W / 2;
    setStatus("Rebatidas para o pet: 0 / 5");
    return {
      update(dt, t) {
        petX = W / 2 + Math.sin(t * 1.8) * 110;
        ball.x += ball.vx * dt;
        ball.y += ball.vy * dt;
        if (ball.x < 12 || ball.x > W - 12) ball.vx *= -1;
        if (ball.y < 38) {
          ball.vy = Math.abs(ball.vy);
        }
        // Colisão com a raquete/mão do jogador (y = 190)
        if (ball.vy > 0 && ball.y >= 182 && ball.y <= 198 && Math.abs(ball.x - ptr.x) < 42) {
          ball.vy = -Math.abs(ball.vy) - 4;
          ball.vx += (ball.x - ptr.x) * 2.5;
          hits++;
          setStatus(`Rebatidas para o pet: ${hits} / 5`);
          setFeedback("Boa jogada! O pet adorou!");
          if (hits >= 5) finishOnce();
        }
        if (ball.y > H + 15) {
          ball = { x: W / 2, y: 80, vx: 100, vy: 115 };
          setFeedback("A bolinha escapou! Pegue ela com o mouse!", true);
        }
      },
      draw(ctx, t) {
        ctx.fillStyle = "#6ca84d"; ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = "#85c263"; ctx.fillRect(16, 16, W - 32, H - 32);
        drawPixelSprite(ctx, getPetSprite(petKey), petX, 38 + Math.abs(Math.sin(t * 6)) * -4, 2.5);
        // Bola
        ctx.fillStyle = "#f0d443"; ctx.beginPath(); ctx.arc(ball.x, ball.y, 9, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#5c4a12"; ctx.lineWidth = 2; ctx.stroke();
        // Barra do jogador
        const px = Math.max(40, Math.min(W - 40, ptr.x));
        ctx.fillStyle = "#4d78b5"; ctx.fillRect(px - 36, 188, 72, 12);
        ctx.fillStyle = "#89b7f5"; ctx.fillRect(px - 34, 189, 68, 5);
      }
    };
  }

  // 9. COMFORT: Carinho suave (movimento lento!)
  if (action === "comfort") {
    let calm = 0;
    setStatus("Calma do paciente: 0%");
    return {
      update(dt) {
        const speed = Math.hypot(ptr.x - ptr.prevX, ptr.y - ptr.prevY) / Math.max(dt, 0.01);
        const near = Math.hypot(ptr.x - 190, ptr.y - 115) < 58;
        if (near && speed > 10 && speed < 260) {
          calm = Math.min(100, calm + dt * 36);
          if (Math.random() < 0.22) particles.push({ x: 190 + (Math.random() - 0.5) * 40, y: 92, vy: -26, life: 0.8, max: 0.8, color: "#ff6b8b" });
          setStatus(`Calma do paciente: ${Math.round(calm)}%`);
          setFeedback("Que carinho gostoso! Continue devagar...");
          if (calm >= 100) finishOnce();
        } else if (near && speed >= 260) {
          setFeedback("Muito rápido! Faça carinho bem devagar!", true);
        }
        stepParticles(particles, dt);
      },
      draw(ctx, t) {
        drawRoomBg(ctx, "#f0dfc4", "#9e6b40");
        drawPixelSprite(ctx, getPropSprite("cushion"), 190, 145, 5);
        drawPixelSprite(ctx, getPetSprite(petKey), 190, 114 + Math.sin(t * 2) * 1.5, 4);
        renderParticles(ctx, particles);
        // Barra de calma
        ctx.fillStyle = "#33251a"; ctx.fillRect(60, 22, 260, 16);
        ctx.fillStyle = "#f2748b"; ctx.fillRect(62, 24, (calm / 100) * 256, 12);
      }
    };
  }

  // 10. ORGANIZE: Arrastar itens para suas silhuetas na prateleira
  if (action === "organize") {
    const slots = [
      { label: "Toalha",   color: "#73b5e8", x: 75,  y: 66, filled: false },
      { label: "Escova",   color: "#e87690", x: 152, y: 66, filled: false },
      { label: "Sabão",    color: "#98d977", x: 229, y: 66, filled: false },
      { label: "Spray",    color: "#f2c35e", x: 306, y: 66, filled: false }
    ];
    const items = slots.map((s, i) => ({ ...s, x: 305 - i * 76, y: 172, homeX: 305 - i * 76, homeY: 172, slotIdx: i }));
    let drag = null;
    let count = 0;
    setStatus("Itens organizados: 0 / 4");
    return {
      update() {
        if (ptr.justDown) drag = items.find(it => !slots[it.slotIdx].filled && Math.hypot(ptr.x - it.x, ptr.y - it.y) < 22) || null;
        if (drag && ptr.down) { drag.x = ptr.x; drag.y = ptr.y; }
        if (drag && ptr.justUp) {
          const target = slots[drag.slotIdx];
          if (Math.hypot(drag.x - target.x, drag.y - target.y) < 32) {
            target.filled = true;
            count++;
            setStatus(`Itens organizados: ${count} / 4`);
            setFeedback(`${target.label} no lugar certo!`);
            if (count === 4) finishOnce();
          } else {
            drag.x = drag.homeX; drag.y = drag.homeY;
            setFeedback("Coloque na moldura da mesma cor!", true);
          }
          drag = null;
        }
      },
      draw(ctx) {
        drawRoomBg(ctx, "#f0e1c2", "#a86d3e");
        ctx.fillStyle = "#6e4120"; ctx.fillRect(35, 92, 310, 12);
        for (const s of slots) {
          ctx.fillStyle = s.filled ? s.color : "rgba(40,26,14,0.22)";
          ctx.fillRect(s.x - 24, s.y - 22, 48, 44);
          ctx.strokeStyle = s.color; ctx.lineWidth = 2; ctx.strokeRect(s.x - 24, s.y - 22, 48, 44);
          ctx.fillStyle = "#2b1c10"; ctx.font = "bold 8px sans-serif"; ctx.textAlign = "center";
          ctx.fillText(s.label, s.x, s.y + 4);
        }
        for (const it of items) {
          if (slots[it.slotIdx].filled) continue;
          ctx.fillStyle = it.color; ctx.fillRect(it.x - 20, it.y - 16, 40, 32);
          ctx.strokeStyle = "#332011"; ctx.strokeRect(it.x - 20, it.y - 16, 40, 32);
          ctx.fillStyle = "#2b1c10"; ctx.fillText(it.label, it.x, it.y + 4);
        }
        ctx.textAlign = "left";
      }
    };
  }

  // 11. PREPARE: Clicar nos 4 itens da sala clínica para animar/preparar
  if (action === "prepare") {
    const steps = [
      { id: "curtain", label: "Abrir Cortina", x: 75,  y: 62, w: 68, h: 58, done: false },
      { id: "table",   label: "Pano na Mesa",  x: 190, y: 145,w: 96, h: 42, done: false },
      { id: "pillow",  label: "Almofada",      x: 305, y: 155,w: 66, h: 38, done: false },
      { id: "lamp",    label: "Acender Luz",   x: 295, y: 45, w: 50, h: 46, done: false }
    ];
    let doneCount = 0;
    setStatus("Itens da sala prontos: 0 / 4");
    return {
      update() {
        if (ptr.justDown) {
          for (const s of steps) {
            if (!s.done && Math.abs(ptr.x - s.x) < s.w / 2 && Math.abs(ptr.y - s.y) < s.h / 2) {
              s.done = true;
              doneCount++;
              setStatus(`Itens da sala prontos: ${doneCount} / 4`);
              setFeedback(`${s.label} concluído!`);
              if (doneCount === 4) finishOnce();
            }
          }
        }
      },
      draw(ctx) {
        const lit = steps[3].done;
        drawRoomBg(ctx, lit ? "#fcf0cc" : "#9c9484", lit ? "#c99259" : "#78624b");
        if (steps[0].done) {
          ctx.fillStyle = "rgba(255, 240, 150, 0.25)";
          ctx.beginPath(); ctx.moveTo(45, 90); ctx.lineTo(140, 220); ctx.lineTo(25, 220); ctx.closePath(); ctx.fill();
        }
        for (const s of steps) {
          ctx.fillStyle = s.done ? "#7ec96b" : "#e8bd72";
          ctx.fillRect(s.x - s.w / 2, s.y - s.h / 2, s.w, s.h);
          ctx.strokeStyle = "#362516"; ctx.lineWidth = 2; ctx.strokeRect(s.x - s.w / 2, s.y - s.h / 2, s.w, s.h);
          ctx.fillStyle = "#261a0e"; ctx.font = "bold 8px sans-serif"; ctx.textAlign = "center";
          ctx.fillText(s.done ? "✓ PRONTO" : s.label, s.x, s.y + 3);
        }
        ctx.textAlign = "left";
      }
    };
  }

  // 12. RECORDS: Conferir foto do pet e carimbar a pasta certa (3 rodadas)
  if (action === "records") {
    const candidates = [
      { name: "Bidu", sprite: "dog_golden" },
      { name: "Luna", sprite: "cat_orange" },
      { name: "Misty", sprite: "cat_gray" },
      { name: "Pipoca", sprite: "rabbit_cream" }
    ];
    let round = 0;
    let targetIdx = 0;
    const folders = [
      { x: 240, y: 58,  item: candidates[0] },
      { x: 240, y: 114, item: candidates[1] },
      { x: 240, y: 170, item: candidates[2] }
    ];
    const nextRound = () => {
      const pick = [...candidates].sort(() => Math.random() - 0.5).slice(0, 3);
      folders.forEach((f, i) => f.item = pick[i]);
      targetIdx = Math.floor(Math.random() * 3);
    };
    nextRound();
    setStatus("Fichas carimbadas: 0 / 3");
    return {
      update() {
        if (ptr.justDown) {
          for (let i = 0; i < folders.length; i++) {
            const f = folders[i];
            if (Math.abs(ptr.x - f.x) < 88 && Math.abs(ptr.y - f.y) < 22) {
              if (i === targetIdx) {
                round++;
                setStatus(`Fichas carimbadas: ${round} / 3`);
                setFeedback("Carimbo aprovado! Prontuário correto.");
                if (round >= 3) finishOnce();
                else nextRound();
              } else {
                setFeedback("Essa pasta é de outro paciente! Confira o retrato.", true);
              }
            }
          }
        }
      },
      draw(ctx) {
        drawRoomBg(ctx, "#ede0c5", "#966037");
        // Ficha principal à esquerda
        ctx.fillStyle = "#fff9eb"; ctx.fillRect(26, 34, 108, 152);
        ctx.strokeStyle = "#5c3b20"; ctx.lineWidth = 2; ctx.strokeRect(26, 34, 108, 152);
        drawPixelSprite(ctx, getPetSprite(folders[targetIdx].item.sprite), 80, 94, 3.5);
        ctx.fillStyle = "#362516"; ctx.font = "bold 10px sans-serif"; ctx.textAlign = "center";
        ctx.fillText("PACIENTE:", 80, 148);
        ctx.fillText(folders[targetIdx].item.name, 80, 164);

        for (const f of folders) {
          ctx.fillStyle = "#e3c586"; ctx.fillRect(f.x - 86, f.y - 21, 172, 42);
          ctx.strokeStyle = "#6e4b28"; ctx.strokeRect(f.x - 86, f.y - 21, 172, 42);
          ctx.fillStyle = "#2b1c10"; ctx.font = "bold 11px sans-serif";
          ctx.fillText(`📁 Pasta: ${f.item.name}`, f.x, f.y + 4);
        }
        ctx.textAlign = "left";
      }
    };
  }

  // 13. RESTOCK: Separar caixas que chegam na esteira para a prateleira da mesma cor
  if (action === "restock") {
    const bins = [
      { label: "Higiene", color: "#5fa8e8", x: 75,  y: 48 },
      { label: "Ração",   color: "#e89848", x: 190, y: 48 },
      { label: "Lazer",   color: "#77c96b", x: 305, y: 48 }
    ];
    let sorted = 0;
    let activeBox = { type: Math.floor(Math.random() * 3), x: 60, y: 162 };
    let dragging = false;
    setStatus("Caixas estocadas: 0 / 4");
    return {
      update(dt) {
        if (!dragging) {
          activeBox.x += 58 * dt;
          if (activeBox.x > W - 25) activeBox.x = 30;
        }
        if (ptr.justDown && Math.hypot(ptr.x - activeBox.x, ptr.y - activeBox.y) < 30) dragging = true;
        if (dragging && ptr.down) { activeBox.x = ptr.x; activeBox.y = ptr.y; }
        if (dragging && ptr.justUp) {
          dragging = false;
          const hit = bins.findIndex(b => Math.hypot(activeBox.x - b.x, activeBox.y - b.y) < 42);
          if (hit === activeBox.type) {
            sorted++;
            setStatus(`Caixas estocadas: ${sorted} / 4`);
            setFeedback(`Caixa de ${bins[hit].label} guardada!`);
            if (sorted >= 4) finishOnce();
            else activeBox = { type: Math.floor(Math.random() * 3), x: 40, y: 162 };
          } else {
            activeBox.y = 162;
            setFeedback("Prateleira errada! Combine com a cor da caixa.", true);
          }
        }
      },
      draw(ctx) {
        drawRoomBg(ctx, "#e6d4b5", "#8f5f39");
        for (const b of bins) {
          ctx.fillStyle = b.color; ctx.fillRect(b.x - 42, b.y - 22, 84, 44);
          ctx.strokeStyle = "#332011"; ctx.lineWidth = 2; ctx.strokeRect(b.x - 42, b.y - 22, 84, 44);
          ctx.fillStyle = "#1d2922"; ctx.font = "bold 10px sans-serif"; ctx.textAlign = "center";
          ctx.fillText(b.label, b.x, b.y + 4);
        }
        // Esteira
        ctx.fillStyle = "#454b52"; ctx.fillRect(0, 152, W, 30);
        // Caixa
        const col = bins[activeBox.type].color;
        ctx.fillStyle = col; ctx.fillRect(activeBox.x - 20, activeBox.y - 18, 40, 36);
        ctx.strokeStyle = "#24190e"; ctx.strokeRect(activeBox.x - 20, activeBox.y - 18, 40, 36);
        ctx.fillStyle = "#1a211d"; ctx.font = "bold 8px sans-serif";
        ctx.fillText(bins[activeBox.type].label, activeBox.x, activeBox.y + 3);
        ctx.textAlign = "left";
      }
    };
  }

  // 14. KIT: Montar bandeja na ordem 1 -> 2 -> 3 -> 4
  if (action === "kit") {
    const items = [
      { n: 1, label: "1. Gaze",    x: 62,  y: 170, done: false },
      { n: 2, label: "2. Soro",    x: 148, y: 170, done: false },
      { n: 3, label: "3. Faixa",   x: 234, y: 170, done: false },
      { n: 4, label: "4. Tesoura", x: 320, y: 170, done: false }
    ];
    let nextN = 1;
    let drag = null;
    setStatus("Ordem do kit: 0 / 4 (próximo: 1)");
    return {
      update() {
        if (ptr.justDown) drag = items.find(it => !it.done && Math.hypot(ptr.x - it.x, ptr.y - it.y) < 28) || null;
        if (drag && ptr.down) { drag.x = ptr.x; drag.y = ptr.y; }
        if (drag && ptr.justUp) {
          if (drag.y < 120 && drag.n === nextN) {
            drag.done = true;
            nextN++;
            setStatus(`Ordem do kit: ${nextN - 1} / 4`);
            setFeedback(`${drag.label} posicionado na bandeja!`);
            if (nextN > 4) finishOnce();
          } else {
            drag.x = 62 + (drag.n - 1) * 86; drag.y = 170;
            setFeedback(drag.n !== nextN ? `Pegue primeiro o item ${nextN}!` : "Arraste até a bandeja acima!", true);
          }
          drag = null;
        }
      },
      draw(ctx) {
        drawRoomBg(ctx, "#e3eef2", "#9eb3bd");
        ctx.fillStyle = "#c9d7de"; ctx.fillRect(60, 30, 260, 80);
        ctx.strokeStyle = "#5d717d"; ctx.lineWidth = 3; ctx.strokeRect(60, 30, 260, 80);
        ctx.fillStyle = "#3b4e59"; ctx.font = "bold 10px sans-serif"; ctx.textAlign = "center";
        ctx.fillText(`BANDEJA SIMULADA (${nextN - 1}/4)`, 190, 74);
        for (const it of items) {
          if (it.done) continue;
          ctx.fillStyle = it.n === nextN ? "#fff6cc" : "#f5f5f5";
          ctx.fillRect(it.x - 35, it.y - 18, 70, 36);
          ctx.strokeStyle = "#4d5c66"; ctx.lineWidth = 2; ctx.strokeRect(it.x - 35, it.y - 18, 70, 36);
          ctx.fillStyle = "#263640"; ctx.font = "bold 9px sans-serif";
          ctx.fillText(it.label, it.x, it.y + 3);
        }
        ctx.textAlign = "left";
      }
    };
  }

  // 15. AGENDA: Encaixar 3 consultas nos horários livres (verdes)
  const slots = [
    { hour: "09:00", free: false, x: 100, y: 58,  filled: false },
    { hour: "10:00", free: true,  x: 100, y: 102, filled: false },
    { hour: "11:00", free: false, x: 100, y: 146, filled: false },
    { hour: "14:00", free: true,  x: 260, y: 58,  filled: false },
    { hour: "15:00", free: true,  x: 260, y: 102, filled: false },
    { hour: "16:00", free: false, x: 260, y: 146, filled: false }
  ];
  const cards = [
    { name: "Bidu",  x: 80,  y: 192, homeX: 80,  done: false },
    { name: "Luna",  x: 190, y: 192, homeX: 190, done: false },
    { name: "Misty", x: 300, y: 192, homeX: 300, done: false }
  ];
  let dragCard = null;
  let scheduled = 0;
  setStatus("Consultas agendadas: 0 / 3");
  return {
    update() {
      if (ptr.justDown) dragCard = cards.find(c => !c.done && Math.hypot(ptr.x - c.x, ptr.y - c.y) < 28) || null;
      if (dragCard && ptr.down) { dragCard.x = ptr.x; dragCard.y = ptr.y; }
      if (dragCard && ptr.justUp) {
        const hit = slots.find(s => s.free && !s.filled && Math.abs(dragCard.x - s.x) < 62 && Math.abs(dragCard.y - s.y) < 18);
        if (hit) {
          hit.filled = dragCard.name;
          dragCard.done = true;
          scheduled++;
          setStatus(`Consultas agendadas: ${scheduled} / 3`);
          setFeedback(`${dragCard.name} marcado às ${hit.hour}!`);
          if (scheduled >= 3) finishOnce();
        } else {
          dragCard.x = dragCard.homeX; dragCard.y = 192;
          setFeedback("Escolha um horário verde disponível!", true);
        }
        dragCard = null;
      }
    },
    draw(ctx) {
      drawRoomBg(ctx, "#f4ead2", "#9e6b43");
      for (const s of slots) {
        ctx.fillStyle = s.filled ? "#669c54" : s.free ? "#c8e6b5" : "#e3a69c";
        ctx.fillRect(s.x - 62, s.y - 16, 124, 32);
        ctx.strokeStyle = "#4d3826"; ctx.lineWidth = 2; ctx.strokeRect(s.x - 62, s.y - 16, 124, 32);
        ctx.fillStyle = "#261b12"; ctx.font = "bold 9px sans-serif"; ctx.textAlign = "center";
        ctx.fillText(s.filled ? `${s.hour} · ${s.filled}` : s.free ? `${s.hour} · LIVRE` : `${s.hour} · OCUPADO`, s.x, s.y + 3);
      }
      for (const c of cards) {
        if (c.done) continue;
        ctx.fillStyle = "#ffe596"; ctx.fillRect(c.x - 36, c.y - 14, 72, 26);
        ctx.strokeStyle = "#593e1e"; ctx.strokeRect(c.x - 36, c.y - 14, 72, 26);
        ctx.fillStyle = "#2e1f11"; ctx.fillText(`📅 ${c.name}`, c.x, c.y + 3);
      }
      ctx.textAlign = "left";
    }
  };
}

VL.minigames = { runTaskMinigame };
})();
