# Central de Jogos

Jogos de festa para jogar com um celular só, passando de mão em mão. App Android em português, funciona offline e avisa quando há versão nova.

**[Baixar o APK](https://github.com/igorttosta/central-de-jogos/releases/latest/download/central-de-jogos.apk)**

![Telas do menu, Impostor, Cidade Dorme e Jogo da Dica](docs/telas.jpg)

## Jogos

| Jogo | Pessoas | Como funciona |
|---|---|---|
| 🕵️ **Impostor** | 3 a 12 | Todos recebem a mesma palavra, menos o impostor |
| 🌙 **Cidade Dorme** | 7 a 20 | Locutor, assassinos, anjo e detetive, com papéis sorteados |
| 💬 **Jogo da Dica** | 2 a 20 | Em duplas: uma palavra de dica por vez, contra o relógio. No 1x1, o app dá as dicas |
| 🏅 **Top 10** | 4 a 20 | Acerte os itens do ranking e duvide dos outros (25 temas, ou crie o seu) |
| ⚡ **Duelo de Tipos** | 2 a 6 | Diga um Pokémon com os tipos sorteados |
| ⏱️ **Tempo Certo** | 1 a 20 | Pare o cronômetro escondido o mais perto do alvo |
| 🛑 **Stop** | 2 a 20 | Falando (o microfone confere a palavra e passa a vez) ou no papel, com letra sorteada e botão STOP |

## Instalação

Baixe o APK no celular e abra o arquivo. O Android pede permissão para instalar apps dessa fonte, porque o app não está na Play Store.

## Tecnologias

- **Jogos:** HTML, CSS e JavaScript, sem framework
- **App:** Capacitor 8, com atualização dos jogos sem reinstalar o APK
- **Publicação:** GitHub Actions gera o APK assinado e publica a versão

## Rodando localmente

Os jogos abrem direto no navegador, pelo arquivo `jogos/index.html`. Para gerar o app, é preciso ter Node 22, Java 21 e o Android SDK:

```bash
npm ci
npm run sync
cd android && ./gradlew assembleDebug
```

## Estrutura

```
jogos/      menu e jogos (app.js faz a ligação com o Android)
android/    projeto nativo (Capacitor)
scripts/    montagem do app e criação da chave
```

## Lançar uma versão

1. Mude os jogos em `jogos/`.
2. Em `versao.json`, aumente `versao` e escreva as `novidades`.
3. Abra um PR e faça o merge na `main`.

Quem já tem o app vê o aviso no menu e atualiza com um toque.

**`apkMinimo`:** só mude se mexer na parte nativa (pasta `android/`, plugins ou `capacitor.config.json`). Coloque nele a versão nova, e o app vai pedir para baixar o APK em vez de atualizar só os jogos.

### Assinatura (uma vez)

1. Rode `powershell -ExecutionPolicy Bypass -File scripts\criar-chave.ps1`.
2. Em *Settings → Secrets and variables → Actions*, crie `CHAVE_BASE64` e `CHAVE_SENHA` com o conteúdo dos arquivos gerados.
3. Faça backup da pasta da chave e nunca a coloque no repositório. Sem ela, quem já tem o app precisa desinstalar para receber versões novas.
