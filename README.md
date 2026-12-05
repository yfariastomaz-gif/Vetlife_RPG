# 🐾 VetLife RPG — Clínica & Companhia

> Um jogo 2D de aventura, simulação e gerenciamento de rotina veterinária em estética **pixel art**, desenvolvido integralmente em **HTML5 Canvas, CSS3 e JavaScript puro (ES Modules)** — sem necessidade de frameworks, build steps, chaves de API ou servidor backend.

---

## 📋 Índice

- [Visão Geral](#-visão-geral)
- [Funcionalidades Principais](#-funcionalidades-principais)
- [Personagens e Especializações](#-personagens-e-especializações)
- [Mapa da Clínica e Mundo Interativo](#-mapa-da-clínica-e-mundo-interativo)
- [Sistema de Missões, Níveis e Economia](#-sistema-de-missões-níveis-e-economia)
- [Minigames das Tarefas Diárias](#-minigames-das-tarefas-diárias)
- [Interface, HUD e Persistência](#-interface-hud-e-persistência)
- [Controles](#-controles)
- [Como Executar o Projeto](#-como-executar-o-projeto)
- [Arquitetura e Estrutura de Arquivos](#-arquitetura-e-estrutura-de-arquivos)
- [Avisos e Próximos Passos](#-avisos-e-próximos-passos)

---

## 🎯 Visão Geral

Em **VetLife RPG — Clínica & Companhia**, você assume o turno diário de uma clínica veterinária acolhedora. Entre **08:00 e 20:00**, sua missão é explorar o pátio e as estações da clínica, cumprir as tarefas atribuídas dentro do prazo por meio de minigames interativos, acumular **pontos**, **moedas** e **XP**, e evoluir sua carreira do nível **1 ao 15**.

O projeto foi desenhado como um protótipo jogável completo, responsivo e leve, combinando exploração top-down em Canvas pixelado com painéis modernos de gerenciamento lateral.

---

## ✨ Funcionalidades Principais

- **Exploração 2D em Pixel Art**: Mapa interativo renderizado em baixa resolução (`480×300`) e ampliado para `960×600` sem suavização (`imageSmoothingEnabled = false` e `image-rendering: pixelated`).
- **3 Personagens Jogáveis com Bônus Únicos**: Mimi, Thor e Pipoca possuem especializações que aumentam as recompensas em categorias específicas de tarefas.
- **22 Tarefas Distintas em 3 Faixas de Dificuldade**: Distribuição dinâmica de missões diárias conforme o nível do jogador.
- **4 Minigames Integrados**: Cada tarefa exige a conclusão de um minigame temático antes de ser contabilizada.
- **Gestão de Tempo e Prazos**: Relógio de expediente (`08:00` às `20:00`) com bônus por pontualidade e penalidades por atraso ou pendências.
- **Diário de Expedientes e Central de Ajuda (FAQ)**: Histórico dos últimos 8 dias jogados e perguntas frequentes organizadas por categoria.
- **Salvamento Automático Local**: Todo o progresso é persistido automaticamente no `localStorage` do navegador.

---

## 🧑‍⚕️ Personagens e Especializações

Ao subir de nível (concluindo todas as missões do dia), o jogo oferece a opção de **manter o personagem atual ou trocar** para experimentar outra especialização.

| Personagem | Título | Área de Especialização | Ações com Bônus (`action`) | Bônus no Prazo |
| :--- | :--- | :--- | :--- | :--- |
| 🐱 **Mimi** | A cuidadora | Higiene e cuidado | `bath`, `groom`, `clean` | `+3 pts` e `+2 moedas` extras |
| 🐶 **Thor** | O aventureiro | Energia e agilidade | `walk`, `play`, `comfort` | `+3 pts` e `+2 moedas` extras |
| 🐰 **Pipoca** | A estrategista | Atenção e precisão | `organize`, `food`, `records`, `restock` | `+3 pts` e `+2 moedas` extras |

---

## 🗺️ Mapa da Clínica e Mundo Interativo

O cenário (`960×600` em coordenadas do mundo) conta com gramado quadriculado em estilo tile, caminhos pavimentados, cerca de madeira, árvores e canteiros decorativos, além de edificações, estações de trabalho e pacientes.

### 🏥 Setores da Clínica (Edificações)
| Setor | Rótulo no Mapa | Descrição |
| :--- | :--- | :--- |
| `reception` | **RECEPÇÃO** | Entrada acolhedora, controle de fichas e agenda clínica |
| `consult` | **CONSULTÓRIO** | Preparação de sala de atendimento e kits simulados |
| `bath` | **BANHO & TOSA** | Higiene dos pacientes e organização de materiais |
| `kennel` | **ALOJAMENTO** | Conforto, higienização, observação e recuperação |
| `play` | **RECREAÇÃO** | Organização de brinquedos e limpeza da área de lazer |
| `storage` | **ESTOQUE** | Reposição de suprimentos de uso diário |

### 📍 Estações Interativas e Pacientes
Para interagir, aproxime-se a menos de `58px` de uma estação ou paciente (um círculo dourado tracejado e o aviso `E INTERAGIR` aparecerão):

- **Estações (`props`)**:
  - 🥣 **Alimentação** (`food`)
  - 🚰 **Bebedouro** (`water`)
  - 🪮 **Escovação** (`groom`)
  - 🌳 **Passeio** (`yard`)
  - 📋 **Fichas** (`reception`)
  - 🩺 **Atendimento** (`consult`)
- **Pacientes Fictícios (`pets`)**:
  - 🐶 **Bidu** (Cão)
  - 🐱 **Luna** (Gata)
  - 🐰 **Pipoca** (Coelha)

> **Dica de jogabilidade**: A interação prioriza a missão pendente cujo `place` corresponde ao alvo próximo (ou ações compatíveis ao interagir diretamente com um paciente). Caso não haja correspondência direta, a próxima missão disponível da fila é iniciada.

---

## 📈 Sistema de Missões, Níveis e Economia

### Progressão de Níveis e Patentes
O jogo vai do **Nível 1 ao Nível 15**, ajustando o volume de tarefas diárias e desbloqueando novas dificuldades:

| Faixa de Nível | Patente (`Rank`) | Missões por Dia | Pool de Tarefas Desbloqueadas |
| :--- | :--- | :---: | :--- |
| **Níveis 1 – 5** | `APRENDIZ` | **5** | Fácil (`easy`) |
| **Níveis 6 – 10** | `CUIDADOR` | **15** | Fácil + Médio (`easy` + `medium`) |
| **Níveis 11 – 15** | `ESPECIALISTA` | **20** | Fácil + Médio + Difícil (`easy` + `medium` + `hard`) |

### Regras de Pontuação, Moedas e XP
- **Missão concluída dentro do prazo (`hora <= deadline`)**:
  - Recompensa padrão: **+12 pontos**, **+5 moedas** e **+12 XP**.
  - Com bônus de especialização do personagem: **+15 pontos**, **+7 moedas** e **+15 XP**.
- **Missão concluída fora do prazo (`hora > deadline`)**:
  - Recompensa reduzida: **+4 pontos**, **+1 moeda** e **+4 XP** (sem bônus de especialização).
- **Relógio do Turno**:
  - O dia começa sempre às **08:00**.
  - O botão **Avançar 1h →** adianta o relógio em 1 hora até o limite de **20:00**.
- **Encerramento do Dia (`Encerrar dia`)**:
  - **Missões pendentes dentro do prazo**: penalidade de **−3 pontos** cada.
  - **Missões pendentes atrasadas**: penalidade de **−8 pontos** cada.
  - **Subir de nível**: ao encerrar o dia com **0 missões pendentes** (e nível `< 15`), você sobe `+1` nível, zera o contador da barra de XP do nível e pode escolher trocar de personagem.
  - **Perda de nível**: caso a pontuação fique negativa (`points < 0`) e o nível seja maior que 1, você perde `1` nível e os pontos são zerados.

<details>
<summary><strong>📚 Catálogo Completo das 22 Tarefas Diárias</strong></summary>

#### 🟢 Nível Fácil (`easy`)
| Tarefa | Local (`place`) | Ação (`action`) | Prazo |
| :--- | :--- | :--- | :---: |
| Dar banho em um paciente | `bath` | `bath` | 10:00 |
| Repor a ração dos comedouros | `food` | `food` | 11:00 |
| Trocar a água dos bebedouros | `water` | `water` | 12:00 |
| Escovar o pelo de um animal | `groom` | `groom` | 13:00 |
| Organizar os brinquedos | `play` | `play` | 14:00 |
| Higienizar os potes | `food` | `clean` | 15:00 |
| Conferir o conforto dos animais | `kennel` | `comfort` | 16:00 |

#### 🟡 Nível Médio (`medium`)
| Tarefa | Local (`place`) | Ação (`action`) | Prazo |
| :--- | :--- | :--- | :---: |
| Passear com um cachorro | `yard` | `walk` | 10:00 |
| Preparar um petisco autorizado | `food` | `treat` | 11:00 |
| Limpar a área de recreação | `play` | `clean` | 12:00 |
| Organizar materiais de higiene | `bath` | `organize` | 13:00 |
| Preparar a sala para consulta | `consult` | `prepare` | 14:00 |
| Conferir fichas dos pacientes | `reception` | `records` | 15:00 |
| Repor materiais da clínica | `storage` | `restock` | 16:00 |

#### 🔴 Nível Difícil (`hard`)
| Tarefa | Local (`place`) | Ação (`action`) | Prazo |
| :--- | :--- | :--- | :---: |
| Higienizar o ambiente de um paciente | `kennel` | `clean` | 10:00 |
| Organizar a sala de atendimento | `consult` | `organize` | 11:00 |
| Preparar materiais para curativo simulado | `consult` | `kit` | 12:00 |
| Atualizar os registros de acompanhamento | `reception` | `records` | 13:00 |
| Limpar a recepção | `reception` | `clean` | 14:00 |
| Preparar o espaço de recuperação | `kennel` | `prepare` | 15:00 |
| Conferir a agenda da clínica | `reception` | `agenda` | 16:00 |
| Acompanhar um paciente em observação | `kennel` | `comfort` | 17:00 |

</details>

---

## 🎮 Minigames das Tarefas Diárias

Nenhuma tarefa é marcada automaticamente: ao interagir, um modal interativo abre um entre **4 minigames** conforme o tipo da ação:

1. **Banho / Mutirão de Limpeza** (`bath`, `groom`, `clean`)
   - *Mecânica*: Toque em todos os **6 pontos brilhantes/espuma** (`🫧`, `💧`, `🧼`, `✨`, `🧹`, `🧽`) para finalizar a limpeza.
2. **Hora do Cuidado** (`food`, `water`, `treat`)
   - *Mecânica*: Escolha o item correto adequado ao paciente em **3 etapas consecutivas** (ex.: diferenciar *Água fresca*, *Petisco autorizado* ou *Ração adequada* de itens impróprios).
3. **Passeio Divertido** (`walk`, `play`, `comfort`)
   - *Mecânica*: Observe e repita corretamente uma **sequência de 5 direções** (`↑`, `→`, `↓`, `←`). Errar um passo reinicia a sequência.
4. **Organização Relâmpago** (`organize`, `prepare`, `records`, `restock`, `kit`, `agenda`)
   - *Mecânica*: Jogo da memória com **6 cartas (3 pares)** de equipamentos da clínica (`🩺`, `🧴`, `🧤`).

---

## 🖥️ Interface, HUD e Persistência

- **Barra Superior (`Topbar`)**: Exibe o logotipo VetLife, o relógio do turno ao vivo, botão de som (`♫`, com feedback de estado) e acesso rápido à Ajuda (`?`).
- **Área do Mundo**: Canvas pixelado com dica de controles, indicador de localização atual no rodapé e prompt flutuante de interação.
- **Painel Lateral (`Sidebar`)**:
  - **Seu Perfil**: Avatar do personagem, patente, nível, barra de XP (`0–100`), pontuação total, progresso de missões e saldo de moedas.
  - **Missões do Dia**: Barra de progresso, lista rolável com status (`✓` concluída, `!` atrasada ou número da missão), prazo individual e botão **Avançar 1h →**.
  - **Central da Clínica**: Atalhos para **Diário** (histórico dos últimos 8 expedientes), **Ajuda** (FAQ em `<details>`) e **Encerrar dia**.
- **Persistência (`localStorage`)**:
  - Chave de armazenamento: `vetlife-rpg-save-v1`.
  - Salva automaticamente ao carregar, concluir missões, avançar o relógio, fechar modais, trocar de personagem, encerrar o dia e ao fechar a aba (`beforeunload`).

---

## ⌨️ Controles

| Entrada | Ação |
| :--- | :--- |
| `W` `A` `S` `D` ou `↑` `↓` `←` `→` | Movimentar o personagem pelo mapa (velocidade de `190 px/s` normalizada nas diagonais) |
| `E` ou `Espaço` | Interagir com o animal ou estação próxima |
| **Mouse / Clique** | Jogar os minigames, avançar horário, abrir Diário/FAQ e encerrar o dia |

---

## 🚀 Como Executar o Projeto

> **Importante**: O projeto utiliza **JavaScript ES Modules** (`<script type="module" src="./src/main.js">`). Por políticas de segurança (CORS) dos navegadores, ele deve ser servido via HTTP local e **não** aberto diretamente via `file://`.

### Opção 1: Visual Studio Code + Live Server (Recomendado)
1. Clone este repositório ou baixe os arquivos do projeto:
   ```bash
   git clone https://github.com/yfariastomaz-gif/Vetlife_RPG.git
   ```
2. Abra a pasta do projeto no **Visual Studio Code**.
3. Instale a extensão **Live Server** (Ritwick Dey), caso ainda não possua.
4. Clique com o botão direito em `index.html` e selecione **Open with Live Server** (o arquivo `.vscode/settings.json` já define a porta `5500`).

### Opção 2: Servidor HTTP com Python
No terminal, dentro da pasta raiz do projeto:
```bash
python -m http.server 8000
```
Depois, acesse `http://localhost:8000` no navegador.

### Opção 3: Servidor HTTP com Node.js
```bash
npx serve .
```

---

## 🧱 Arquitetura e Estrutura de Arquivos

```text
Vetlife_RPG/
├── .vscode/
│   └── settings.json   # Configuração de encoding UTF-8, formatOnSave e porta 5500 do Live Server
├── index.html          # Estrutura semântica da aplicação, HUD, canvas e container de modais
├── README.md           # Documentação técnica e guia completo do jogo
└── src/
    ├── data.js         # Dados estáticos: personagens (CHARACTERS), tarefas (TASKS) e perguntas (FAQ)
    ├── main.js         # Ponto de entrada: game loop (requestAnimationFrame), input de teclado e eventos
    ├── state.js        # Regras de negócio, geração de missões, pontuação, progressão e localStorage
    ├── styles.css      # Design system, responsividade, tema pixel-art e estilos dos minigames
    ├── ui.js           # Manipulação do DOM, toasts, modais, Diário, FAQ e lógica dos 4 minigames
    └── world.js        # Renderização Canvas offscreen em baixa resolução, mapa, NPCs/pets e colisão de proximidade
```

---

## 📌 Avisos e Próximos Passos

- **Caráter Fictício**: Todas as atividades clínicas, fichas, curativos simulados e cuidados presentes neste jogo são **100% fictícios** e voltados ao entretenimento e organização lúdica. Não há administração real de medicamentos; procedimentos reais exigem sempre orientação de médico-veterinário.
- **Possíveis Evoluções Futuras**:
  - Implementação completa de efeitos sonoros (Web Audio API / arquivos `.wav`) vinculados ao botão de som (`♫`).
  - Substituição dos placeholders visuais (formas Canvas e emojis) por spritesheets pixel-art personalizadas e animações direcionais de caminhada.
  - Loja de melhorias para a clínica utilizando as moedas acumuladas.
  - Expansão de mapas internos acessíveis ao entrar em cada edificação.
