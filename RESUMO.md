# Central de Jogos: resumo do projeto

Documento de passagem para continuar o projeto em outro ambiente (Claude no PC). O objetivo agora é **transformar a Central de Jogos num aplicativo**.

A pasta `jogos/` tem o código atual e completo de tudo o que existe hoje. São 7 arquivos HTML autocontidos, cada um com HTML, CSS e JS no mesmo arquivo, sem dependências externas além das fontes do Google Fonts.

---

## 1. O que é

É uma coleção de **jogos de festa para jogar presencialmente com um único celular**, que vai sendo passado de mão em mão ou fica com um "locutor". Não há multiplayer em rede: todo o estado fica na memória da página.

- **Público:** grupos de amigos e família, em português do Brasil.
- **Plataforma alvo:** celular, em modo retrato. O layout é *mobile-first*, com largura máxima de 480px.
- **Como está hoje:** uma página web hospedada como *artifact* no claude.ai, com um menu (`index.html`) que leva a cada jogo por link relativo.

## 2. Estrutura dos arquivos

```
jogos/
├── index.html           Menu (grade 3 colunas com os jogos)
├── impostor.html        Impostor
├── cidade-dorme.html    Cidade Dorme
├── jogo-da-dica.html    Jogo da Dica
├── top-10.html          Top 10
├── duelo-de-tipos.html  Duelo de Tipos (Pokémon), com a base de Pokémon embutida em JSON
└── tempo-certo.html     Tempo Certo (cronômetro)
```

**Como adicionar um jogo ao menu:** acrescentar um item no array `GAMES` do `index.html` com `{file, curto, nome, emo, cor, pessoas, desc}`.
- `curto` é o nome que aparece na faixa colorida do quadrado.
- `pessoas` aparece embaixo do ícone (ex.: `"3–12"`).

**Botão de voltar:** cada jogo tem um botão fixo **"‹ Jogos"** no canto superior esquerdo, que volta para o `index.html`. Ele pede um segundo toque para confirmar ("Sair do jogo?").

## 3. Padrões comuns a todos os jogos

Todos os jogos seguem o mesmo padrão de código e de interface.

### Arquitetura

- **Telas:** cada jogo é uma máquina de telas simples. Há várias `<section id="scrXxx">` e a função `show(id)` exibe uma e esconde as outras.
- **Estado:** cada jogo tem dois objetos em JS.
  - `S` guarda a configuração. É salvo no `localStorage` dentro de `try/catch`, com prefixo por jogo:
    - `imp_` (Impostor)
    - `cd_` (Cidade Dorme)
    - `dc_` (Jogo da Dica)
    - `t10_` (Top 10)
    - `pk_` (Duelo de Tipos)
    - `tc_` (Tempo Certo)
  - `G` guarda a partida em andamento e fica só na memória.
- **Barra de ações:** fica fixa no rodapé (`.cta`) e é montada pela função `cta([...])` a cada tela, com botões principais e botões "ghost".
- **Ações destrutivas:** encerrar, nova rodada, revelar e pular pedem confirmação com duplo toque, pela função `armed(id, label, fn)`. O primeiro toque troca o texto para "Confirmar?" por 3 segundos. Não se usa `alert`/`confirm`, porque o sandbox do artifact bloqueia.
- **Revelação privada:** o padrão é um modal em tela cheia. A pessoa toca para revelar, vê e toca em "Esconder e passar". Quem já viu fica marcado.
- **Nomes:** campos com nomes padrão ("Jogador 1"), validação de nomes repetidos e Enter avançando para o próximo campo. Os nomes ficam salvos para a próxima partida.
- **Som e vibração:** usam Web Audio (bipes por oscilador) e `navigator.vibrate`, sempre dentro de `try/catch`.

### Visual

- **Tema:** escuro, com um gradiente radial suave no topo. Cada jogo tem uma cor de destaque própria.
- **Fontes:** *Bricolage Grotesque* para títulos e números, *Inter* para o texto.
- **Componentes:**
  - cards com borda de 1px e raio de 16px
  - seletores do tipo − / +
  - botões de opção em grade
  - chips
  - botões grandes de 16px de padding

