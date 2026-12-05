(() => {
const VL = window.VetLife;
const { createWorld } = VL.world;
const { createUI } = VL.ui;
const { loadState, saveState, completeTask, advanceHour, finishDay, setCharacter, currentCharacter } = VL.state;

const canvas = document.getElementById("gameCanvas");
const world = createWorld(canvas);
const ui = createUI();
let state = loadState();
let keys = {};
let lastFrame = 0;
let soundEnabled = state.sound || false;
let audioCtx = null;

function playTone(freq = 520, duration = 0.08, type = "triangle") {
  if (!soundEnabled) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch {}
}

function taskForTarget(target) {
  if (!target) return null;
  const available = state.tasks.filter(t => !t.done);
  if (!available.length) return null;
  const exact = available.find(
    t =>
      t.place === target.id ||
      t.place === target.place ||
      (target.type === "pet" && ["groom", "comfort", "walk", "food", "bath"].includes(t.action))
  );
  return exact || available[0];
}

function interact() {
  keys = {};
  const target = world.getNear();
  if (!target) {
    ui.toast("Chegue mais perto de uma estação ou paciente para interagir.");
    return;
  }
  const task = taskForTarget(target);
  if (!task) {
    ui.toast("Todas as missões de hoje já foram concluídas!");
    return;
  }
  playTone(460, 0.06);
  ui.startTaskGame(task, () => {
    const result = completeTask(state, task.id);
    if (result.ok) {
      playTone(660, 0.09);
      setTimeout(() => playTone(880, 0.12), 80);
      world.spawnCelebration(state.player.x, state.player.y, `+${result.points} pts`);
      ui.toast(result.message);
      ui.render(state);
      saveState(state);
    }
  });
}

function move(dt) {
  let dx = 0, dy = 0;
  if (keys.ArrowLeft || keys.a || keys.A) dx -= 1;
  if (keys.ArrowRight || keys.d || keys.D) dx += 1;
  if (keys.ArrowUp || keys.w || keys.W) dy -= 1;
  if (keys.ArrowDown || keys.s || keys.S) dy += 1;
  world.movePlayer(state, dx, dy, dt, lockedArea => {
    ui.toast(`🔒 "${lockedArea.name}" desbloqueia no Nível ${lockedArea.unlockLevel}!`);
  });
}

function frame(ts) {
  const dt = Math.min((ts - lastFrame) / 1000 || 0.016, 0.035);
  lastFrame = ts;
  move(dt);
  world.render(state, dt);
  const near = world.getNear();
  document.getElementById("interactionPrompt").classList.toggle("hidden", !near);
  document.getElementById("locationLabel").textContent = world.getLocation();
  requestAnimationFrame(frame);
}

document.addEventListener("keydown", e => {
  const modalOpen = !document.getElementById("modalBackdrop").classList.contains("hidden");
  if (modalOpen) return;
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key)) e.preventDefault();
  keys[e.key] = true;
  if ((e.key.toLowerCase() === "e" || e.key === " ") && !e.repeat) interact();
});

document.addEventListener("keyup", e => {
  keys[e.key] = false;
});
window.addEventListener("blur", () => {
  keys = {};
});

document.getElementById("skipTimeButton").addEventListener("click", () => {
  const r = advanceHour(state);
  ui.toast(r.message);
  ui.render(state);
  saveState(state);
});

document.getElementById("endDayButton").addEventListener("click", () => {
  const pending = state.tasks.filter(t => !t.done).length;
  ui.openModal(
    "Encerrar expediente?",
    `<p>Você concluiu <b>${state.tasks.length - pending} de ${state.tasks.length}</b> missões. ${
      pending
        ? `Ainda existem <b>${pending}</b> missões pendentes, que podem reduzir sua pontuação.`
        : "Todas as missões foram concluídas. Excelente trabalho!"
    }</p><p>Deseja fechar a clínica por hoje?</p>`,
    [
      { label: "Voltar ao jogo", secondary: true },
      {
        label: "Encerrar dia",
        onClick: () => {
          const result = finishDay(state);
          ui.render(state);
          saveState(state);
          ui.toast(result.message);
          if (result.levelUp) {
            playTone(587, 0.1);
            setTimeout(() => playTone(784, 0.16), 110);
            ui.levelChoice(
              state,
              result.unlockedArea,
              id => {
                setCharacter(state, id);
                ui.render(state);
                saveState(state);
                ui.toast(`Você escolheu ${currentCharacter(state).name}!`);
              },
              () => ui.toast("Você manteve seu personagem.")
            );
          }
        }
      }
    ],
    "FIM DO TURNO"
  );
});

window.addEventListener("vetlife:journal", () => ui.showJournal(state));

const soundBtn = document.getElementById("soundButton");
if (soundEnabled) soundBtn.style.color = "#e8bd72";
soundBtn.addEventListener("click", e => {
  soundEnabled = !soundEnabled;
  state.sound = soundEnabled;
  e.currentTarget.style.color = soundEnabled ? "#e8bd72" : "";
  if (soundEnabled) playTone(660, 0.08);
  ui.toast(soundEnabled ? "Efeitos sonoros ativados!" : "Som desativado.");
  saveState(state);
});

document.getElementById("modalClose").addEventListener("click", () => saveState(state));

ui.render(state);
requestAnimationFrame(frame);
saveState(state);
window.addEventListener("beforeunload", () => saveState(state));
})();
