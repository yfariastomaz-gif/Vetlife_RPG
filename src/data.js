(() => {
const VL = (window.VetLife = window.VetLife || {});
const WORLD_WIDTH = 1600;
const WORLD_HEIGHT = 1200;

const CHARACTERS = [
  {
    id: "mimi",
    name: "Mimi",
    animal: "🐱",
    sprite: "mimi",
    companionSprite: "cat_orange",
    title: "A cuidadora",
    skill: "Higiene e cuidado",
    bonus: "Ganha +2 moedas e +3 pts em banho, escovação e limpeza.",
    color: "#e84a70"
  },
  {
    id: "thor",
    name: "Thor",
    animal: "🐶",
    sprite: "thor",
    companionSprite: "dog_golden",
    title: "O aventureiro",
    skill: "Energia e agilidade",
    bonus: "Ganha +2 moedas e +3 pts em passeios, recreação e conforto.",
    color: "#322c2a"
  },
  {
    id: "pipoca",
    name: "Pipoca",
    animal: "🐰",
    sprite: "pipoca",
    companionSprite: "rabbit_cream",
    title: "A estrategista",
    skill: "Atenção e precisão",
    bonus: "Ganha +2 moedas e +3 pts em organização, alimentação e fichas.",
    color: "#4f8a4b"
  }
];

// 15 regiões do mapa grande (1600x1200) — cada nível desbloqueia uma nova parte!
const MAP_AREAS = [
  {
    id: "central",
    unlockLevel: 1,
    name: "Pátio Central & Recepção",
    desc: "Coração da clínica com recepção, bebedouro e comedouros.",
    x: 520, y: 360, w: 560, h: 430,
    terrace: "center"
  },
  {
    id: "bath_wing",
    unlockLevel: 2,
    name: "Ala de Banho & Tosa",
    desc: "Casa de banho rústica com banheira de espuma e secagem.",
    x: 1080, y: 360, w: 480, h: 220,
    terrace: "center"
  },
  {
    id: "groom_deck",
    unlockLevel: 3,
    name: "Deck de Escovação",
    desc: "Varanda arborizada para cuidados delicados com a pelagem.",
    x: 1080, y: 580, w: 480, h: 210,
    terrace: "center"
  },
  {
    id: "consult_wing",
    unlockLevel: 4,
    name: "Consultório Veterinário",
    desc: "Clínica equipada para check-ups e preparo de atendimento.",
    x: 40, y: 360, w: 480, h: 220,
    terrace: "center"
  },
  {
    id: "kennel_terrace",
    unlockLevel: 5,
    name: "Terraço Sul & Alojamento",
    desc: "Área tranquila com caminhas aconchegantes para descanso.",
    x: 520, y: 790, w: 400, h: 370,
    terrace: "south"
  },
  {
    id: "play_park",
    unlockLevel: 6,
    name: "Parque de Recreação",
    desc: "Gramado cercado com bolinhas, túneis e brinquedos.",
    x: 40, y: 580, w: 480, h: 240,
    terrace: "center"
  },
  {
    id: "forest_walk",
    unlockLevel: 7,
    name: "Trilha do Bosque",
    desc: "Caminho sombreado por pinheiros para passeios revigorantes.",
    x: 40, y: 820, w: 480, h: 340,
    terrace: "south"
  },
  {
    id: "storage_yard",
    unlockLevel: 8,
    name: "Depósito & Estoque",
    desc: "Galpão de suprimentos, caixas e reposição diária.",
    x: 920, y: 790, w: 340, h: 370,
    terrace: "south"
  },
  {
    id: "turtle_pond",
    unlockLevel: 9,
    name: "Lagoa das Tartarugas",
    desc: "Lago cristalino cercado por pedras e vegetação aquática.",
    x: 1260, y: 790, w: 300, h: 370,
    terrace: "south"
  },
  {
    id: "recovery_annex",
    unlockLevel: 10,
    name: "Ala de Recuperação",
    desc: "Anexo elevado e silencioso para observação de pacientes.",
    x: 40, y: 40, w: 320, h: 320,
    terrace: "north"
  },
  {
    id: "herb_garden",
    unlockLevel: 11,
    name: "Horta de Petiscos Naturais",
    desc: "Canteiros cultivados para preparar petiscos saudáveis.",
    x: 360, y: 40, w: 280, h: 320,
    terrace: "north"
  },
  {
    id: "triage_room",
    unlockLevel: 12,
    name: "Sala de Triagem & Curativos",
    desc: "Posto avançado de organização de kits simulados.",
    x: 640, y: 40, w: 280, h: 320,
    terrace: "north"
  },
  {
    id: "hilltop_lookout",
    unlockLevel: 13,
    name: "Mirante da Colina Norte",
    desc: "Trilha panorâmica no topo da colina para passeios especiais.",
    x: 920, y: 40, w: 240, h: 320,
    terrace: "north"
  },
  {
    id: "event_pavilion",
    unlockLevel: 14,
    name: "Pavilhão de Eventos",
    desc: "Espaço festivo para feiras de adoção e encontros.",
    x: 1160, y: 40, w: 220, h: 320,
    terrace: "north"
  },
  {
    id: "sanctuary",
    unlockLevel: 15,
    name: "Santuário Dourado VetLife",
    desc: "Jardim lendário que celebra o domínio total da clínica.",
    x: 1380, y: 40, w: 180, h: 320,
    terrace: "north"
  }
];

const TASKS = {
  easy: [
    { minLevel: 1, name: "Repor a ração dos comedouros", place: "food", action: "food", deadline: 10, detail: "Despeje a porção ideal sem transbordar." },
    { minLevel: 1, name: "Trocar a água dos bebedouros", place: "water", action: "water", deadline: 11, detail: "Encha o bebedouro até a marca de água fresca." },
    { minLevel: 1, name: "Conferir fichas dos pacientes", place: "reception", action: "records", deadline: 12, detail: "Combine e carimbe os prontuários certos." },
    { minLevel: 1, name: "Limpar a recepção", place: "reception", action: "clean", deadline: 13, detail: "Varra pegadas e poeira do piso." },
    { minLevel: 1, name: "Conferir o conforto dos animais", place: "central_pet", action: "comfort", deadline: 14, detail: "Faça carinho suave para acalmar o paciente." },
    { minLevel: 1, name: "Conferir a agenda da clínica", place: "reception", action: "agenda", deadline: 15, detail: "Encaixe os horários livres dos atendimentos." },
    { minLevel: 1, name: "Preparar um petisco autorizado", place: "food", action: "treat", deadline: 16, detail: "Misture apenas ingredientes saudáveis." },
    { minLevel: 2, name: "Dar banho em um paciente", place: "bath", action: "bath", deadline: 11, detail: "Ensaboe com o mouse e enxágue a espuma." },
    { minLevel: 3, name: "Escovar o pelo de um animal", place: "groom", action: "groom", deadline: 13, detail: "Deslize a escova para desfazer os nós." }
  ],
  medium: [
    { minLevel: 2, name: "Organizar materiais de higiene", place: "bath", action: "organize", deadline: 13, detail: "Encaixe cada item no espaço da prateleira." },
    { minLevel: 4, name: "Preparar a sala para consulta", place: "consult", action: "prepare", deadline: 14, detail: "Prepare iluminação, toalha e mesa." },
    { minLevel: 5, name: "Higienizar o ambiente do alojamento", place: "kennel", action: "clean", deadline: 12, detail: "Deixe as baias brilhando para os pets." },
    { minLevel: 5, name: "Conferir descanso no alojamento", place: "kennel", action: "comfort", deadline: 15, detail: "Acalme os pacientes com carinho leve." },
    { minLevel: 6, name: "Organizar e brincar na recreação", place: "play", action: "play", deadline: 14, detail: "Rebata a bolinha para o pet se divertir." },
    { minLevel: 6, name: "Limpar a área de recreação", place: "play", action: "clean", deadline: 15, detail: "Remova a lama do gramado de lazer." },
    { minLevel: 7, name: "Passear pela Trilha do Bosque", place: "yard", action: "walk", deadline: 12, detail: "Guie o cão desviando de poças e pedras." },
    { minLevel: 8, name: "Repor materiais do estoque", place: "storage", action: "restock", deadline: 16, detail: "Separe as caixas nas estantes corretas." },
    { minLevel: 9, name: "Renovar água da Lagoa", place: "pond", action: "water", deadline: 15, detail: "Complete o nível cristalino da lagoa." }
  ],
  hard: [
    { minLevel: 4, name: "Preparar kit de curativo simulado", place: "consult", action: "kit", deadline: 12, detail: "Monte a bandeja estéril na ordem exata." },
    { minLevel: 10, name: "Acompanhar paciente em recuperação", place: "recovery", action: "comfort", deadline: 17, detail: "Transmita calma na ala silenciosa." },
    { minLevel: 11, name: "Preparar petisco da Horta Natural", place: "garden", action: "treat", deadline: 14, detail: "Selecione ervas e petiscos da horta." },
    { minLevel: 12, name: "Montar kit da Ala de Triagem", place: "triage", action: "kit", deadline: 13, detail: "Organize gaze, soro e faixa em sequência." },
    { minLevel: 13, name: "Passeio panorâmico no Mirante", place: "hilltop", action: "walk", deadline: 15, detail: "Caminhada pela colina desviando de obstáculos." },
    { minLevel: 14, name: "Organizar Pavilhão de Eventos", place: "pavilion", action: "organize", deadline: 16, detail: "Arrume os itens para a feira de adoção." },
    { minLevel: 15, name: "Celebrar no Santuário Dourado", place: "sanctuary", action: "play", deadline: 17, detail: "Brinque com os pets no jardim final." },
    { minLevel: 8, name: "Organizar inventário do depósito", place: "storage", action: "restock", deadline: 14, detail: "Classifique todas as caixas que chegam." },
    { minLevel: 1, name: "Atualizar registros da recepção", place: "reception", action: "records", deadline: 13, detail: "Carimbe todas as fichas de acompanhamento." }
  ]
};

const FAQ = [
  {
    category: "Como jogar",
    items: [
      ["Como eu me movimento?", "Use WASD ou as setas do teclado para andar pelo mapa grande da clínica."],
      ["Como realizo uma missão?", "Siga os marcadores dourados (!) no mapa ou minimapa, aproxime-se da estação ou pet e pressione E ou Espaço."],
      ["Como funciona cada minigame?", "Cada tipo de tarefa tem seu próprio minigame animado! Use o mouse (mover, esfregar, segurar, arrastar) ou teclado conforme a instrução na tela."],
      ["Como encerro o expediente?", "Use o botão Encerrar dia. O jogo calcula as tarefas concluídas, atrasos e evolução de nível."]
    ]
  },
  {
    category: "Mapa e Desbloqueios",
    items: [
      ["Como desbloqueio novas áreas?", "O mapa possui 15 áreas conectadas! Ao completar todas as tarefas do dia e encerrar o expediente, você sobe de nível e desbloqueia uma nova região."],
      ["Para que serve o minimapa?", "No canto superior direito do jogo há um minimapa mostrando áreas abertas, áreas bloqueadas e pontos dourados onde existem missões pendentes."]
    ]
  },
  {
    category: "Níveis e pontuação",
    items: [
      ["Quantas tarefas preciso cumprir?", "Níveis 1 a 5: 5 tarefas. Níveis 6 a 10: 15 tarefas. Níveis 11 a 15: 20 tarefas por dia."],
      ["O que acontece se atrasar?", "Uma missão concluída após o prazo rende menos pontos (4 pts e 1 moeda). Missões não concluídas geram penalidade no fechamento do dia."],
      ["Posso perder nível?", "Se sua pontuação ficar negativa, você perde um nível (quando estiver acima do nível 1)."]
    ]
  },
  {
    category: "Personagens e Cuidados",
    items: [
      ["Quem são os personagens?", "Mimi é especialista em higiene; Thor em energia e passeios; Pipoca em organização e alimentação."],
      ["Posso trocar de personagem?", "Ao subir de nível, você poderá escolher outro personagem ou continuar com o atual."],
      ["As tarefas médicas são reais?", "Não. Curativos e atividades clínicas são simulações lúdicas e fictícias, sem ensinar ou substituir procedimentos veterinários reais."]
    ]
  }
];

VL.data = { WORLD_WIDTH, WORLD_HEIGHT, CHARACTERS, MAP_AREAS, TASKS, FAQ };
})();
