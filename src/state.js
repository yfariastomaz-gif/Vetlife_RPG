import { CHARACTERS, TASKS } from "./data.js";

const SAVE_KEY = "vetlife-rpg-save-v1";
const clamp = (n, min, max) => Math.max(min, Math.min(max, n));

export function levelBand(level) {
  if (level <= 5) return "easy";
  if (level <= 10) return "medium";
  return "hard";
}
export function dailyTaskCount(level) {
  return level <= 5 ? 5 : level <= 10 ? 15 : 20;
}
function pickTasks(level) {
  const band = levelBand(level);
  const pool = [...TASKS.easy, ...(level >= 6 ? TASKS.medium : []), ...(level >= 11 ? TASKS.hard : [])];
  const amount = dailyTaskCount(level);
  const chosen = [];
  // Distribui as tarefas para evitar repetir o mesmo tipo no mesmo dia.
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  while (chosen.length < amount) {
    const source = shuffled[chosen.length % shuffled.length];
    chosen.push({ ...source, id: `${Date.now()}-${chosen.length}-${Math.random().toString(16).slice(2)}`, done: false, late: false });
  }
  return chosen;
}
export function createState() {
  return {
    level: 1, points: 0, coins: 25, xp: 0, day: 1, hour: 8, minute: 0,
    characterId: "mimi", player: { x: 480, y: 450, facing: "up" },
    tasks: pickTasks(1), history: [], sound: false, lastSaved: Date.now()
  };
}
export function loadState() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return createState();
    const parsed = JSON.parse(raw);
    if (!parsed || !Number.isInteger(parsed.level) || !Array.isArray(parsed.tasks)) return createState();
    return { ...createState(), ...parsed, player: { ...createState().player, ...parsed.player } };
  } catch { return createState(); }
}
export function saveState(state) {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify({ ...state, lastSaved: Date.now() })); } catch {}
}
export function currentCharacter(state) {
  return CHARACTERS.find(c => c.id === state.characterId) || CHARACTERS[0];
}
export function getProgress(state) {
  const completed = state.tasks.filter(t => t.done).length;
  const total = dailyTaskCount(state.level);
  return { completed, total, ratio: total ? completed / total : 0 };
}
export function completeTask(state, taskId) {
  const task = state.tasks.find(t => t.id === taskId);
  if (!task || task.done) return { ok: false, message: "Esta missão já foi concluída." };
  task.done = true;
  task.late = state.hour > task.deadline;
  const character = currentCharacter(state);
  const specialized = (character.id === "mimi" && ["bath", "groom", "clean"].includes(task.action))
    || (character.id === "thor" && ["walk", "play", "comfort"].includes(task.action))
    || (character.id === "pipoca" && ["organize", "food", "records", "restock"].includes(task.action));
  const points = task.late ? 4 : 12 + (specialized ? 3 : 0);
  const coins = task.late ? 1 : 5 + (specialized ? 2 : 0);
  state.points += points;
  state.coins += coins;
  state.xp += points;
  return { ok: true, points, coins, message: `${task.name} concluída! +${points} pontos · +${coins} moedas${task.late ? " (fora do prazo)" : ""}.` };
}
export function advanceHour(state) {
  if (state.hour < 20) state.hour += 1;
  else return { ok: false, message: "A clínica já está no fim do expediente. Encerre o dia." };
  return { ok: true, message: `O relógio marcou ${String(state.hour).padStart(2,"0")}:00.` };
}
export function finishDay(state) {
  const pending = state.tasks.filter(t => !t.done);
  const overdue = pending.filter(t => state.hour > t.deadline);
  const penalty = overdue.length * 8 + (pending.length - overdue.length) * 3;
  state.points -= penalty;
  state.history.unshift({ day: state.day, level: state.level, completed: state.tasks.length - pending.length, total: state.tasks.length, penalty });
  let levelUp = false;
  let message = pending.length
    ? `Expediente encerrado: ${pending.length} missão(ões) pendente(s). Penalidade de ${penalty} pontos.`
    : "Excelente trabalho! Todas as missões foram concluídas.";
  if (pending.length === 0 && state.level < 15) {
    state.level += 1; state.xp = 0; levelUp = true;
    message += ` Você alcançou o nível ${state.level}!`;
  }
  if (state.points < 0 && state.level > 1) {
    state.level -= 1; state.points = 0; message += " Sua pontuação caiu e você perdeu um nível.";
  }
  state.day += 1; state.hour = 8; state.minute = 0; state.tasks = pickTasks(state.level);
  state.player.x = 480; state.player.y = 450;
  return { message, levelUp };
}
export function setCharacter(state, id) {
  if (CHARACTERS.some(c => c.id === id)) state.characterId = id;
}
export function clockText(state) { return `${String(state.hour).padStart(2,"0")}:${String(state.minute).padStart(2,"0")}`; }
