# Guia de Uso - Scroll Wallet DApp

## 🚀 Como Começar

### 1. Instalar MetaMask

Se você ainda não tem a MetaMask instalada:
1. Acesse [metamask.io](https://metamask.io)
2. Instale a extensão do navegador
3. Crie uma nova carteira ou importe uma existente

### 2. Configurar Redes de Teste

A aplicação adicionará automaticamente as redes quando você tentar se conectar, mas você pode adicionar manualmente:

#### Ethereum Sepolia
- **Nome da Rede**: Ethereum Sepolia
- **RPC URL**: https://eth-sepolia.g.alchemy.com/v2/demo
- **Chain ID**: 11155111
- **Símbolo**: ETH
- **Explorer**: https://sepolia.etherscan.io

#### Scroll Sepolia
- **Nome da Rede**: Scroll Sepolia
- **RPC URL**: https://sepolia-rpc.scroll.io
- **Chain ID**: 534351
- **Símbolo**: ETH
- **Explorer**: https://sepolia.scrollscan.com

### 3. Obter ETH de Teste

Você precisa de ETH de teste para usar a aplicação:

#### Para Ethereum Sepolia:
1. Acesse https://sepoliafaucet.com
2. Ou https://faucet.quicknode.com/ethereum/sepolia
3. Cole seu endereço e solicite ETH

#### Para Scroll Sepolia:
1. Primeiro obtenha ETH na Ethereum Sepolia
2. Use a função Bridge da aplicação para transferir para Scroll
3. Ou use o faucet oficial: https://scroll.io/portal

## 📱 Funcionalidades

### 🔐 Conectar Carteira

1. Clique em "Conectar MetaMask"
2. Aprove a conexão na popup da MetaMask
3. A aplicação mostrará seus saldos automaticamente

### 💰 Consultar Saldos

Após conectar, você verá dois cards:
- **Ethereum Sepolia**: Seu saldo na testnet Ethereum
- **Scroll Sepolia**: Seu saldo na testnet Scroll

Clique no ícone de atualização (↻) para recarregar os saldos.

### 📤 Enviar ETH (Scroll)

1. Clique em "Enviar (Scroll)"
2. Insira o endereço de destino (0x...)
3. Insira o valor em ETH
4. Clique em "Confirmar"
5. Aprove a transação na MetaMask

**Nota**: Você só pode enviar da rede Scroll Sepolia

### 🌉 Bridge (Ethereum → Scroll)

1. Certifique-se de ter ETH na Ethereum Sepolia
2. Clique em "Bridge ETH → Scroll"
3. Insira o valor que deseja transferir
4. Clique em "Confirmar"
5. Aprove a transação na MetaMask
6. Aguarde alguns minutos (~5-15 minutos) para o processamento

**Como funciona o Bridge:**
- Seus tokens são bloqueados na Ethereum
- Tokens equivalentes são mintados na Scroll
- O processo é seguro e auditado

### 📊 Histórico de Transações

Na seção "Histórico de Transações" você verá:
- ↑ Envios (vermelho)
- ↓ Recebimentos (verde)
- ⇄ Bridges (azul)
- Badge indicando a rede (ETH ou Scroll)

**Nota**: O histórico é uma implementação básica. Para histórico completo, verifique nos explorers.

## 🔧 Solução de Problemas

### MetaMask não conecta
- Certifique-se de que a MetaMask está desbloqueada
- Verifique se você está no site correto
- Tente recarregar a página

### Transação falhou
- Verifique se você tem saldo suficiente
- Verifique se está na rede correta
- Certifique-se de ter ETH para pagar o gas

### Bridge não funciona
- Verifique se você está na Ethereum Sepolia
- Certifique-se de ter ETH suficiente para o bridge + gas
- Aguarde o tempo de processamento (5-15 minutos)

### Saldos não aparecem
- Clique no botão de atualização (↻)
- Verifique se está conectado
- Confirme que está na rede correta

## 🔒 Segurança

### ✅ Boas Práticas
- Sempre verifique o endereço de destino antes de enviar
- Use apenas testnets para desenvolvimento
- Nunca compartilhe suas chaves privadas
- Verifique as transações na MetaMask antes de aprovar

### ⚠️ Avisos
- Esta é uma aplicação de TESTE
- Use apenas com ETH de teste
- Não envie fundos reais para estas redes
- Sempre faça backup da sua seed phrase

## 🎨 Interface

### Design Responsivo
A aplicação se adapta automaticamente a:
- Desktop (telas grandes)
- Tablets (telas médias)
- Smartphones (telas pequenas)

### Cores
- **Bege claro** (#FFF8F0): Fundo principal
- **Laranja** (#FF8A50): Botões e destaques
- **Cinza escuro** (#2D2D2D): Textos

### Botões
- **Botões arredondados**: Design minimalista
- **Feedback visual**: Hover e estados ativos
- **Ícones**: Representação visual das ações

## 📚 Recursos Adicionais

- [Documentação Scroll](https://docs.scroll.io)
- [Guia Viem](https://viem.sh)
- [MetaMask Docs](https://docs.metamask.io)
- [Scroll Bridge](https://scroll.io/bridge)

## 💡 Dicas

1. **Primeiro Bridge**: Comece com valores pequenos (0.01 ETH)
2. **Gas Fees**: Sempre mantenha um pouco de ETH para gas
3. **Confirmações**: Aguarde as confirmações antes de fazer novas transações
4. **Explorers**: Use os explorers para rastrear suas transações
5. **Teste**: Experimente todas as funcionalidades com valores pequenos

## 🆘 Suporte

Para problemas ou dúvidas:
1. Verifique este guia primeiro
2. Consulte a documentação oficial da Scroll
3. Verifique os explorers de blockchain
4. Teste com valores pequenos primeiro

---

**Divirta-se explorando Web3!** 🚀
