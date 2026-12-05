# 🐾 VetLife RPG — Clínica & Companhia

> Um jogo 2D de aventura, simulação e gerenciamento de rotina veterinária em **pixel art 16-bit** (inspirado em RPGs de fazenda clássicos), desenvolvido integralmente em **HTML5 Canvas, CSS3 e JavaScript puro** — sem necessidade de frameworks, build steps, chaves de API ou servidor backend.

---

## 📱 Baixar e Instalar no Android (APK)

Você pode instalar o **VetLife RPG** diretamente no seu celular Android usando o arquivo APK incluído no repositório:

- ⬇️ **[Baixar VetLife-RPG.apk (Direto do Repositório)](https://github.com/yfariastomaz-gif/Vetlife_RPG/raw/main/VetLife-RPG.apk)** (`3,63 MB`)
- 📦 **[Baixar pela Página de Releases (Versão mais recente)](https://github.com/yfariastomaz-gif/Vetlife_RPG/releases/download/latest-apk/VetLife-RPG.apk)**

### Passo a passo para instalar no celular:
1. Toque no link acima pelo navegador do seu Android para baixar o arquivo `VetLife-RPG.apk` (ou copie o arquivo [VetLife-RPG.apk](./VetLife-RPG.apk) para o celular).
2. Abra o arquivo baixado na barra de notificações ou no gerenciador de arquivos (**Downloads**).
3. Se o Android solicitar permissão de segurança, toque em **Configurações** → ative **Permitir desta fonte** (*Fontes desconhecidas*).
4. Toque em **Instalar** e abra o aplicativo **VetLife RPG** na tela inicial!

---

## 📋 Índice

- [Baixar e Instalar no Android (APK)](#-baixar-e-instalar-no-android-apk)
- [Visão Geral](#-visão-geral)
- [Destaques da Nova Versão](#-destaques-da-nova-versão)
- [Personagens e Especializações](#-personagens-e-especializações)
- [Mapa Grande e Desbloqueio Progressivo (15 Áreas)](#-mapa-grande-e-desbloqueio-progressivo-15-áreas)
- [15 Minigames Animados e Interativos](#-15-minigames-animados-e-interativos)
- [Sistema de Missões, Níveis e Economia](#-sistema-de-missões-níveis-e-economia)
- [Interface, HUD e Persistência](#-interface-hud-e-persistência)
- [Controles](#-controles)
- [Como Executar o Projeto](#-como-executar-o-projeto)
- [Arquitetura e Estrutura de Arquivos](#-arquitetura-e-estrutura-de-arquivos)
- [Avisos e Próximos Passos](#-avisos-e-próximos-passos)

---

## 🎯 Visão Geral

Em **VetLife RPG — Clínica & Companhia**, você assume o turno diário de uma clínica veterinária acolhedora. Entre **08:00 e 20:00**, você explora um mundo amplo com câmera dinâmica, cuida de diversos pacientes (cães, gatos, tartarugas e coelhos), completa missões com prazos reais no relógio do jogo por meio de **minigames únicos e animados**, acumula **pontos**, **moedas** e **XP**, e expande sua clínica desbloqueando uma **nova região a cada nível (do 1 ao 15)**.

---

## ✨ Destaques da Nova Versão

- **Gráficos Pixel Art 16-bit Customizados (`src/sprites.js`)**:
  - Sprites em matrizes de pixel art geradas em offscreen canvas com contornos escuros, sombreamento e animações de caminhada em **4 direções** (`down`, `up`, `left`, `right`).
  - **15 Pacientes Únicos** em pixel art (gatos laranja, cinza, dourado, creme e preto; cães caramelo, husky com bandana, orelhudo, marrom e pastor; tartarugas verde e roxa; coelha branca).
  - Cenário estilo terraço com penhascos rochosos, escadarias de madeira, caminhos de terra texturizados, pinheiros e árvores frondosas em camadas, floreiras nas janelas, chaminés com fumaça animada, borboletas e lagoa cintilante.
- **Mapa Expansivo (`1600×1200`) com Câmera & Minimapa**:
  - Câmera em viewport pixelado (`480×300` ampliado para `960×600` sem suavização) que segue o jogador suavemente, com ordenação de profundidade 2.5D (Y-sorting) e **minimapa em tempo real** no canto superior direito indicando áreas abertas, bloqueadas e missões pendentes.
- **Desbloqueio por Nível (15 Regiões)**:
  - Cada novo nível alcançado abre fisicamente uma nova ala, trilha ou terraço do mapa!
- **15 Minigames Diferentes em Canvas Animado (`src/minigames.js`)**:
  - Cada tipo de tarefa possui sua própria mecânica com mouse/teclado e animação dedicada em tempo real.
- **Efeitos Sonoros Retrô (Web Audio API)**:
  - Áudio sintetizado em tempo real ativável pelo botão `♫` no topo.

- **Versão Android (APK & Controles Táteis)**:
  - Controles direcionais na tela (D-Pad + botão **E · INTERAGIR**) ativados automaticamente em celulares/tablets ou pelo botão `🎮` no topo.
  - Suporte a PWA (`manifest.json` + `icon.svg`) e pipeline automático de geração de **APK Android** via **GitHub Actions + Capacitor** (`.github/workflows/build-apk.yml`).

---

## 🧑‍⚕️ Personagens e Especializações

Ao subir de nível (concluindo todas as missões do dia), você pode **manter seu personagem ou trocar** para experimentar outra especialização:

| Personagem | Título | Área de Especialização | Ações com Bônus (`action`) | Bônus no Prazo |
| :--- | :--- | :--- | :--- | :--- |
| **Mimi** | A cuidadora | Higiene e cuidado | `bath`, `groom`, `clean` | `+3 pts` e `+2 moedas` extras |
| **Thor** | O aventureiro | Energia e agilidade | `walk`, `play`, `comfort` | `+3 pts` e `+2 moedas` extras |
| **Pipoca** | A estrategista | Atenção e precisão | `organize`, `food`, `records`, `restock`, `agenda` | `+3 pts` e `+2 moedas` extras |

---

## 🗺️ Mapa Grande e Desbloqueio Progressivo (15 Áreas)

O mundo (`1600×1200`) é dividido em **3 terraços** (Norte, Central e Sul) conectados por escadarias de madeira. Áreas ainda bloqueadas exibem barreira visual e placa de nível no mapa; ao tentar acessá-las antes da hora, um aviso informa em qual nível serão liberadas.

| Nível | Região Desbloqueada | Terraço | Pacientes / Estações Liberadas |
| :---: | :--- | :---: | :--- |
| **1** | **Pátio Central & Recepção** | Central | Recepção, Comedouros, Bebedouro Central · *Bidu* e *Luna* |
| **2** | **Ala de Banho & Tosa** | Central | Casa de Banho & Tosa · *Misty* (Gata Cinza) |
| **3** | **Deck de Escovação** | Central | Deck de Escovação · *Pipoca* (Coelha Branca) |
| **4** | **Consultório Veterinário** | Central | Mesa Clínica · *Nox* (Gato Preto) |
| **5** | **Terraço Sul & Alojamento** | Sul | Alojamento e Caminhas · *Rex* (Cão Orelhudo) |
| **6** | **Parque de Recreação** | Central | Parque com Brinquedos · *Bolt* (Cão Bandana) |
| **7** | **Trilha do Bosque** | Sul | Trilha entre Pinheiros · *Tuga* (Tartaruga Verde) |
| **8** | **Depósito & Estoque** | Sul | Galpão de Suprimentos · *Mel* (Gata Dourada) |
| **9** | **Lagoa das Tartarugas** | Sul | Lagoa Cristalina · *Ametista* (Tartaruga Roxa) |
| **10** | **Ala de Recuperação** | Norte | Ala Silenciosa · *Toby* (Cão Marrom) |
| **11** | **Horta de Petiscos Naturais** | Norte | Canteiros Cultivados · *Pérola* (Gata Creme) |
| **12** | **Sala de Triagem & Curativos** | Norte | Posto de Triagem · *Max* (Cão Pastor) |
| **13** | **Mirante da Colina Norte** | Norte | Trilha Panorâmica · *Cacau* (Cãozinho) |
| **14** | **Pavilhão de Eventos** | Norte | Espaço para Feiras de Adoção |
| **15** | **Santuário Dourado VetLife** | Norte | Jardim Final · *Estrela* (Gata Dourada) |

---

## 🎮 15 Minigames Animados e Interativos

Cada tarefa executada abre uma cena interativa em Canvas 60fps com animação e mecânica exclusivas:

| Ação (`action`) | Minigame | Mecânica & Animação |
| :--- | :--- | :--- |
| `bath` | **Banho de Espuma** | Mova o mouse para esfregar a esponja sobre a lama criando bolhas de sabão e depois enxágue com o chuveiro enquanto o pet balança na banheira. |
| `groom` | **Escovação Carinhosa** | Passe o mouse para frente e para trás com a escova sobre 6 nós na pelagem até soltar brilhos dourados. |
| `clean` | **Faxina na Clínica** | Movimente a vassoura com o mouse sobre 10 pegadas e sujeiras no piso até deixá-lo brilhando. |
| `food` | **Encher Comedouro** | Segure o botão do mouse na sacola para despejar grãos com física de queda no pote e pare na faixa verde (`75%–95%`). |
| `water` | **Trocar Bebedouro** | Segure no registro para despejar gotas de água animadas e preencher o tanque ondulante até a linha alvo. |
| `treat` | **Receita de Petisco** | Arraste os 3 ingredientes saudáveis (*Cenoura, Maçã, Frango*) até a tigela evitando itens proibidos (*Chocolate, Sabão*). |
| `walk` | **Passeio no Bosque** | Side-scroller animado! Mova o mouse (ou `W`/`S`, `↑`/`↓`) entre 3 faixas para desviar de poças de lama e pegar 5 ossinhos. |
| `play` | **Hora da Recreação** | Mova a barra horizontalmente com o mouse para rebater a bolinha 5 vezes para o pet correndo no gramado. |
| `comfort` | **Carinho Suave** | Mova o mouse **devagar** sobre o pet na almofada para subir a barra de calma com corações flutuantes (movimentos bruscos assustam!). |
| `organize` | **Organizar Prateleira** | Arraste e encaixe 4 itens (*Toalha, Escova, Sabão, Spray*) em suas molduras correspondentes na estante. |
| `prepare` | **Preparar Sala Clínica** | Clique nos 4 pontos da cena (*Abrir Cortina, Pano na Mesa, Almofada, Acender Luz*) para transformar e iluminar o consultório. |
| `records` | **Conferir Prontuários** | Analise o retrato pixel-art na ficha à esquerda e clique/carimbe a pasta correspondente do paciente em 3 rodadas. |
| `restock` | **Repor Estoque na Esteira** | Arraste as caixas que deslizam na esteira rolante até a prateleira da mesma cor (*Higiene, Ração, Lazer*). |
| `kit` | **Kit de Curativo Simulado** | Arraste os 4 materiais simulados (*1. Gaze → 2. Soro → 3. Faixa → 4. Tesoura*) na ordem numérica exata até a bandeja. |
| `agenda` | **Organizar Agenda do Dia** | Arraste os 3 cartões de pacientes para os horários livres (verdes) na tabela sem sobrepor horários ocupados. |

---

## 📈 Sistema de Missões, Níveis e Economia

- **Volume Diário por Patente**:
  - **Níveis 1 – 5 (`APRENDIZ`)**: **5 missões/dia**.
  - **Níveis 6 – 10 (`CUIDADOR`)**: **15 missões/dia**.
  - **Níveis 11 – 15 (`ESPECIALISTA`)**: **20 missões/dia**.
- **Prazos e Recompensas**:
  - **No prazo (`hora <= prazo`)**: `+12 pts` (`+15` se especializado), `+5 moedas` (`+7` se especializado) e XP equivalente.
  - **Fora do prazo (`hora > prazo`)**: `+4 pts`, `+1 moeda` e `+4 XP`.
- **Fechamento do Dia (`Encerrar dia`)**:
  - Pendências dentro do prazo descontam `−3 pts`; pendências atrasadas descontam `−8 pts`.
  - Concluir **todas as missões** do dia sobe `+1` nível (até o nível 15), desbloqueia a próxima área do mapa e oferece troca de personagem.
  - Pontuação negativa (`< 0`) em nível acima de 1 reduz `1` nível e zera a pontuação.

---

## 🖥️ Interface, HUD e Persistência

- **Topbar**: Marca VetLife, relógio do turno ao vivo (`08:00` – `20:00`), controle de som retrô (`♫`) e central de ajuda (`?`).
- **Sidebar**: Retrato pixel-art do personagem, contador de áreas desbloqueadas (`X/15`), barra de XP, pontos, moedas, lista de missões com status (`✓`, `!`, prazo), botão **Avançar 1h →**, **Diário** (histórico + grade de todas as 15 áreas do mapa) e **Encerrar dia**.
- **Salvamento Local (`localStorage`)**: Chave `vetlife-rpg-save-v2`, com salvamento automático contínuo e ao fechar a página (`beforeunload`).

---

## ⌨️ Controles

| Entrada | Ação |
| :--- | :--- |
| `W` `A` `S` `D` ou `↑` `↓` `←` `→` | Movimentar o personagem pelo mapa grande (desativa automaticamente durante modais) |
| `E` ou `Espaço` | Interagir com a estação ou paciente próximo |
| **Mouse / Touch** | Jogar todos os 15 minigames (mover, esfregar, segurar, arrastar, clicar) e navegar pela interface |

---

## 🚀 Como Executar o Projeto

### Opção 1: Abrir Diretamente no Navegador (`file://`)
1. Clone ou baixe o repositório:
   ```bash
   git clone https://github.com/yfariastomaz-gif/Vetlife_RPG.git
   ```
2. Dê um duplo clique em `index.html` para abrir diretamente no navegador (Chrome, Edge ou Firefox).

### Opção 2: Visual Studio Code + Live Server (Recomendado para desenvolvimento)
1. Abra a pasta do projeto no **VS Code**.
2. Clique com o botão direito em `index.html` e escolha **Open with Live Server** (porta `5500` pré-configurada em `.vscode/settings.json`).

### Opção 3: Python HTTP Server
```bash
python -m http.server 8000
```
Acesse `http://localhost:8000` no navegador.

### Opção 4: Node.js
```bash
npx serve .
```

### Opção 5: Android (APK via GitHub Actions ou PWA)
Como este projeto utiliza **Capacitor + GitHub Actions**, toda atualização enviada para a branch `main` gera automaticamente o arquivo **`VetLife-RPG.apk`**:
1. Acesse a aba **Releases** (`latest-apk`) ou **Actions → Build Android APK** no repositório do GitHub.
2. Baixe o arquivo `VetLife-RPG.apk` no seu celular Android e instale (habilitando *Instalar apps desconhecidos*, se solicitado).
3. Também é possível gerar localmente caso tenha **Node.js 20**, **Java 17** e **Android SDK** instalados:
   ```bash
   npm run prepare-www
   npm install --no-save @capacitor/core@6 @capacitor/cli@6 @capacitor/android@6
   npx cap add android && npx cap sync android
   cd android && ./gradlew assembleDebug
   ```

---

## 🧱 Arquitetura e Estrutura de Arquivos

```text
Vetlife_RPG/
├── .github/workflows/
│   └── build-apk.yml   # Compilação automática do VetLife-RPG.apk via Capacitor no GitHub Actions
├── .vscode/
│   └── settings.json   # Configuração UTF-8, formatOnSave e porta 5500 do Live Server
├── capacitor.config.json # Configuração do app Android (com.vetlife.rpg)
├── icon.svg            # Ícone vetorial pixel-art do aplicativo
├── index.html          # Estrutura da aplicação, canvas principal, HUD, controles táteis e modais
├── manifest.json       # Manifesto PWA para instalação mobile
├── package.json        # Script prepare-www para empacotamento Android
├── README.md           # Documentação completa e link direto de instalação do APK
├── VetLife-RPG.apk     # Instalador Android compilado (pronto para download e instalação)
└── src/
    ├── data.js         # Personagens, 15 áreas desbloqueáveis (MAP_AREAS), 27 tarefas e FAQ
    ├── main.js         # Game loop, teclado, áudio Web Audio API e controle de expediente
    ├── minigames.js    # Motor Canvas 60fps com os 15 minigames interativos e animados
    ├── sprites.js      # Engine de pixel art 16-bit (personagens, 15 pets e props sem emojis)
    ├── state.js        # Regras de negócio, geração de missões por nível, economia e localStorage
    ├── styles.css      # Interface responsiva, estética pixel-art e estilo dos minigames
    └── world.js        # Mapa 1600x1200, câmera, Y-sorting, colisões, partículas e minimapa
```

---

## 📌 Avisos e Próximos Passos

- **Caráter Fictício**: Todas as rotinas clínicas, fichas e curativos simulados são **100% fictícios** e voltados exclusivamente ao entretenimento educativo. Medicamentos e procedimentos reais exigem sempre acompanhamento de médico-veterinário.
- **Ideias para Expansão**:
  - Loja de personalização da clínica e acessórios utilizando as moedas acumuladas.
  - Interiores navegáveis ao entrar pela porta de cada edificação.
  - Ciclo visual de iluminação dia/entardecer conforme o avanço do relógio (`08:00` → `20:00`).
