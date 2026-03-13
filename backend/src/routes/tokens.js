// backend/src/routes/tokens.js
import { Router } from 'express';
import { ethers }  from 'ethers';
import { getProvider } from '../config/chains.js';

const router = Router();

// Minimal ERC-20 ABI for reading deployed tokens
const ERC20_ABI = [
  "function name() view returns (string)",
  "function symbol() view returns (string)",
  "function totalSupply() view returns (uint256)",
  "function decimals() view returns (uint8)",
  "function balanceOf(address owner) view returns (uint256)",
];

// ── GET TOKEN INFO ─────────────────────────────────────────
// GET /api/tokens/:address?chain=ethereum
router.get('/:address', async (req, res, next) => {
  try {
    const { address } = req.params;
    const { chain = 'ethereum' } = req.query;

    if (!ethers.isAddress(address)) return res.status(400).json({ error: 'Invalid token address' });

    const provider = getProvider(chain);
    const token    = new ethers.Contract(address, ERC20_ABI, provider);

    const [name, symbol, totalSupply, decimals] = await Promise.all([
      token.name(),
      token.symbol(),
      token.totalSupply(),
      token.decimals(),
    ]);

    res.json({
      address,
      chain,
      name,
      symbol,
      totalSupply: ethers.formatUnits(totalSupply, decimals),
      decimals: Number(decimals),
    });
  } catch (err) {
    next(err);
  }
});

// ── GET TOKEN BALANCE FOR WALLET ───────────────────────────
// GET /api/tokens/:address/balance/:wallet?chain=ethereum
router.get('/:address/balance/:wallet', async (req, res, next) => {
  try {
    const { address, wallet } = req.params;
    const { chain = 'ethereum' } = req.query;

    if (!ethers.isAddress(address)) return res.status(400).json({ error: 'Invalid token address' });
    if (!ethers.isAddress(wallet))  return res.status(400).json({ error: 'Invalid wallet address' });

    const provider = getProvider(chain);
    const token    = new ethers.Contract(address, ERC20_ABI, provider);
    const [balance, decimals] = await Promise.all([token.balanceOf(wallet), token.decimals()]);

    res.json({
      wallet,
      tokenAddress: address,
      balance: ethers.formatUnits(balance, decimals),
      chain,
    });
  } catch (err) {
    next(err);
  }
});

// ── VERIFY CONTRACT ────────────────────────────────────────
// POST /api/tokens/verify  { address, chain }
router.post('/verify', async (req, res, next) => {
  try {
    const { address, chain = 'ethereum' } = req.body;
    if (!ethers.isAddress(address)) return res.status(400).json({ error: 'Invalid address' });

    const provider = getProvider(chain);
    const code     = await provider.getCode(address);
    const isContract = code !== '0x';

    res.json({ address, chain, isContract, note: isContract ? 'Contract found on-chain' : 'No contract at this address' });
  } catch (err) {
    next(err);
  }
});

export default router;