## 4. Os jogos (regras e funcionalidades atuais)

### 4.1 Impostor 🕵️ (3–12 pessoas, cor #ff4d4d)

**Regra:** todos recebem a mesma palavra, menos o impostor (ou os impostores).

**Configuração:**
- Quantidade de pessoas.
- Quantidade de impostores: máximo de ⌊(n−1)/2⌋.
- Tema livre (sorteia entre todos) ou temas escolhidos, podendo marcar vários.
- Dica do impostor:
  - sem dica
  - dica do tema (mostra o nome do tema)
  - "mais fácil" (uma dica próxima da palavra, como "Jogou no Milan" para Kaká)

**Temas (14):**
- Futebol (jogadores)
- Times de futebol
- Famosos
- Animais
- Comidas
- Filmes e séries
- Países e cidades
- Lugares
- Profissões
- Objetos
- Marcas
- Esportes
- **Pokémon**
- Personagens

Cada palavra tem uma dica "fácil" escrita à mão. As palavras não se repetem até o banco acabar, e o histórico fica no `localStorage`.

**Fluxo:**
1. Uma grade com os nomes. Cada pessoa toca no seu, vê a palavra e passa o celular.
2. Quando todos já viram, o jogo sorteia quem começa a falar.
3. "Revelar impostor" mostra quem era e qual era a palavra.
4. "Nova rodada" mantém os mesmos jogadores.

### 4.2 Cidade Dorme 🌙 (7–20 pessoas, cor #ffd979)

**Papéis:** 1 locutor, assassinos, 1 anjo, 1 detetive e o resto cidadãos.

**Assassinos:**
- De 1 a 3.
- Recomendação automática conforme o número de pessoas: 1 até 11 pessoas, 2 de 12 a 14 e 3 a partir de 15. O jogo ajusta sozinho quando muda a quantidade.
- Limite de segurança: os assassinos não podem chegar à metade dos jogadores.
- Mostra se a escolha está acima ou abaixo do recomendado.

**Fluxo:**
1. O locutor é sorteado e mostrado para todos. Ele **não se repete** entre rodadas até todo mundo ter sido locutor; aí o ciclo recomeça.
2. O celular passa para o locutor. Ele toca no nome de cada jogador e mostra o card para a pessoa, que toca para revelar o próprio papel.
3. A aba **Resumo do locutor** mostra todos os papéis. Tocar em alguém marca como eliminado.
4. Há um **Roteiro do locutor**, recolhido por padrão, com as falas da noite.

**Botões:**
- **Nova rodada:** novo locutor e novos papéis.
- **Novo jogo:** volta à tela inicial e zera o ciclo de locutores.

### 4.3 Jogo da Dica 💬 (duplas, 4–20 pessoas, cor #b8f05a)

**Regra:**
- Cada carta tem **7 palavras**.
- Quem dá a dica fala **uma palavra só** por vez, sem dizer a própria palavra nem parte dela, sem gestos.
- O parceiro tenta adivinhar dentro do tempo.

**Configuração:**
- De 2 a 10 duplas.
- Tempo por vez de 1 a 2 minutos, de 15 em 15 segundos.
- Rodadas de 1 a 5.
- Nível das palavras:
  - Fácil
  - Médio
  - Difícil
  - Misto (cada carta traz 2 fáceis, 3 médias e 2 difíceis)
  - **Pokémon** (todas as gerações, só nomes de uma palavra)

**Banco de palavras:** cerca de 720 palavras escolhidas à mão, todas simples e sem hífen ou espaço. Não se repetem até o banco do nível acabar.

**Duplas:**
- "Duplas definidas": dois campos por dupla.
- "Sortear duplas": lista única de nomes, o jogo forma os pares e dá pra sortear de novo.

**Fluxo da vez:**
1. Uma tela mostra quem dá a dica e quem adivinha, e avisa para quem adivinha não olhar.
2. A tela da carta tem um cronômetro grande. Nos últimos 10 segundos fica vermelho e toca bipes.
3. Tocar na palavra marca acerto (verde, +1). Tocar no **✕** ao lado **anula** a palavra (vermelha e riscada, 0 ponto), para quando alguém fala uma palavra composta ou quebra uma regra.
4. Quando as 7 palavras estão marcadas, a vez termina antes do tempo.
5. Depois da vez, dá pra corrigir as marcações antes de confirmar os pontos.

