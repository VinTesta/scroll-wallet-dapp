import { WalletManager, type WalletState, type Transaction } from './wallet';
import { config } from './config';

export class App {
  private walletManager: WalletManager;
  private state: WalletState;
  private transactions: Transaction[];
  private isUpdating: boolean = false;
  private updateTimeout: any = null;

  constructor() {
    this.walletManager = new WalletManager();
    this.state = {
      address: '',
      ethereumBalance: '0',
      scrollBalance: '0',
      isConnected: false,
    };
    this.transactions = [];
  }

  async init() {
    this.render();
    this.attachEventListeners();
    await this.checkExistingConnection();
    this.setupMetaMaskListeners();
  }

  private async checkExistingConnection() {
    if (!this.walletManager.isMetaMaskInstalled()) return;

    try {
      const accounts = await (window as any).ethereum.request({ 
        method: 'eth_accounts' 
      });

      if (accounts && accounts.length > 0) {
        this.state.address = accounts[0];
        this.state.isConnected = true;
        await this.loadBalances();
        await this.loadTransactions();
        this.render();
      }
    } catch (error) {
      console.error('Erro ao verificar conexão existente:', error);
    }
  }

  private setupMetaMaskListeners() {
    if (!this.walletManager.isMetaMaskInstalled()) return;

    const ethereum = (window as any).ethereum;

    // Listener para mudança de conta
    ethereum.on('accountsChanged', async (accounts: string[]) => {
      // Previne múltiplas atualizações simultâneas
      if (this.isUpdating) return;
      
      if (accounts.length === 0) {
        // Usuário desconectou
        this.handleDisconnect();
      } else {
        // Usuário trocou de conta
        await this.debouncedUpdate(async () => {
          this.showNotification('Conta alterada! Atualizando dados...', 'info');
          this.state.address = accounts[0];
          this.state.isConnected = true;
          this.showLoading('Atualizando conta...');
          await this.loadBalances();
          await this.loadTransactions();
          this.render();
          this.hideLoading();
          this.showNotification('Conta atualizada com sucesso!', 'success');
        });
      }
    });

    // Listener para mudança de rede - recarrega a página automaticamente
    ethereum.on('chainChanged', (_chainId: string) => {
      // MetaMask recomenda recarregar a página quando a rede muda
      // para evitar problemas de sincronização
      window.location.reload();
    });
  }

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
      } catch (error) {
        console.error('Erro durante atualização:', error);
      } finally {
        this.isUpdating = false;
      }
    }, 300);
  }

  private handleDisconnect() {
    this.state = {
      address: '',
      ethereumBalance: '0',
      scrollBalance: '0',
      isConnected: false,
    };
    this.transactions = [];
    this.render();
  }

  private attachEventListeners() {
    const connectBtn = document.getElementById('connectBtn');
    const sendBtn = document.getElementById('sendBtn');
    const bridgeBtn = document.getElementById('bridgeBtn');
    const refreshBtn = document.getElementById('refreshBtn');
    const disconnectBtn = document.getElementById('disconnectBtn');

    connectBtn?.addEventListener('click', () => this.handleConnect());
    sendBtn?.addEventListener('click', () => this.handleSend());
    bridgeBtn?.addEventListener('click', () => this.handleBridge());
    refreshBtn?.addEventListener('click', () => this.handleRefresh());
    disconnectBtn?.addEventListener('click', () => this.handleDisconnect());
  }

  private async handleConnect() {
    try {
      this.showLoading('Conectando carteira...');
      
      if (!this.walletManager.isMetaMaskInstalled()) {
        alert('Por favor, instale a MetaMask para continuar');
        return;
      }

      const address = await this.walletManager.connect();
      this.state.address = address;
      this.state.isConnected = true;

      await this.loadBalances();
      await this.loadTransactions();
      
      this.render();
      this.hideLoading();
    } catch (error: any) {
      console.error('Erro ao conectar:', error);
      alert('Erro ao conectar carteira: ' + error.message);
      this.hideLoading();
    }
  }

  private async loadBalances() {
    try {
      const [ethBalance, scrollBalance] = await Promise.all([
        this.walletManager.getBalance(this.state.address as any, config.chainIds.ethereumSepolia),
        this.walletManager.getBalance(this.state.address as any, config.chainIds.scrollSepolia),
      ]);

      this.state.ethereumBalance = ethBalance;
      this.state.scrollBalance = scrollBalance;
    } catch (error) {
      console.error('Erro ao carregar saldos:', error);
    }
  }

  private async loadTransactions() {
    try {
      this.transactions = await this.walletManager.getTransactionHistory(this.state.address as any);
    } catch (error) {
      console.error('Erro ao carregar transações:', error);
    }
  }

  private async handleRefresh() {
    if (!this.state.isConnected) return;
    
    this.showLoading('Atualizando dados...');
    await this.loadBalances();
    await this.loadTransactions();
    this.render();
    this.hideLoading();
  }

  private async handleSend() {
    const modal = document.getElementById('sendModal');
    if (!modal) return;
    
    modal.classList.remove('hidden');
    
    const confirmBtn = document.getElementById('confirmSend');
    const cancelBtn = document.getElementById('cancelSend');
    
    const handleConfirm = async () => {
      const toAddress = (document.getElementById('toAddress') as HTMLInputElement).value;
      const amount = (document.getElementById('sendAmount') as HTMLInputElement).value;
      
      if (!toAddress || !amount) {
        alert('Por favor, preencha todos os campos');
        return;
      }

      try {
        this.showLoading('Enviando transação...');
        modal.classList.add('hidden');
        
        const txHash = await this.walletManager.sendTransaction(toAddress, amount);
        alert(`Transação enviada! Hash: ${txHash}`);
        
        await this.handleRefresh();
      } catch (error: any) {
        console.error('Erro ao enviar:', error);
        alert('Erro ao enviar transação: ' + error.message);
      } finally {
        this.hideLoading();
        cleanup();
      }
    };
    
    const handleCancel = () => {
      modal.classList.add('hidden');
      cleanup();
    };
    
    const cleanup = () => {
      confirmBtn?.removeEventListener('click', handleConfirm);
      cancelBtn?.removeEventListener('click', handleCancel);
    };
    
    confirmBtn?.addEventListener('click', handleConfirm);
    cancelBtn?.addEventListener('click', handleCancel);
  }

  private async handleBridge() {
    const modal = document.getElementById('bridgeModal');
    if (!modal) return;
    
    modal.classList.remove('hidden');
    
    const confirmBtn = document.getElementById('confirmBridge');
    const cancelBtn = document.getElementById('cancelBridge');
    
    const handleConfirm = async () => {
      const amount = (document.getElementById('bridgeAmount') as HTMLInputElement).value;
      
      if (!amount) {
        alert('Por favor, insira um valor');
        return;
      }

      try {
        this.showLoading('Processando bridge...');
        modal.classList.add('hidden');
        
        const txHash = await this.walletManager.bridgeToScroll(amount);
        alert(`Bridge iniciado! Hash: ${txHash}\nOs fundos aparecerão na Scroll em alguns minutos.`);
        
        await this.handleRefresh();
      } catch (error: any) {
        console.error('Erro ao fazer bridge:', error);
        alert('Erro ao fazer bridge: ' + error.message);
      } finally {
        this.hideLoading();
        cleanup();
      }
    };
    
    const handleCancel = () => {
      modal.classList.add('hidden');
      cleanup();
    };
    
    const cleanup = () => {
      confirmBtn?.removeEventListener('click', handleConfirm);
      cancelBtn?.removeEventListener('click', handleCancel);
    };
    
    confirmBtn?.addEventListener('click', handleConfirm);
    cancelBtn?.addEventListener('click', handleCancel);
  }

  private showLoading(message: string) {
    const loader = document.getElementById('loader');
    const loaderText = document.getElementById('loaderText');
    if (loader && loaderText) {
      loaderText.textContent = message;
      loader.classList.remove('hidden');
    }
  }

  private hideLoading() {
    const loader = document.getElementById('loader');
    if (loader) {
      loader.classList.add('hidden');
    }
  }

  private showNotification(message: string, type: 'success' | 'error' | 'info') {
    const notification = document.getElementById('notification');
    const notificationText = document.getElementById('notificationText');
    const notificationIcon = document.getElementById('notificationIcon');
    
    if (!notification || !notificationText || !notificationIcon) return;

    notificationText.textContent = message;
    
    // Define a cor e ícone baseado no tipo
    notification.classList.remove('hidden');
    if (type === 'success') {
      notification.className = 'notification bg-green-500';
      notificationIcon.innerHTML = '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />';
    } else if (type === 'error') {
      notification.className = 'notification bg-red-500';
      notificationIcon.innerHTML = '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />';
    } else {
      notification.className = 'notification bg-blue-500';
      notificationIcon.innerHTML = '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />';
    }

    // Auto-hide após 3 segundos
    setTimeout(() => {
      notification.classList.add('hidden');
    }, 3000);
  }

  private render() {
    const app = document.getElementById('app');
    if (!app) return;

    app.innerHTML = `
      <div class="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
        <div class="max-w-4xl mx-auto">
          <!-- Header -->
          <header class="text-center mb-12">
            <h1 class="text-4xl sm:text-5xl font-bold text-scroll-orange mb-2">Scroll Wallet</h1>
            <p class="text-gray-600">Gerencie seus tokens na Ethereum e Scroll Testnets</p>
          </header>

          ${this.state.isConnected ? this.renderDashboard() : this.renderConnect()}
        </div>
      </div>

      <!-- Loading Overlay -->
      <div id="loader" class="hidden fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div class="bg-white rounded-3xl p-8 max-w-sm mx-4 text-center">
          <div class="animate-spin rounded-full h-16 w-16 border-b-4 border-scroll-orange mx-auto mb-4"></div>
          <p id="loaderText" class="text-scroll-dark font-medium">Carregando...</p>
        </div>
      </div>

      <!-- Notification -->
      <div id="notification" class="hidden notification">
        <div class="flex items-center gap-3">
          <svg id="notificationIcon" class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
          </svg>
          <p id="notificationText" class="text-white font-medium"></p>
        </div>
      </div>

      <!-- Send Modal -->
      <div id="sendModal" class="hidden fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-40 p-4">
        <div class="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full">
          <h2 class="text-2xl font-bold text-scroll-dark mb-6">Enviar ETH (Scroll)</h2>
          <div class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Endereço de Destino</label>
              <input type="text" id="toAddress" class="input-field" placeholder="0x..." />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Valor (ETH)</label>
              <input type="number" id="sendAmount" class="input-field" placeholder="0.0" step="0.001" />
            </div>
          </div>
          <div class="flex gap-3 mt-6">
            <button id="cancelSend" class="btn-secondary flex-1">Cancelar</button>
            <button id="confirmSend" class="btn-primary flex-1">Confirmar</button>
          </div>
        </div>
      </div>

      <!-- Bridge Modal -->
      <div id="bridgeModal" class="hidden fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-40 p-4">
        <div class="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full">
          <h2 class="text-2xl font-bold text-scroll-dark mb-6">Bridge ETH para Scroll</h2>
          <div class="space-y-4">
            <div class="bg-scroll-beige rounded-2xl p-4">
              <p class="text-sm text-gray-600 mb-1">De: Ethereum Sepolia</p>
              <p class="text-sm text-gray-600">Para: Scroll Sepolia</p>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Valor (ETH)</label>
              <input type="number" id="bridgeAmount" class="input-field" placeholder="0.0" step="0.001" />
            </div>
            <p class="text-xs text-gray-500">Os fundos aparecerão na Scroll em alguns minutos após a confirmação.</p>
          </div>
          <div class="flex gap-3 mt-6">
            <button id="cancelBridge" class="btn-secondary flex-1">Cancelar</button>
            <button id="confirmBridge" class="btn-primary flex-1">Confirmar</button>
          </div>
        </div>
      </div>
    `;

    this.attachEventListeners();
  }

  private renderConnect(): string {
    return `
      <div class="card max-w-md mx-auto text-center">
        <div class="mb-6">
          <div class="w-20 h-20 bg-scroll-orange bg-opacity-20 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg class="w-10 h-10 text-scroll-orange" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <h2 class="text-2xl font-bold text-scroll-dark mb-2">Conecte sua Carteira</h2>
          <p class="text-gray-600">Use sua MetaMask para começar</p>
        </div>
        <button id="connectBtn" class="btn-primary w-full">
          Conectar MetaMask
        </button>
      </div>
    `;
  }

  private renderDashboard(): string {
    const shortAddress = `${this.state.address.slice(0, 6)}...${this.state.address.slice(-4)}`;
    
    return `
      <!-- Account Info -->
      <div class="card mb-6">
        <div class="flex items-center justify-between mb-4">
          <div>
            <h2 class="text-xl font-bold text-scroll-dark">Conta Conectada</h2>
            <p class="text-sm text-gray-600 break-all mt-1">${shortAddress}</p>
          </div>
          <div class="flex gap-2">
            <button id="refreshBtn" class="p-2 hover:bg-gray-100 rounded-full transition-colors" title="Atualizar saldos">
              <svg class="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </button>
            <button id="disconnectBtn" class="p-2 hover:bg-red-50 rounded-full transition-colors text-red-500" title="Desconectar">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
            </button>
          </div>
        </div>
        <p class="text-xs text-gray-500 bg-gray-50 rounded-full px-3 py-1 inline-block">
          Endereço completo: ${this.state.address}
        </p>
      </div>

      <!-- Balances -->
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        <div class="card bg-gradient-to-br from-blue-50 to-blue-100">
          <h3 class="text-sm font-medium text-gray-600 mb-1">Ethereum Sepolia</h3>
          <p class="text-3xl font-bold text-scroll-dark">${parseFloat(this.state.ethereumBalance).toFixed(4)} ETH</p>
        </div>
        <div class="card bg-gradient-to-br from-orange-50 to-orange-100">
          <h3 class="text-sm font-medium text-gray-600 mb-1">Scroll Sepolia</h3>
          <p class="text-3xl font-bold text-scroll-dark">${parseFloat(this.state.scrollBalance).toFixed(4)} ETH</p>
        </div>
      </div>

      <!-- Actions -->
      <div class="card mb-6">
        <h2 class="text-xl font-bold text-scroll-dark mb-4">Ações</h2>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button id="sendBtn" class="btn-secondary">
            <svg class="w-5 h-5 inline-block mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
            Enviar (Scroll)
          </button>
          <button id="bridgeBtn" class="btn-primary">
            <svg class="w-5 h-5 inline-block mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
            </svg>
            Bridge ETH → Scroll
          </button>
        </div>
      </div>

      <!-- Transaction History -->
      <div class="card">
        <h2 class="text-xl font-bold text-scroll-dark mb-4">Histórico de Transações</h2>
        ${this.renderTransactions()}
      </div>
    `;
  }

  private renderTransactions(): string {
    if (this.transactions.length === 0) {
      return `
        <div class="text-center py-8">
          <svg class="w-16 h-16 text-gray-300 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <p class="text-gray-500">Nenhuma transação encontrada</p>
          <p class="text-sm text-gray-400 mt-1">Suas transações aparecerão aqui</p>
        </div>
      `;
    }

    return `
      <div class="space-y-3">
        ${this.transactions.map(tx => this.renderTransaction(tx)).join('')}
      </div>
    `;
  }

  private renderTransaction(tx: Transaction): string {
    const typeIcon = tx.type === 'send' ? '↑' : tx.type === 'receive' ? '↓' : '⇄';
    const typeColor = tx.type === 'send' ? 'text-red-500' : tx.type === 'receive' ? 'text-green-500' : 'text-blue-500';
    const chainBadge = tx.chain === 'ethereum' ? 'ETH' : 'Scroll';
    
    return `
      <div class="flex items-center justify-between p-4 bg-gray-50 rounded-2xl">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-full bg-white flex items-center justify-center ${typeColor} font-bold text-xl">
            ${typeIcon}
          </div>
          <div>
            <p class="font-medium text-scroll-dark capitalize">${tx.type}</p>
            <p class="text-sm text-gray-500">${new Date(tx.timestamp * 1000).toLocaleDateString('pt-BR')}</p>
          </div>
        </div>
        <div class="text-right">
          <p class="font-medium text-scroll-dark">${parseFloat(tx.value).toFixed(4)} ETH</p>
          <span class="text-xs text-gray-500 bg-white px-2 py-1 rounded-full">${chainBadge}</span>
        </div>
      </div>
    `;
  }
}
