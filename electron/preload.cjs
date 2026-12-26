const { contextBridge, ipcRenderer } = require('electron');

// Ponte mínima e específica: a página só consegue pedir o envio do ticket
// de suporte. Nenhum acesso a Node, arquivos ou rede genérica é exposto.
contextBridge.exposeInMainWorld('kmzSupport', {
  sendTicket: (templateParams) => ipcRenderer.invoke('kmz-support:send-ticket', templateParams),
});