**Ordem e placar:**
- Em cada rodada, para cada dupla: primeiro A dá a dica para B, depois B para A. Os pontos das duas vezes somam.
- O placar aparece entre as vezes. No fim mostra o ranking e o vencedor, ou empate.

### 4.4 Top 10 🏅 (4–20 pessoas, cor #a98bff)

**Regra:**
- Um locutor lê um tema de ranking ("jogadores mais bem pagos").
- Na sua vez, cada jogador fala um item que acha estar no Top 10.
- Qualquer um pode **duvidar**:
  - Se a dúvida estiver certa (o item não está na lista), quem falou é eliminado.
  - Se estiver errada, quem duvidou é eliminado.
- Vence o último que sobrar. Se a lista acabar antes, quem sobrou vence junto.

**Locutor:** sorteado sem repetir, igual ao Cidade Dorme.

**Temas prontos (13), cada um com a fonte e a data:**
- Jogadores mais bem pagos (Forbes 2026/27)
- Artistas mais ouvidos no Brasil no Spotify em 2025
- Músicas mais ouvidas da história do Spotify (abril de 2026)
- Artistas mais ouvidos da história do Spotify (abril de 2026)
- Pessoas mais ricas do mundo (Forbes, março de 2026)
- Países mais populosos
- Maiores países em área
- Estados brasileiros mais populosos (Censo 2022)
- Maiores estados brasileiros em área
- Cidades mais populosas do Brasil (Censo 2022)
- **Pokémon mais pesados**
- **Pokémon mais altos**
- **Tipos com mais Pokémon**

**Temas próprios:** a opção "Criar tema próprio" pede um nome e exatamente 10 itens, salva no `localStorage` e permite apagar. Há também "Tema aleatório", que sorteia um tema que ainda não saiu.

**Tela do locutor:**
- **Aba Lista:** tocar num item risca e pergunta quem acertou.
- **Aba Jogadores:** mostra de quem é a vez, com o botão "Próximo". Tocar num nome elimina ou traz de volta.
- **Botão "Dúvida!":** o locutor marca quem falou e quem duvidou, e responde "Está na lista" ou "Não está". O jogo elimina a pessoa certa sozinho.

⚠️ **Rankings que mudam com o tempo** (Forbes, Spotify) precisam de atualização de tempos em tempos.

### 4.5 Duelo de Tipos ⚡ (Pokémon, 2–6 pessoas, ideal 2–3, cor #ffcb05)

**Regra:**
- O jogo sorteia uma **tipagem que existe**. Pode sair um tipo repetido, como Água e Água, que vale só Pokémon de tipo puro.
- Escolhe-se **quem vai responder** (chips com os nomes) e a pessoa digita o nome de um Pokémon.
- O jogo confere os tipos. A ordem não importa: Fogo/Água é igual a Água/Fogo.

**Configuração:**
- Quantidade de jogadores em botões de 2 a 6.
- Pontos para vencer: 5, 10, 15, 20 ou sem limite.
- Opção "Formas regionais e Megas", que pode ser ligada ou desligada.

**Ao responder:**
- **Acertou:** +1 ponto.
- **Errou:** o jogo mostra os tipos reais daquele Pokémon e outro jogador pode tentar.
- **Nome não encontrado:** aparece "Você quis dizer X?", por distância de Levenshtein (até 2 letras de diferença em nomes com 6 ou mais letras).
- **Normalização dos nomes:** ignora maiúsculas, acentos e pontuação, e trata ♀/♂. "mr mime" e "nidoran" funcionam.

**Botões:**
- **Revelar:** mostra todos os Pokémon daquela tipagem, com o número da Pokédex e a marcação "forma" ou "Gen 10". Ninguém pontua.
- **Pular:** sorteia outra tipagem.
- **Encerrar:** mostra o placar final.

