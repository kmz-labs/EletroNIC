# EletroNIC Windows

Build Windows via Electron, reaproveitando o mesmo `www` do app Android/Cordova.
O workflow copia `www/` para `electron/www/` antes de empacotar.

Dois arquivos são gerados:

- **`EletroNIC-windows-x64.exe`** — instalador NSIS assistido (recomendado).
  Reconhece a instalação anterior pelo `appId` fixo `com.kmz.eletronic`
  (GUID derivado dele) e **atualiza por cima**, na mesma pasta, sem duplicar
  o app e sem apagar os dados. Na página final, o usuário marca se quer
  **atalho na área de trabalho**; o atalho do menu Iniciar é sempre criado.
  Dá para escolher instalar só para o usuário atual (padrão, sem
  administrador) ou para todos, e trocar a pasta de instalação.
- **`EletroNIC-windows-portable-x64.exe`** — portátil, sem instalar.
  Na primeira abertura ele pergunta uma vez se quer criar atalho.

Quem usava só o portátil antigo: instale pelo instalador uma vez; das
próximas versões em diante, é só rodar o instalador novo por cima.
O portátil antigo pode ser apagado depois (os dados ficam no perfil do
usuário, não no arquivo).

Sem assinatura digital nesta fase: o SmartScreen pode avisar. Confira a
fonte oficial KMZ e o SHA256 antes de executar.

## Linux (AppImage) — primeira versão

Build Linux via o mesmo Electron, gerando `EletroNIC-linux-x64.AppImage`:

```bash
node scripts/prepare-www.mjs
cp -r www electron/www
cp assets/icon-512.png electron/build/icon.png
cd electron && npm install && npm run build:linux
```

O AppImage roda sem instalar (basta dar permissão de execução). No
Fedora/KDE Wayland, abrir com `--ozone-platform-hint=auto` usa o
Wayland nativo; sem a flag ele cai no XWayland da sessão.

> Primeira versão Linux: pode conter erros. Envie seu feedback para a KMZ.
