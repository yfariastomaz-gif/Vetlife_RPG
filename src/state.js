(() => {
const VL = (window.VetLife = window.VetLife || {});
const { CHARACTERS, TASKS, MAP_AREAS } = VL.data;

const SAVE_KEY = "vetlife-rpg-save-v2";

function levelBand(level) {
  if (level <= 5) return "easy";
  if (level <= 10) return "medium";
  return "hard";
}

function dailyTaskCount(level) {
  return level <= 5 ? 5 : level <= 10 ? 15 : 20;
}

function getUnlockedAreas(level) {
  return MAP_AREAS.filter(a => a.unlockLevel <= level);
}

function getAreaForLevel(level) {
  return MAP_AREAS.find(a => a.unlockLevel === level) || null;
}

function pickTasks(level) {
  const rawPool = [
    ...TASKS.easy,
    ...(level >= 6 ? TASKS.medium : []),
    ...(level >= 11 ? TASKS.hard : [])
  ];
  // Garante que tarefas médias/difíceis das áreas recém-desbloqueadas também possam aparecer nos níveis 2-5 e 6-10
  const extraUnlocked = [
    ...TASKS.medium.filter(t => t.minLevel <= level),
    ...(level >= 6 ? TASKS.hard.filter(t => t.minLevel <= level) : [])
  ];
  const combined = [...rawPool, ...extraUnlocked].filter(t => t.minLevel <= level);

  // Remove duplicatas por nome
  const uniqueMap = new Map();
  for (const t of combined) uniqueMap.set(t.name, t);
  const pool = [...uniqueMap.values()];

  const amount = dailyTaskCount(level);
  const chosen = [];

  // Prioriza ao menos uma tarefa da área recém-desbloqueada neste nível
  const newestTasks = pool.filter(t => t.minLevel === level).sort(() => Math.random() - 0.5);
  const otherTasks = pool.filter(t => t.minLevel < level).sort(() => Math.random() - 0.5);
  const orderedPool = [...newestTasks, ...otherTasks];

  while (chosen.length < amount) {
    const source = orderedPool[chosen.length % orderedPool.length];
    chosen.push({
      ...source,
      id: `${Date.now()}-${chosen.length}-${Math.random().toString(16).slice(2)}`,
      done: false,
      late: false
    });
  }
  return chosen;
}

function createState() {
  return {
    level: 1,
    points: 0,
    coins: 25,
    xp: 0,
    day: 1,
    hour: 8,
    minute: 0,
    characterId: "mimi",
    player: { x: 800, y: 580, facing: "down", moving: false, walkTime: 0 },
    tasks: pickTasks(1),
    history: [],
    sound: false,
    lastSaved: Date.now()
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return createState();
    const parsed = JSON.parse(raw);
    if (!parsed || !Number.isInteger(parsed.level) || !Array.isArray(parsed.tasks)) return createState();
    const base = createState();
    const merged = { ...base, ...parsed, player: { ...base.player, ...parsed.player } };
    // Garante que nenhuma tarefa salva aponte para área bloqueada
    if (merged.tasks.some(t => (t.minLevel || 1) > merged.level)) {
      merged.tasks = pickTasks(merged.level);
    }
    return merged;
  } catch {
    return createState();
  }
}

function saveState(state) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({ ...state, lastSaved: Date.now() }));
  } catch {}
}

function currentCharacter(state) {
  return CHARACTERS.find(c => c.id === state.characterId) || CHARACTERS[0];
}

function getProgress(state) {
  const completed = state.tasks.filter(t => t.done).length;
  const total = dailyTaskCount(state.level);
  return { completed, total, ratio: total ? completed / total : 0 };
}

function completeTask(state, taskId) {
  const task = state.tasks.find(t => t.id === taskId);
  if (!task || task.done) return { ok: false, message: "Esta missão já foi concluída." };
  task.done = true;
  task.late = state.hour > task.deadline;
  const character = currentCharacter(state);
  const specialized =
    (character.id === "mimi" && ["bath", "groom", "clean"].includes(task.action)) ||
    (character.id === "thor" && ["walk", "play", "comfort"].includes(task.action)) ||
    (character.id === "pipoca" && ["organize", "food", "records", "restock", "agenda"].includes(task.action));
  const points = task.late ? 4 : 12 + (specialized ? 3 : 0);
  const coins = task.late ? 1 : 5 + (specialized ? 2 : 0);
  state.points += points;
  state.coins += coins;
  state.xp += points;
  return {
    ok: true,
    points,
    coins,
    message: `${task.name} concluída! +${points} pontos · +${coins} moedas${task.late ? " (fora do prazo)" : ""}.`
  };
}

function advanceHour(state) {
  if (state.hour < 20) state.hour += 1;
  else return { ok: false, message: "A clínica já está no fim do expediente. Encerre o dia." };
  return { ok: true, message: `O relógio marcou ${String(state.hour).padStart(2, "0")}:00.` };
}

function finishDay(state) {
  const pending = state.tasks.filter(t => !t.done);
  const overdue = pending.filter(t => state.hour > t.deadline);
  const penalty = overdue.length * 8 + (pending.length - overdue.length) * 3;
  state.points -= penalty;
  state.history.unshift({
    day: state.day,
    level: state.level,
    completed: state.tasks.length - pending.length,
    total: state.tasks.length,
    penalty
  });
  let levelUp = false;
  let unlockedArea = null;
  let message = pending.length
    ? `Expediente encerrado: ${pending.length} missão(ões) pendente(s). Penalidade de ${penalty} pontos.`
    : "Excelente trabalho! Todas as missões foram concluídas.";

  if (pending.length === 0 && state.level < 15) {
    state.level += 1;
    state.xp = 0;
    levelUp = true;
    unlockedArea = getAreaForLevel(state.level);
    message += ` Você alcançou o nível ${state.level}!`;
    if (unlockedArea) message += ` Nova área desbloqueada: ${unlockedArea.name}!`;
  }
  if (state.points < 0 && state.level > 1) {
    state.level -= 1;
    state.points = 0;
    message += " Sua pontuação caiu e você perdeu um nível.";
  }

  state.day += 1;
  state.hour = 8;
  state.minute = 0;
  state.tasks = pickTasks(state.level);
  state.player.x = 800;
  state.player.y = 580;
  return { message, levelUp, unlockedArea };
}

function setCharacter(state, id) {
  if (CHARACTERS.some(c => c.id === id)) state.characterId = id;
}

function clockText(state) {
  return `${String(state.hour).padStart(2, "0")}:${String(state.minute).padStart(2, "0")}`;
}

VL.state = {
  levelBand,
  dailyTaskCount,
  getUnlockedAreas,
  getAreaForLevel,
  createState,
  loadState,
  saveState,
  currentCharacter,
  getProgress,
  completeTask,
  advanceHour,
  finishDay,
  setCharacter,
  clockText
};
})();
