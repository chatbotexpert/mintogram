// frontend/src/config/wagmi.js
import { createConfig, http } from 'wagmi';
import { mainnet, goerli, bsc, polygon } from 'wagmi/chains';
import { injected, walletConnect, coinbaseWallet } from 'wagmi/connectors';

const projectId = import.meta.env.VITE_WALLETCONNECT_PROJECT_ID;

export const wagmiConfig = createConfig({
  chains: [mainnet, goerli, bsc, polygon],
  connectors: [
    injected(),                                         // MetaMask & browser wallets
    walletConnect({ projectId }),                       // WalletConnect v2
    coinbaseWallet({ appName: 'Mintogram' }),           // Coinbase Wallet
  ],
  transports: {
    [mainnet.id]: http(`https://eth-mainnet.g.alchemy.com/v2/${import.meta.env.VITE_ALCHEMY_KEY}`),
    [goerli.id]:  http(`https://eth-goerli.g.alchemy.com/v2/${import.meta.env.VITE_ALCHEMY_KEY}`),
    [bsc.id]:     http('https://bsc-dataseed.binance.org'),
    [polygon.id]: http(`https://polygon-mainnet.g.alchemy.com/v2/${import.meta.env.VITE_ALCHEMY_KEY}`),
  },
});
