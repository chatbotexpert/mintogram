// backend/src/config/chains.js
import { ethers } from 'ethers';

export const CHAINS = {
  ethereum: {
    id: 1,
    name: 'Ethereum',
    rpc: process.env.RPC_ETHEREUM,
    nativeCurrency: 'ETH',
    layerZeroChainId: 101,
    blockExplorer: 'https://etherscan.io',
  },
  goerli: {
    id: 5,
    name: 'Goerli Testnet',
    rpc: process.env.RPC_ETHEREUM_GOERLI,
    nativeCurrency: 'ETH',
    layerZeroChainId: 10121,
    blockExplorer: 'https://goerli.etherscan.io',
  },
  bnb: {
    id: 56,
    name: 'BNB Chain',
    rpc: process.env.RPC_BNB,
    nativeCurrency: 'BNB',
    layerZeroChainId: 102,
    blockExplorer: 'https://bscscan.com',
  },
  polygon: {
    id: 137,
    name: 'Polygon',
    rpc: process.env.RPC_POLYGON,
    nativeCurrency: 'MATIC',
    layerZeroChainId: 109,
    blockExplorer: 'https://polygonscan.com',
  },
};

// Shared ethers providers (read-only, server-side)
const providers = {};
export function getProvider(chainKey) {
  if (!providers[chainKey]) {
    const chain = CHAINS[chainKey];
    if (!chain) throw new Error(`Unknown chain: ${chainKey}`);
    providers[chainKey] = new ethers.JsonRpcProvider(chain.rpc);
  }
  return providers[chainKey];
}

// Server-side signer (deployer wallet) — only used for relayer ops
export function getDeployerSigner(chainKey) {
  const provider = getProvider(chainKey);
  return new ethers.Wallet(process.env.DEPLOYER_PRIVATE_KEY, provider);
}
