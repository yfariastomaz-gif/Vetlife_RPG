export const CHARACTERS = [
  { id: "mimi", name: "Mimi", animal: "🐱", title: "A cuidadora", skill: "Higiene e cuidado", bonus: "Ganha +2 moedas em tarefas de banho e limpeza.", color: "#e9a34d" },
  { id: "thor", name: "Thor", animal: "🐶", title: "O aventureiro", skill: "Energia e agilidade", bonus: "Ganha +2 moedas em passeios e recreação.", color: "#b97945" },
  { id: "pipoca", name: "Pipoca", animal: "🐰", title: "A estrategista", skill: "Atenção e precisão", bonus: "Ganha +2 moedas em organização e alimentação.", color: "#e8dfce" }
];

export const TASKS = {
  easy: [
    { name: "Dar banho em um paciente", place: "bath", action: "bath", deadline: 10, detail: "Deixe o pet limpinho e confortável." },
    { name: "Repor a ração dos comedouros", place: "food", action: "food", deadline: 11, detail: "Confira os potes de alimentação." },
    { name: "Trocar a água dos bebedouros", place: "water", action: "water", deadline: 12, detail: "Água fresca para todos os pacientes." },
    { name: "Escovar o pelo de um animal", place: "groom", action: "groom", deadline: 13, detail: "Cuide do pelo com delicadeza." },
    { name: "Organizar os brinquedos", place: "play", action: "play", deadline: 14, detail: "Prepare a área de recreação." },
    { name: "Higienizar os potes", place: "food", action: "clean", deadline: 15, detail: "Limpeza dos utensílios da clínica." },
    { name: "Conferir o conforto dos animais", place: "kennel", action: "comfort", deadline: 16, detail: "Veja se todos estão acomodados." }
  ],
  medium: [
    { name: "Passear com um cachorro", place: "yard", action: "walk", deadline: 10, detail: "Um passeio acompanhado pela área externa." },
    { name: "Preparar um petisco autorizado", place: "food", action: "treat", deadline: 11, detail: "Siga as orientações registradas pelo tutor." },
    { name: "Limpar a área de recreação", place: "play", action: "clean", deadline: 12, detail: "Deixe o espaço pronto para brincar." },
    { name: "Organizar materiais de higiene", place: "bath", action: "organize", deadline: 13, detail: "Separe e organize os materiais." },
    { name: "Preparar a sala para consulta", place: "consult", action: "prepare", deadline: 14, detail: "Organize o ambiente de atendimento." },
    { name: "Conferir fichas dos pacientes", place: "reception", action: "records", deadline: 15, detail: "Confira os registros fictícios." },
    { name: "Repor materiais da clínica", place: "storage", action: "restock", deadline: 16, detail: "Confira os materiais de uso diário." }
  ],
  hard: [
    { name: "Higienizar o ambiente de um paciente", place: "kennel", action: "clean", deadline: 10, detail: "Faça a higienização completa do espaço." },
    { name: "Organizar a sala de atendimento", place: "consult", action: "organize", deadline: 11, detail: "Prepare o consultório para a próxima consulta." },
    { name: "Preparar materiais para curativo simulado", place: "consult", action: "kit", deadline: 12, detail: "Atividade fictícia de organização, sem procedimento real." },
    { name: "Atualizar os registros de acompanhamento", place: "reception", action: "records", deadline: 13, detail: "Organize os registros fictícios dos pacientes." },
    { name: "Limpar a recepção", place: "reception", action: "clean", deadline: 14, detail: "Mantenha a entrada acolhedora." },
    { name: "Preparar o espaço de recuperação", place: "kennel", action: "prepare", deadline: 15, detail: "Deixe o espaço confortável." },
    { name: "Conferir a agenda da clínica", place: "reception", action: "agenda", deadline: 16, detail: "Confira os atendimentos fictícios do dia." },
    { name: "Acompanhar um paciente em observação", place: "kennel", action: "comfort", deadline: 17, detail: "Observe o conforto do animal e avise a equipe." }
  ]
};

export const FAQ = [
  { category: "Como jogar", items: [
    ["Como eu me movimento?", "Use WASD ou as setas do teclado para andar pelo mapa."],
    ["Como realizo uma missão?", "Aproxime-se do local indicado pelo marcador dourado e pressione E ou Espaço."],
    ["Como vejo as missões?", "As missões do dia aparecem no painel à direita. Cada uma informa o local e o prazo."],
    ["Como encerro o expediente?", "Use o botão Encerrar dia. O jogo calcula as tarefas concluídas, atrasos e penalidades."]
  ]},
  { category: "Níveis e pontuação", items: [
    ["Quantas tarefas preciso cumprir?", "Níveis 1 a 5: 5 tarefas. Níveis 6 a 10: 15 tarefas. Níveis 11 a 15: 20 tarefas por dia."],
    ["Como subo de nível?", "Conclua todas as tarefas do dia e encerre o expediente."],
    ["O que acontece se atrasar?", "Uma missão concluída após o prazo rende menos pontos. Missões não concluídas geram penalidade no fechamento do dia."],
    ["Posso perder nível?", "Se sua pontuação ficar negativa, você perde um nível (quando estiver acima do nível 1)."]
  ]},
  { category: "Personagens", items: [
    ["Quem são os personagens?", "Mimi é especialista em higiene; Thor em energia e passeios; Pipoca em organização e atenção."],
    ["Posso trocar de personagem?", "Ao subir de nível, você poderá escolher outro personagem ou continuar com o atual."],
    ["A habilidade muda o jogo?", "Sim. Cada personagem recebe bônus em tipos específicos de tarefas."]
  ]},
  { category: "Cuidados com os pets", items: [
    ["Posso administrar medicamentos?", "Não há administração real de medicamentos neste jogo. Qualquer medicamento exige orientação de médico-veterinário."],
    ["As tarefas médicas são reais?", "Não. Curativos e atividades clínicas são simulações de organização, sem ensinar procedimentos veterinários."],
    ["Quais animais aparecem?", "A clínica tem cães, gatos e coelhos como pacientes fictícios."]
  ]}
];
