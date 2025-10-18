# Correção de Bug - Loop Infinito de Troca de Redes

## 🐛 Problema Identificado

A aplicação estava entrando em um loop infinito de recarregamento quando o usuário trocava de rede ou quando a aplicação tentava consultar saldos de diferentes redes.

### Causa Raiz

O problema tinha duas origens principais:

1. **Troca automática de rede ao consultar saldos**
   - Quando `getBalance()` era chamado, o método `getProvider()` trocava automaticamente a rede do usuário
   - Isso disparava o evento `chainChanged` da MetaMask
   - O evento `chainChanged` recarregava os saldos
   - Recarregar os saldos trocava a rede novamente
   - **Resultado**: Loop infinito ♾️

2. **Múltiplos eventos simultâneos**
   - Eventos `chainChanged` podiam ser disparados múltiplas vezes rapidamente
   - Cada evento iniciava um novo processo de atualização
   - Não havia proteção contra atualizações simultâneas

## ✅ Soluções Implementadas

### 1. Consulta de Saldo sem Trocar Rede

**Antes:**
```typescript
async getBalance(address: Address, chainId: number): Promise<string> {
  const provider = await this.getProvider(chainId); // ⚠️ Trocava a rede!
  const balance = await provider.request({
    method: 'eth_getBalance',
    params: [address, 'latest'],
  });
  return formatEther(BigInt(balance));
}
```

**Depois:**
```typescript
async getBalance(address: Address, chainId: number): Promise<string> {
  // ✅ Usa RPC direto sem trocar a rede do usuário
  const rpcUrl = chainId === config.chainIds.ethereumSepolia 
    ? config.rpcUrls.ethereumSepolia 
    : config.rpcUrls.scrollSepolia;

  const response = await fetch(rpcUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      jsonrpc: '2.0',
      method: 'eth_getBalance',
      params: [address, 'latest'],
      id: 1,
    }),
  });

  const data = await response.json();
  return formatEther(BigInt(data.result));
}
```

**Benefícios:**
- ✅ Consulta saldos de ambas as redes sem trocar a rede do usuário
- ✅ Não dispara eventos `chainChanged` desnecessários
- ✅ Mais rápido (chamadas diretas ao RPC)
- ✅ Não interrompe a experiência do usuário

### 2. Reload Automático na Troca de Rede

**Solução:** Quando o usuário troca de rede manualmente na MetaMask, a página é recarregada completamente.

```typescript
ethereum.on('chainChanged', (_chainId: string) => {
  // MetaMask recomenda recarregar a página quando a rede muda
  window.location.reload();
});
```

**Por que recarregar?**
- ✅ Recomendação oficial da MetaMask
- ✅ Garante estado limpo da aplicação
- ✅ Previne inconsistências de dados
- ✅ Simples e efetivo

### 3. Proteção contra Múltiplas Atualizações (Debounce)

**Implementação:**
```typescript
private isUpdating: boolean = false;
private updateTimeout: any = null;

private async debouncedUpdate(callback: () => Promise<void>) {
  // Previne múltiplas atualizações simultâneas
  if (this.isUpdating) return;
  
  // Limpa timeout anterior se existir
  if (this.updateTimeout) {
    clearTimeout(this.updateTimeout);
  }

  // Cria um novo timeout com debounce de 300ms
  this.updateTimeout = setTimeout(async () => {
    this.isUpdating = true;
    try {
      await callback();
    } finally {
      this.isUpdating = false;
    }
  }, 300);
}
```

**Benefícios:**
- ✅ Previne atualizações simultâneas
- ✅ Agrupa múltiplos eventos em uma única atualização
- ✅ Reduz carga no servidor RPC
- ✅ Melhora performance

### 4. Evento de Mudança de Conta Protegido

