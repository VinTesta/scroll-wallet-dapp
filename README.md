# Scroll Wallet DApp

Uma aplicação descentralizada (DApp) para gerenciar tokens ETH na Ethereum Sepolia e Scroll Sepolia testnets.

## 🚀 Funcionalidades

- **Login com MetaMask**: Conecte sua carteira MetaMask para usar a aplicação
- **Consultar Saldos**: Visualize seus tokens ETH na Ethereum Sepolia e Scroll Sepolia
- **Enviar Tokens**: Envie ETH para outros endereços na rede Scroll Sepolia
- **Bridge**: Transfira tokens da Ethereum Sepolia para Scroll Sepolia
- **Histórico**: Visualize o histórico de transações

## 🛠️ Tecnologias

- **Vite**: Build tool e dev server
- **TypeScript**: Linguagem de programação
- **Viem**: Biblioteca para interação com blockchain
- **Tailwind CSS**: Framework CSS para estilização
- **MetaMask**: Carteira Web3 para autenticação

## 📦 Instalação

1. Instale as dependências:
```bash
npm install
```

2. Configure as variáveis de ambiente:
- Copie o arquivo `.env.example` para `.env`
- Preencha as chaves necessárias (opcional para testes básicos)

3. Inicie o servidor de desenvolvimento:
```bash
npm run dev
```

4. Acesse a aplicação em `http://localhost:5173`

## 🌐 Configuração das Redes

A aplicação já está configurada para usar as seguintes testnets:

- **Ethereum Sepolia**: ChainID 11155111
- **Scroll Sepolia**: ChainID 534351

## 📱 Uso

1. **Conectar Carteira**: Clique em "Conectar MetaMask" e autorize a conexão
2. **Ver Saldos**: Após conectar, você verá seus saldos em ambas as redes
3. **Enviar ETH**: Use o botão "Enviar (Scroll)" para transferir tokens na rede Scroll
4. **Bridge**: Use o botão "Bridge ETH → Scroll" para transferir tokens da Ethereum para Scroll
5. **Atualizar**: Clique no ícone de atualização para recarregar os saldos

## 🔐 Segurança

- Nunca compartilhe suas chaves privadas
- Use apenas testnets para desenvolvimento
- Verifique sempre os endereços antes de enviar transações

## 🎨 Design

A aplicação usa cores da marca Scroll:
- Bege claro (#FFF8F0) para o fundo
- Laranja (#FF8A50) para elementos de destaque
- Interface responsiva para dispositivos móveis

## 📝 Notas

- Esta é uma aplicação de demonstração para testnets
- Para histórico completo de transações, integre com APIs do Etherscan/Scrollscan
- O bridge pode levar alguns minutos para processar

## 🤝 Contribuição

Este é um projeto educacional. Sinta-se livre para experimentar e aprender!
