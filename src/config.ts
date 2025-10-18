// Configurações da aplicação
export const config = {
  web3AuthClientId: import.meta.env.VITE_WEB3AUTH_CLIENT_ID || '',
  rpcUrls: {
    ethereumSepolia: import.meta.env.VITE_ETHEREUM_SEPOLIA_RPC || 'https://rpc.sepolia.org',
    scrollSepolia: import.meta.env.VITE_SCROLL_SEPOLIA_RPC || 'https://sepolia-rpc.scroll.io',
  },
  chainIds: {
    ethereumSepolia: 11155111,
    scrollSepolia: 534351,
  },
  scrollBridgeContract: '0x13FBE0D0e5552b8c9c4AE9e2435F38f37355998a', // Scroll Sepolia Bridge
};

export const chains = {
  ethereumSepolia: {
    chainId: config.chainIds.ethereumSepolia,
    name: 'Ethereum Sepolia',
    currency: 'ETH',
    explorerUrl: 'https://sepolia.etherscan.io',
    rpcUrl: config.rpcUrls.ethereumSepolia,
  },
  scrollSepolia: {
    chainId: config.chainIds.scrollSepolia,
    name: 'Scroll Sepolia',
    currency: 'ETH',
    explorerUrl: 'https://sepolia.scrollscan.com',
    rpcUrl: config.rpcUrls.scrollSepolia,
  },
};
