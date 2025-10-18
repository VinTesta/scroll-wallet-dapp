import { formatEther, parseEther, type Address } from 'viem';
import { config, chains } from './config';

export interface WalletState {
  address: string;
  ethereumBalance: string;
  scrollBalance: string;
  isConnected: boolean;
}

export class WalletManager {
  private ethereum: any;

  constructor() {
    this.ethereum = (window as any).ethereum;
  }

  async connect(): Promise<string> {
    if (!this.ethereum) {
      throw new Error('Por favor, instale a MetaMask para continuar');
    }

    const accounts = await this.ethereum.request({
      method: 'eth_requestAccounts',
    });

    return accounts[0];
  }

  async getBalance(address: Address, chainId: number): Promise<string> {
    // Lista de RPCs alternativos caso o principal falhe
    const rpcUrls = chainId === config.chainIds.ethereumSepolia 
      ? [
          config.rpcUrls.ethereumSepolia,
          'https://ethereum-sepolia-rpc.publicnode.com',
          'https://sepolia.gateway.tenderly.co',
          'https://1rpc.io/sepolia',
        ]
      : [
          config.rpcUrls.scrollSepolia,
          'https://scroll-sepolia.blockpi.network/v1/rpc/public',
        ];

    const chainName = chainId === config.chainIds.ethereumSepolia 
      ? 'Ethereum Sepolia' 
      : 'Scroll Sepolia';

    // Tenta cada RPC até conseguir uma resposta
    for (let i = 0; i < rpcUrls.length; i++) {
      const rpcUrl = rpcUrls[i];
      
      try {
        console.log(`[${chainName}] Tentando RPC ${i + 1}/${rpcUrls.length}: ${rpcUrl}`);

        const response = await fetch(rpcUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            jsonrpc: '2.0',
            method: 'eth_getBalance',
            params: [address, 'latest'],
            id: 1,
          }),
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        
        if (data.error) {
          throw new Error(data.error.message);
        }

        const balance = formatEther(BigInt(data.result));
        console.log(`✓ Saldo de ${chainName}: ${balance} ETH`);
        
        return balance;
      } catch (error) {
        console.error(`✗ Erro no RPC ${i + 1}:`, error);
        
        // Se for o último RPC, retorna 0
        if (i === rpcUrls.length - 1) {
          console.error(`❌ Todos os RPCs falharam para ${chainName}`);
          return '0';
        }
        
        // Caso contrário, tenta o próximo RPC
        continue;
      }
    }

    return '0';
  }

  async sendTransaction(to: string, amount: string): Promise<string> {
    if (!this.ethereum) {
      throw new Error('MetaMask não encontrada');
    }

    // Garantir que estamos na rede Scroll Sepolia
    await this.switchToScrollSepolia();

    const accounts = await this.ethereum.request({ method: 'eth_accounts' });
    const from = accounts[0];

    const txHash = await this.ethereum.request({
      method: 'eth_sendTransaction',
      params: [{
        from,
        to,
        value: '0x' + parseEther(amount).toString(16),
      }],
    });

    return txHash;
  }

  async bridgeToScroll(amount: string): Promise<string> {
    if (!this.ethereum) {
      throw new Error('MetaMask não encontrada');
    }

    // Primeiro, mudar para Ethereum Sepolia
    await this.switchToEthereumSepolia();

    const accounts = await this.ethereum.request({ method: 'eth_accounts' });
    const from = accounts[0];

    // Enviar para o contrato de bridge da Scroll
    const txHash = await this.ethereum.request({
      method: 'eth_sendTransaction',
      params: [{
        from,
        to: config.scrollBridgeContract,
        value: '0x' + parseEther(amount).toString(16),
        data: '0x', // Dados vazios para bridge simples
      }],
    });

    return txHash;
  }

  async switchToEthereumSepolia(): Promise<void> {
    try {
      await this.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: '0x' + config.chainIds.ethereumSepolia.toString(16) }],
      });
    } catch (error: any) {
      if (error.code === 4902) {
        await this.ethereum.request({
          method: 'wallet_addEthereumChain',
          params: [{
            chainId: '0x' + config.chainIds.ethereumSepolia.toString(16),
            chainName: chains.ethereumSepolia.name,
            nativeCurrency: {
              name: chains.ethereumSepolia.currency,
              symbol: chains.ethereumSepolia.currency,
              decimals: 18,
            },
            rpcUrls: [config.rpcUrls.ethereumSepolia],
            blockExplorerUrls: [chains.ethereumSepolia.explorerUrl],
          }],
        });
      }
    }
  }

  async switchToScrollSepolia(): Promise<void> {
    try {
      await this.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: '0x' + config.chainIds.scrollSepolia.toString(16) }],
      });
    } catch (error: any) {
      if (error.code === 4902) {
        await this.ethereum.request({
          method: 'wallet_addEthereumChain',
          params: [{
            chainId: '0x' + config.chainIds.scrollSepolia.toString(16),
            chainName: chains.scrollSepolia.name,
            nativeCurrency: {
              name: chains.scrollSepolia.currency,
              symbol: chains.scrollSepolia.currency,
              decimals: 18,
            },
            rpcUrls: [config.rpcUrls.scrollSepolia],
            blockExplorerUrls: [chains.scrollSepolia.explorerUrl],
          }],
        });
      }
    }
  }

  async getTransactionHistory(address: Address): Promise<Transaction[]> {
    // Nota: Para um histórico completo, você precisaria usar uma API como Etherscan ou The Graph
    // Esta é uma implementação simplificada
    const transactions: Transaction[] = [];
    
    try {
      // Buscar transações do Ethereum Sepolia
      const ethTxs = await this.fetchTransactionsFromExplorer(
        address,
        config.chainIds.ethereumSepolia
      );
      transactions.push(...ethTxs);

      // Buscar transações do Scroll Sepolia
      const scrollTxs = await this.fetchTransactionsFromExplorer(
        address,
        config.chainIds.scrollSepolia
      );
      transactions.push(...scrollTxs);
    } catch (error) {
      console.error('Erro ao buscar histórico:', error);
    }

    return transactions.sort((a, b) => b.timestamp - a.timestamp);
  }

  private async fetchTransactionsFromExplorer(
    _address: Address,
    _chainId: number
  ): Promise<Transaction[]> {
    // Esta é uma implementação mock
    // Em produção, você usaria a API do Etherscan/Scrollscan
    return [];
  }

  isMetaMaskInstalled(): boolean {
    return !!this.ethereum;
  }
}

export interface Transaction {
  hash: string;
  from: string;
  to: string;
  value: string;
  timestamp: number;
  type: 'send' | 'receive' | 'bridge';
  chain: 'ethereum' | 'scroll';
}
