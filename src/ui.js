import { CHARACTERS, FAQ } from "./data.js";
import { currentCharacter, dailyTaskCount, getProgress, clockText } from "./state.js";

export function createUI() {
 const $ = id => document.getElementById(id);
 let toastTimer;
 function toast(message){const el=$("toast");el.textContent=message;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),2600);}
 function openModal(title,content,actions=[],eyebrow="VETLIFE"){
   $("modalEyebrow").textContent=eyebrow;$("modalTitle").textContent=title;$("modalContent").innerHTML=content;$("modalActions").innerHTML="";
   actions.forEach(a=>{const b=document.createElement("button");b.textContent=a.label;b.className=a.secondary?"secondary":"";b.onclick=()=>{closeModal();a.onClick?.()};$("modalActions").appendChild(b)});
   $("modalBackdrop").classList.remove("hidden");
 }
 function closeModal(){$("modalBackdrop").classList.add("hidden");}
 function render(state){
   const c=currentCharacter(state),p=getProgress(state),xp=Math.min(100,state.xp%100);
   $("clockLabel").textContent=clockText(state);$("dayLabel").textContent=`DIA ${String(state.day).padStart(2,"0")}`;
   $("avatarEmoji").textContent=c.animal;$("characterName").textContent=c.name;$("characterSkill").textContent=c.skill;
   $("levelLabel").textContent=`NÍVEL ${state.level}`;$("xpLabel").textContent=`${xp} / 100 XP`;$("xpBar").style.width=`${xp}%`;
   $("pointsLabel").textContent=String(state.points).padStart(3,"0");$("missionsLabel").textContent=`${p.completed} / ${p.total}`;$("coinsLabel").textContent=state.coins;
   $("rankLabel").textContent=state.level<6?"APRENDIZ":state.level<11?"CUIDADOR":"ESPECIALISTA";
   $("missionCount").textContent=`${p.completed}/${p.total}`;$("missionBar").style.width=`${p.ratio*100}%`;
   $("missionList").innerHTML="";
   state.tasks.forEach((t,i)=>{
     const li=document.createElement("div");li.className=`mission-item ${t.done?"done":""}`;
     const status=t.done?"✓":state.hour>t.deadline?"!":String(i+1).padStart(2,"0");
     li.innerHTML=`<span class="mission-check">${status}</span><div><div class="mission-name">${t.name}</div><div class="mission-meta">${t.detail}</div></div><span class="mission-deadline">${t.done?"FEITA":`${t.deadline}:00`}</span>`;
     $("missionList").appendChild(li);
   });
 }
 function levelChoice(state,onChoose,onKeep){
   const grid=CHARACTERS.map(c=>`<button class="character-option" data-id="${c.id}"><span>${c.animal}</span><b>${c.name}</b><small>${c.skill}</small></button>`).join("");
   openModal("Novo nível desbloqueado!",`<p>Você chegou ao nível <b>${state.level}</b>. Sua dedicação está fazendo a clínica crescer. Quer continuar com seu personagem ou experimentar outro?</p><div class="character-grid">${grid}</div>`,[{label:"Continuar com meu personagem",secondary:true,onClick:onKeep}],"EVOLUÇÃO");
   document.querySelectorAll(".character-option").forEach(b=>b.addEventListener("click",()=>{closeModal();onChoose(b.dataset.id)}));
 }
 function startTaskGame(task,onSuccess){
   const action=task.action;
   const hygiene=["bath","groom","clean"];
   const feeding=["food","water","treat"];
   const walking=["walk","play","comfort"];
   const mode=hygiene.includes(action)?"hygiene":feeding.includes(action)?"feeding":walking.includes(action)?"walking":"organize";
   let progress=0, mistakes=0, sequence=[], step=0, matched=[];
   const directions=["↑","→","↓","←"];
   const title=mode==="hygiene"?(action==="bath"?"Banho caprichado":"Mutirão de limpeza"):mode==="feeding"?"Hora do cuidado":mode==="walking"?"Passeio divertido":"Organização relâmpago";
   const intro=mode==="hygiene"?"Toque em todos os pontos brilhantes para deixar tudo limpinho.":mode==="feeding"?"Escolha os 3 itens corretos para completar a bandeja do paciente.":mode==="walking"?"Memorize a sequência e repita os passos na ordem certa.":"Encontre os pares de materiais iguais para organizar a clínica.";
   let content=`<div class="mini-game"><p>${intro}</p><div class="mini-status" id="miniStatus">Progresso: 0 / ${mode==="hygiene"?6:mode==="feeding"?3:mode==="walking"?5:3}</div><div id="miniBoard" class="mini-board"></div><div class="mini-feedback" id="miniFeedback">Boa sorte! Você consegue!</div></div>`;
   openModal(title,content,[{label:"Sair da atividade",secondary:true}],"MINIGAME · TAREFA DIÁRIA");
   const board=$("miniBoard"),status=$("miniStatus"),feedback=$("miniFeedback");
   const finish=()=>{closeModal();toast("Minigame concluído! Tarefa registrada.");onSuccess();};
   const fail=msg=>{feedback.textContent=msg;feedback.classList.add("is-wrong");mistakes++;if(mistakes>=3){feedback.textContent="Quase! Tente novamente, sem pressa.";mistakes=0;}};
   if(mode==="hygiene"){
     const icons=action==="bath"?["🫧","💧","🫧","🧼","💧","🫧"]:["✨","🧹","✨","🧽","✨","🧹"];
     board.innerHTML=icons.map((v,i)=>`<button class="mini-target" data-index="${i}" aria-label="Ponto de limpeza">${v}</button>`).join("");
     board.querySelectorAll("button").forEach(b=>b.addEventListener("click",()=>{if(b.disabled)return;b.disabled=true;b.classList.add("collected");progress++;status.textContent=`Progresso: ${progress} / 6`;feedback.textContent=["Muito bem!","Está ficando ótimo!","Continue assim!"][progress%3];if(progress===6)finish();}));
   }else if(mode==="feeding"){
     const correct=action==="water"?"Água fresca":action==="treat"?"Petisco autorizado":"Ração adequada";
     const choices=action==="water"?["Água fresca","Brinquedo","Escova"]:action==="treat"?["Petisco autorizado","Chocolate","Remédio"]:["Ração adequada","Pedras","Sabonete"];
     let round=0;
     const draw=()=>{board.innerHTML=`<div class="mini-round">ETAPA ${round+1} DE 3</div><div class="mini-choice-grid">${choices.map((v,i)=>`<button class="mini-choice" data-choice="${i}">${v}</button>`).join("")}</div>`;board.querySelectorAll("button").forEach(b=>b.addEventListener("click",()=>{if(choices[Number(b.dataset.choice)]!==correct){fail("Esse item não combina com a tarefa. Tente novamente!");return;}round++;progress=round;status.textContent=`Progresso: ${progress} / 3`;feedback.textContent="Escolha correta! Muito bem.";if(round===3)finish();else draw();}));};draw();
   }else if(mode==="walking"){
     sequence=Array.from({length:5},()=>directions[Math.floor(Math.random()*4)]);
     board.innerHTML=`<div class="direction-sequence">${sequence.map(v=>`<span>${v}</span>`).join("")}</div><p class="mini-hint">Repita a sequência usando os botões:</p><div class="direction-pad">${directions.map(v=>`<button class="direction-button" data-dir="${v}">${v}</button>`).join("")}</div>`;
     board.querySelectorAll("button").forEach(b=>b.addEventListener("click",()=>{if(b.dataset.dir!==sequence[step]){step=0;progress=0;status.textContent="Progresso: 0 / 5";fail("Ops! A sequência recomeçou. Observe e tente outra vez.");return;}step++;progress=step;status.textContent=`Progresso: ${progress} / 5`;feedback.textContent="Passo certo!";if(step===5)finish();}));
   }else{
     const cards=["🩺","🩺","🧴","🧴","🧤","🧤"].sort(()=>Math.random()-.5);let first=null,locked=false;
     board.innerHTML=`<div class="memory-grid">${cards.map((v,i)=>`<button class="memory-card" data-card="${i}" data-value="${v}">?</button>`).join("")}</div>`;
     board.querySelectorAll("button").forEach(b=>b.addEventListener("click",()=>{if(locked||b.classList.contains("matched")||b===first)return;b.textContent=b.dataset.value;b.classList.add("revealed");if(!first){first=b;return;}locked=true;if(first.dataset.value===b.dataset.value){first.classList.add("matched");b.classList.add("matched");matched.push(first,b);progress++;status.textContent=`Pares encontrados: ${progress} / 3`;feedback.textContent="Par encontrado!";first=null;locked=false;if(progress===3)finish();}else{const a=first;first=null;setTimeout(()=>{a.textContent="?";b.textContent="?";a.classList.remove("revealed");b.classList.remove("revealed");locked=false;},650);}}));
   }
 }
 function showJournal(state){
   const rows=state.history.slice(0,8).map(h=>`<div class="journal-row"><span>Dia ${h.day} · Nível ${h.level}</span><b>${h.completed}/${h.total} missões · −${h.penalty} pts</b></div>`).join("")||"<p>Seu diário ainda está vazio. Complete o primeiro expediente!</p>";
   openModal("Diário da clínica",`<p>Resumo dos seus últimos expedientes.</p>${rows}<div class="journal-row"><span>Pontuação atual</span><b>${state.points}</b></div><div class="journal-row"><span>Moedas</span><b>${state.coins}</b></div>` ,[],"SEU PROGRESSO");
 }
 function showFAQ(){
   const html=FAQ.map(group=>`<h3 style="font:800 13px Manrope;color:#54704e;margin:15px 0 8px">${group.category}</h3><div class="faq-list">${group.items.map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join("")}</div>`).join("");
   openModal("Central de ajuda",html,[{label:"Fechar"}],"PERGUNTAS FREQUENTES");
 }
 $("modalClose").addEventListener("click",closeModal);
 $("modalBackdrop").addEventListener("click",e=>{if(e.target===$("modalBackdrop"))closeModal()});
 $("journalButton").addEventListener("click",()=>window.dispatchEvent(new Event("vetlife:journal")));
 $("faqButton").addEventListener("click",showFAQ);
 $("helpButton").addEventListener("click",showFAQ);
 return {render,toast,openModal,closeModal,levelChoice,showJournal,startTaskGame};
}
