import { createWorld } from "./world.js";
import { createUI } from "./ui.js";
import { loadState, saveState, completeTask, advanceHour, finishDay, setCharacter, currentCharacter } from "./state.js";

const canvas=document.getElementById("gameCanvas");
const world=createWorld(canvas);
const ui=createUI();
let state=loadState();
let keys={};
let lastFrame=0;
let interactionCooldown=0;
let soundEnabled=false;

function taskForTarget(target){
 if(!target)return null;
 const available=state.tasks.filter(t=>!t.done);
 if(!available.length)return null;
 const exact=available.find(t=>t.place===target.id || (target.type==="pet" && ["groom","comfort","walk","food","bath"].includes(t.action)));
 return exact||available[0];
}
function interact(){
 const target=world.getNear();
 if(!target){ui.toast("Chegue mais perto de um animal ou estação para interagir.");return;}
 const task=taskForTarget(target);
 if(!task){ui.toast("Todas as missões de hoje já foram concluídas!");return;}
 ui.startTaskGame(task,()=>{
   const result=completeTask(state,task.id);
   if(result.ok){ui.toast(result.message);ui.render(state);saveState(state);}
 });
}
function move(dt){
 const speed=190*dt;
 let dx=0,dy=0;
 if(keys.ArrowLeft||keys.a||keys.A)dx-=1;
 if(keys.ArrowRight||keys.d||keys.D)dx+=1;
 if(keys.ArrowUp||keys.w||keys.W)dy-=1;
 if(keys.ArrowDown||keys.s||keys.S)dy+=1;
 if(dx||dy){const n=Math.hypot(dx,dy);dx/=n;dy/=n;state.player.x+=dx*speed;state.player.y+=dy*speed;state.player.facing=Math.abs(dx)>Math.abs(dy)?(dx>0?"right":"left"):(dy>0?"down":"up");}
 state.player.x=Math.max(24,Math.min(936,state.player.x));
 state.player.y=Math.max(215,Math.min(555,state.player.y));
}
function frame(ts){
 const dt=Math.min((ts-lastFrame)/1000||0,0.035);lastFrame=ts;
 move(dt);world.render(state);
 const near=world.getNear();
 document.getElementById("interactionPrompt").classList.toggle("hidden",!near);
 document.getElementById("locationLabel").textContent=world.getLocation();
 requestAnimationFrame(frame);
}
document.addEventListener("keydown",e=>{
 if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"," "].includes(e.key))e.preventDefault();
 keys[e.key]=true;
 if((e.key.toLowerCase()==="e"||e.key===" ")&&!e.repeat)interact();
});
document.addEventListener("keyup",e=>{keys[e.key]=false});
window.addEventListener("blur",()=>keys={});
document.getElementById("skipTimeButton").addEventListener("click",()=>{
 const r=advanceHour(state);ui.toast(r.message);ui.render(state);saveState(state);
});
document.getElementById("endDayButton").addEventListener("click",()=>{
 const pending=state.tasks.filter(t=>!t.done).length;
 ui.openModal("Encerrar expediente?",`<p>Você concluiu <b>${state.tasks.length-pending} de ${state.tasks.length}</b> missões. ${pending?`Ainda existem <b>${pending}</b> missões pendentes, que podem reduzir sua pontuação.`:"Todas as missões foram concluídas. Excelente trabalho!"}</p><p>Deseja fechar a clínica por hoje?</p>`,[
  {label:"Voltar ao jogo",secondary:true},
  {label:"Encerrar dia",onClick:()=>{
    const result=finishDay(state);ui.render(state);saveState(state);ui.toast(result.message);
    if(result.levelUp)ui.levelChoice(state,id=>{setCharacter(state,id);ui.render(state);saveState(state);ui.toast(`Você escolheu ${currentCharacter(state).name}!`)},()=>{ui.toast("Você manteve seu personagem.")});
  }}
 ],"FIM DO TURNO");
});
window.addEventListener("vetlife:journal",()=>ui.showJournal(state));
document.getElementById("soundButton").addEventListener("click",e=>{
 soundEnabled=!soundEnabled;e.currentTarget.style.color=soundEnabled?"#e8bd72":"";ui.toast(soundEnabled?"Efeitos sonoros ativados em breve.":"Som desativado.");
});
document.getElementById("modalClose").addEventListener("click",()=>saveState(state));
ui.render(state);
requestAnimationFrame(frame);
saveState(state);
window.addEventListener("beforeunload",()=>saveState(state));