**Dados (embutidos como JSON no arquivo):**
- **1.025 espécies** das gerações 1 a 9, mais os **3 iniciais anunciados da geração 10** (Browt: Planta, Pombon: Fogo, Gecqua: Água). Os jogos *Pokémon Winds & Waves* saem em 2027, então a geração 10 vai precisar de atualização.
- **106 formas com tipos diferentes** da forma padrão: regionais (Alola, Galar, Hisui, Paldea), Megas, Rotom, Oricorio e outras. Ficaram de fora as formas Totem e Gigantamax.
- **Fonte:** PokeAPI (CSV no GitHub `PokeAPI/pokeapi/data/v2/csv`, compilado dos dados oficiais dos jogos). O total de 1.025 bate com a Pokédex Nacional oficial de 2026.
- **Tipos em português:** Normal, Fogo, Água, Planta, Elétrico, Gelo, Lutador, Venenoso, Terrestre, Voador, Psíquico, Inseto, Pedra, Fantasma, Dragão, Sombrio, Aço, Fada. Cada um tem a cor oficial de badge.
- **Formato do JSON:** `{types:[...], base:[[nome,[idxTipos],geração,nºDex],...], forms:[[nome,[idxTipos],nºEspécie],...]}`.

### 4.6 Tempo Certo ⏱️ (1–20 pessoas, cor #4dd8e6)

**Regra:**
- O jogo sorteia um **tempo alvo**.
- Começa a contagem **1, 2, 3, JÁ!**, com bipes e vibração.
- O cronômetro dispara **escondido** no exato instante do "JÁ!". O botão PARAR já aparece nesse mesmo momento.
- Quem chegar mais perto do alvo vence.

**Modos:**
- **Duplas:** um segura o celular e o parceiro fica **de costas**, contando de cabeça. Quando acha que deu o tempo, grita "PARA!" e quem segura aperta. A cada rodada ou game a dupla troca de função.
- **1x1:** a própria pessoa conta e aperta. Com 1 jogador vira modo treino.

**Faixas de tempo:**
- Curto: 0,3 a 10 segundos.
- Médio: 5 a 20 segundos.
- Longo: 10 a 30 segundos.
- Livre: 0,3 a 30 segundos.

O tempo é sorteado com 2 casas decimais. A medição usa `performance.now()`.

**Formatos:**
- **Casual:** todos jogam todas as rodadas (de 1 a 10), com o mesmo alvo para todos na rodada.
  - O melhor da rodada ganha uma vitória.
  - Classificação: mais vitórias primeiro. Desempate: menor erro somado.
- **Competitivo:** **chaveamento eliminatório** de 2 a 16 equipes, duplas ou 1x1.
  - A chave é sorteada, e dá pra sortear de novo antes do primeiro confronto.
  - As posições seguem o padrão de chave (1×8, 4×5, 2×7, 3×6), o que espalha as **folgas** quando o número não é potência de 2.
  - Cada confronto é jogo único ou **melhor de 3, 5 ou 7**. As duas equipes jogam o mesmo alvo. Empate é decidido com um tempo novo.
  - A chave aparece em colunas com rolagem horizontal (fases), com o vencedor em amarelo, o perdedor riscado e o próximo confronto destacado.
  - No fim aparece o campeão e a chave completa.

**Resultado de cada vez:**
- Mostra o alvo, onde parou e a diferença com sinal ("+0,48s" se passou, "−0,15s" se parou cedo).
- A cor indica a proximidade: verde abaixo de 0,2s, amarelo abaixo de 1s e vermelho acima disso.

**Sortear duplas:** existe nos dois formatos.

## 5. Decisões e preferências do Igor

- **Configurável na tela:** tudo deve ser ajustável pelo próprio jogo, sem depender de pedir mudanças.
- **Tudo num lugar só:** todos os jogos ficam reunidos numa Central. Novos jogos entram como mais um quadrado no menu.
- **Menu:** quadrados pequenos, 3 por linha. Cada um tem uma faixa colorida no topo com o nome curto, o ícone no meio e a quantidade de pessoas embaixo.
- **Dados confiáveis:** os dados devem vir de fontes oficiais ou confiáveis, mostrando a fonte e a data nos temas que mudam com o tempo.
- **Pokémon:** precisa cobrir todas as gerações lançadas.
- **Sorteio:** as opções de sortear (duplas, locutor, chaveamento) são valorizadas, assim como evitar repetições (palavras, temas, locutor).

