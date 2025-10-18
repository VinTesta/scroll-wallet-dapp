/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_WEB3AUTH_CLIENT_ID: string;
  readonly VITE_ETHEREUM_SEPOLIA_RPC: string;
  readonly VITE_SCROLL_SEPOLIA_RPC: string;
  readonly VITE_ETHERSCAN_API_KEY?: string;
  readonly VITE_SCROLLSCAN_API_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

interface Window {
  ethereum?: any;
}