```typescript
ethereum.on('accountsChanged', async (accounts: string[]) => {
  if (this.isUpdating) return; // ✅ Previne múltiplas atualizações
  
  if (accounts.length === 0) {
    this.handleDisconnect();
  } else {
    await this.debouncedUpdate(async () => {
      // Atualiza conta com debounce
      this.state.address = accounts[0];
      await this.loadBalances();
      await this.loadTransactions();
      this.render();
    });
  }
});
```

## 📊 Comparação: Antes vs Depois

### Cenário: Usuário abre a aplicação

**Antes:**
1. App carrega
2. Auto-conecta ✅
3. Consulta saldo ETH → Troca para Sepolia 🔄
4. Dispara `chainChanged` → Recarrega saldos 🔄
5. Consulta saldo Scroll → Troca para Scroll 🔄
6. Dispara `chainChanged` → Recarrega saldos 🔄
7. **Loop infinito** ♾️❌

**Depois:**
1. App carrega
2. Auto-conecta ✅
3. Consulta saldo ETH via RPC direto ✅
4. Consulta saldo Scroll via RPC direto ✅
5. Exibe ambos os saldos ✅
6. **Fim** 🎉

### Cenário: Usuário troca de rede na MetaMask

**Antes:**
1. Usuário troca rede
2. Dispara `chainChanged`
3. App tenta recarregar saldos
4. Consulta outro saldo → Troca rede novamente 🔄
5. **Loop infinito** ♾️❌

**Depois:**
1. Usuário troca rede
2. Dispara `chainChanged`
3. Página recarrega automaticamente 🔄
4. App carrega com estado limpo ✅
5. **Fim** 🎉

## 🎯 Comportamento Final

### Consulta de Saldos
- ✅ **Não interfere** com a rede selecionada pelo usuário
- ✅ Consulta ambas as redes simultaneamente
- ✅ Rápido e eficiente

### Troca Manual de Rede
- ✅ Recarrega página automaticamente
- ✅ Estado sempre consistente
- ✅ Sem loops infinitos

### Troca de Conta
- ✅ Atualiza automaticamente com debounce
- ✅ Protegido contra múltiplas atualizações
- ✅ Feedback visual para o usuário

### Enviar Transação
- ✅ Troca para Scroll Sepolia apenas quando necessário
- ✅ Usuário controla quando isso acontece
- ✅ Não causa loops

### Bridge
- ✅ Troca para Ethereum Sepolia apenas durante bridge
- ✅ Controlado pelo usuário via botão
- ✅ Não causa loops

## 🧪 Como Testar

1. **Teste de Auto-Login**
   - Abra a aplicação já conectado
   - Verifique que ambos os saldos aparecem
   - Confirme que não há loops

2. **Teste de Troca de Conta**
   - Conecte a aplicação
   - Troque de conta na MetaMask
   - Observe atualização suave (sem loops)

3. **Teste de Troca de Rede**
   - Conecte a aplicação
   - Troque de rede na MetaMask
   - Observe que a página recarrega uma vez
   - Confirme que funciona normalmente após reload

4. **Teste de Consulta de Saldos**
   - Clique no botão de atualizar
   - Observe que os saldos atualizam
   - Confirme que a rede não muda automaticamente

## 📝 Notas Técnicas

### Remoção do Método `getProvider`
- Método removido pois causava o problema
- Substituído por chamadas RPC diretas
- Código mais simples e direto

### Event Listener `chainChanged`
- Agora apenas recarrega a página
- Segue best practice da MetaMask
- Previne bugs de sincronização

### Flags de Controle
- `isUpdating`: Previne múltiplas atualizações simultâneas
- `updateTimeout`: Implementa debounce de 300ms

## ✨ Resultado

A aplicação agora:
- ✅ **Não entra em loops infinitos**
- ✅ Consulta saldos sem interferir com a rede do usuário
- ✅ Troca de rede apenas quando o usuário solicita uma ação específica
- ✅ Performance melhorada
- ✅ Experiência do usuário suave e previsível

---

**Data da Correção**: 18 de outubro de 2025
**Versão**: 1.1.1 (Hotfix)