## 6. Ideias para transformar em aplicativo

Uma sugestão de caminho, para o Claude do PC avaliar junto com o Igor:

1. **Mais rápido: PWA (Progressive Web App)**
   - Adicionar `manifest.json`, ícones e um service worker.
   - Hospedar de graça (GitHub Pages, Netlify ou Vercel). Ninguém precisa instalar loja: dá pra "Adicionar à tela inicial" no Android e no iPhone, e funciona offline.
   - **Fontes:** hoje vêm do Google Fonts. Para funcionar offline, é melhor baixar e servir localmente.
2. **App de loja: Capacitor (Ionic)**
   - Empacota os mesmos HTML como app Android e iOS, quase sem reescrever.
   - Dá acesso nativo a vibração, som, manter a tela acesa e haptics.
3. **Reescrita (opcional, mais trabalho)**
   - React, Vue ou Svelte com componentes compartilhados (seletor, chips, modal de revelação, barra de ações, cronômetro).
   - Os jogos repetem bastante código entre si: `show`, `cta`, `armed`, o `store` e os estilos. Um design system único reduziria muito o tamanho.

**Pontos de atenção na conversão:**
- **Botão de voltar:** hoje a navegação entre jogos é por link (`location.href`), o que reinicia o estado. Num app, o botão "voltar" do Android deve ser tratado: perguntar antes de sair de uma partida.
- **Bancos de palavras e temas:** estão embutidos em cada HTML. Vale extrair para arquivos JSON separados, para facilitar atualizar (especialmente rankings e Pokémon).
- **Dados que envelhecem:**
  - Forbes jogadores (anual, por temporada)
  - Forbes bilionários (anual, em março)
  - Spotify Wrapped Brasil (todo dezembro)
  - Ranking histórico do Spotify
  - Pokémon geração 10 (2027)
- **Tela acesa:** no Tempo Certo e no Jogo da Dica, usar a *Wake Lock API* (ou o plugin nativo) para a tela não apagar durante o cronômetro.
- **Áudio no iOS:** o `AudioContext` precisa ser criado depois de um toque, e hoje já é. Manter isso.
- **Acessibilidade:** os botões de ícone, como o ✕ do Jogo da Dica, já têm `aria-label`. Vale revisar contraste e tamanho de fonte.

## 7. Histórico resumido da conversa

1. O Igor perguntou se eu conseguia criar jogos de navegador e começou pelo **Impostor**. Depois vieram **Cidade Dorme** (com o pedido extra de escolher assassinos com recomendação) e o **Jogo da Dica** (com os pedidos extras de anular palavras e sortear duplas).
2. Os três foram **juntados numa Central única**, e os artifacts antigos e separados foram apagados.
3. Em seguida vieram o **Top 10** e o **Duelo de Tipos** (Pokémon), além de temas de Pokémon no Impostor, no Top 10 e no Jogo da Dica.
4. O menu foi redesenhado: grade de 3 colunas, faixa com o nome, ícone e quantidade de pessoas.
5. Por último veio o **Tempo Certo**, que ganhou depois o formato competitivo com chaveamento, o mínimo de 0,3s, o botão PARAR disponível no instante do "JÁ!" e a opção de sortear duplas.

## 8. Versão 1.0 do aplicativo

O projeto virou um app Android (Capacitor). Como lançar versões está no `README.md`. O que mudou nos jogos em relação às seções acima:

- **Nomes:** uma lista única (`turma.js`, chave `turma` no `localStorage`) preenche todos os jogos e pode ser editada no menu.
- **Impostor:** sorteio justo, votação secreta, última chance do impostor pego e placar entre rodadas.
- **Jogo da Dica:** ao marcar as 7 palavras, vem outra carta até o tempo acabar.
- **Duelo de Tipos:** quem erra fica fora daquela tipagem, e há três níveis de dificuldade.
- **Tempo Certo:** o resultado só aparece quando todos jogaram o alvo, e quem começa muda a cada rodada.
