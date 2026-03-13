// frontend/src/utils/api.js
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:4000',
  timeout: 15000,
});

// ── BRIDGE ─────────────────────────────────────────────────
export const getBridgeQuote = ({ from, to, amount, tokenAddress, recipient }) =>
  api.get('/api/bridge/quote', { params: { from, to, amount, tokenAddress, recipient } }).then(r => r.data);

export const getBridgeStatus = (txHash, chain) =>
  api.get(`/api/bridge/status/${txHash}`, { params: { chain } }).then(r => r.data);

export const getBridgeHistory = (address) =>
  api.get(`/api/bridge/history/${address}`).then(r => r.data);

// ── TOKENS ─────────────────────────────────────────────────
export const getTokenInfo = (address, chain = 'ethereum') =>
  api.get(`/api/tokens/${address}`, { params: { chain } }).then(r => r.data);

export const getTokenBalance = (tokenAddress, wallet, chain = 'ethereum') =>
  api.get(`/api/tokens/${tokenAddress}/balance/${wallet}`, { params: { chain } }).then(r => r.data);

// ── PORTFOLIO ───────────────────────────────────────────────
export const getPortfolio = (address) =>
  api.get(`/api/portfolio/${address}`).then(r => r.data);

// ── GAS ─────────────────────────────────────────────────────
export const getGasPrices = () =>
  api.get('/api/gas').then(r => r.data);
