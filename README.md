# Central de Jogos

Jogos de festa para jogar com um celular só. App Android que funciona offline e avisa quando há versão nova.

**Baixar:** [APK mais recente](https://github.com/igorttosta/central-de-jogos/releases/latest/download/central-de-jogos.apk)

## Lançar uma versão

1. Mude os jogos em `jogos/`.
2. Em `versao.json`, aumente `versao` e escreva as `novidades`.
3. Abra um PR e faça o merge na `main`.

O GitHub gera o APK e publica a versão. Quem já tem o app vê o aviso no menu e atualiza com um toque.

**`apkMinimo`:** só mude se mexer na parte nativa (pasta `android/`, plugins ou `capacitor.config.json`). Coloque nele a versão nova, e o app vai pedir para baixar o APK em vez de atualizar só os jogos.

## Configurar a assinatura (uma vez)

1. Rode `powershell -ExecutionPolicy Bypass -File scripts\criar-chave.ps1`.
2. No GitHub, em *Settings → Secrets and variables → Actions*, crie `CHAVE_BASE64` e `CHAVE_SENHA` com o conteúdo dos arquivos gerados.
3. Faça backup da pasta da chave e nunca a coloque no repositório. Se ela se perder, todos terão que desinstalar o app para instalar versões novas.

## Estrutura

- `jogos/`: menu e jogos (`app.js` faz a ligação com o Android)
- `android/`: projeto nativo (Capacitor)
- `scripts/`: montagem do app e criação da chave
