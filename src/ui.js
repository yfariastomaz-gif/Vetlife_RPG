(() => {
  const VL = (window.VetLife = window.VetLife || {});
  const { CHARACTERS, FAQ, MAP_AREAS } = VL.data;
  const { currentCharacter, getProgress, clockText, getUnlockedAreas } = VL.state;
  const { getCharacterPortraitURL } = VL.sprites;
  const { runTaskMinigame } = VL.minigames;

  function createUI() {
    const $ = id => document.getElementById(id);
    let toastTimer;
    let activeModalClose = null;

    function toast(message) {
      const el = $("toast");
      el.textContent = message;
      el.classList.add("show");
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => el.classList.remove("show"), 2800);
    }

    function closeModal() {
      $("modalBackdrop").classList.add("hidden");
      if (activeModalClose) {
        const fn = activeModalClose;
        activeModalClose = null;
        fn();
      }
    }

    function openModal(title, content, actions = [], eyebrow = "VETLIFE", onClose = null) {
      if (activeModalClose) {
        const prev = activeModalClose;
        activeModalClose = null;
        prev();
      }
      activeModalClose = onClose;
      $("modalEyebrow").textContent = eyebrow;
      $("modalTitle").textContent = title;
      $("modalContent").innerHTML = content;
      $("modalActions").innerHTML = "";
      actions.forEach(a => {
        const b = document.createElement("button");
        b.textContent = a.label;
        b.className = a.secondary ? "secondary" : "";
        b.onclick = () => {
          closeModal();
          a.onClick?.();
        };
        $("modalActions").appendChild(b);
      });
      $("modalBackdrop").classList.remove("hidden");
    }

    function render(state) {
      const c = currentCharacter(state);
      const p = getProgress(state);
      const xp = Math.min(100, state.xp % 100);
      const unlockedCount = getUnlockedAreas(state.level).length;

      $("clockLabel").textContent = clockText(state);
      $("dayLabel").textContent = `DIA ${String(state.day).padStart(2, "0")}`;

      const portraitUrl = getCharacterPortraitURL(c.sprite, 4);
      $("avatarFrame").innerHTML = `<img class="avatar-portrait" src="${portraitUrl}" alt="${c.name}" />`;
      $("characterName").textContent = c.name;
      $("characterSkill").textContent = `${c.skill} · ${unlockedCount}/${MAP_AREAS.length} áreas`;
      $("levelLabel").textContent = `NÍVEL ${state.level}`;
      $("xpLabel").textContent = `${xp} / 100 XP`;
      $("xpBar").style.width = `${xp}%`;
      $("pointsLabel").textContent = String(state.points).padStart(3, "0");
      $("missionsLabel").textContent = `${p.completed} / ${p.total}`;
      $("coinsLabel").textContent = state.coins;
      $("rankLabel").textContent = state.level < 6 ? "APRENDIZ" : state.level < 11 ? "CUIDADOR" : "ESPECIALISTA";
      $("missionCount").textContent = `${p.completed}/${p.total}`;
      $("missionBar").style.width = `${p.ratio * 100}%`;

      $("missionList").innerHTML = "";
      state.tasks.forEach((t, i) => {
        const li = document.createElement("div");
        li.className = `mission-item ${t.done ? "done" : ""}`;
        const status = t.done ? "✓" : state.hour > t.deadline ? "!" : String(i + 1).padStart(2, "0");
        li.innerHTML = `<span class="mission-check">${status}</span><div><div class="mission-name">${t.name}</div><div class="mission-meta">${t.detail}</div></div><span class="mission-deadline">${t.done ? "FEITA" : `${t.deadline}:00`}</span>`;
        $("missionList").appendChild(li);
      });
    }

    function levelChoice(state, unlockedArea, onChoose, onKeep) {
      const grid = CHARACTERS.map(c => {
        const url = getCharacterPortraitURL(c.sprite, 4);
        return `<button class="character-option" data-id="${c.id}"><img class="avatar-portrait" src="${url}" alt="${c.name}" /><b>${c.name}</b><small>${c.skill}</small></button>`;
      }).join("");
      const unlockBanner = unlockedArea
        ? `<div class="unlock-banner"><strong>🗺️ Nova região desbloqueada: ${unlockedArea.name}!</strong><span>${unlockedArea.desc}</span></div>`
        : "";
      openModal(
        "Novo nível desbloqueado!",
        `${unlockBanner}<p>Você chegou ao nível <b>${state.level}</b>. Quer continuar com seu personagem ou experimentar outro?</p><div class="character-grid">${grid}</div>`,
        [{ label: "Continuar com meu personagem", secondary: true, onClick: onKeep }],
        "EVOLUÇÃO"
      );
      document.querySelectorAll(".character-option").forEach(b =>
        b.addEventListener("click", () => {
          closeModal();
          onChoose(b.dataset.id);
        })
      );
    }

    function startTaskGame(task, onSuccess) {
      runTaskMinigame(task, { openModal, closeModal, toast }, onSuccess);
    }

    function showJournal(state) {
      const rows =
        state.history
          .slice(0, 8)
          .map(
            h =>
              `<div class="journal-row"><span>Dia ${h.day} · Nível ${h.level}</span><b>${h.completed}/${h.total} missões · −${h.penalty} pts</b></div>`
          )
          .join("") || "<p>Seu diário ainda está vazio. Complete o primeiro expediente!</p>";

      const areasHtml = MAP_AREAS.map(a => {
        const open = a.unlockLevel <= state.level;
        return `<div class="area-pill ${open ? "is-open" : ""}"><b>Nv.${a.unlockLevel}</b> ${a.name}</div>`;
      }).join("");

      openModal(
        "Diário & Mapa da Clínica",
        `<p>Resumo dos seus últimos expedientes:</p>${rows}
       <div class="journal-row"><span>Pontuação atual</span><b>${state.points}</b></div>
       <div class="journal-row"><span>Moedas</span><b>${state.coins}</b></div>
       <h3 style="font:800 13px Manrope;color:#54704e;margin:15px 0 8px">Áreas do Mapa (${getUnlockedAreas(state.level).length}/${MAP_AREAS.length} desbloqueadas)</h3>
       <div class="area-grid">${areasHtml}</div>`,
        [],
        "SEU PROGRESSO"
      );
    }

    function showFAQ() {
      const html = FAQ.map(
        group =>
          `<h3 style="font:800 13px Manrope;color:#54704e;margin:15px 0 8px">${group.category}</h3><div class="faq-list">${group.items
            .map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`)
            .join("")}</div>`
      ).join("");
      openModal("Central de ajuda", html, [{ label: "Fechar" }], "PERGUNTAS FREQUENTES");
    }

    $("modalClose").addEventListener("click", closeModal);
    $("modalBackdrop").addEventListener("click", e => {
      if (e.target === $("modalBackdrop")) closeModal();
    });
    $("journalButton").addEventListener("click", () => window.dispatchEvent(new Event("vetlife:journal")));
    $("faqButton").addEventListener("click", showFAQ);
    $("helpButton").addEventListener("click", showFAQ);

    return { render, toast, openModal, closeModal, levelChoice, showJournal, startTaskGame };
  }

  VL.ui = { createUI };
})();
