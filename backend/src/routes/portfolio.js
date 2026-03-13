// backend/src/routes/portfolio.js
import { Router } from 'express';
import { ethers }  from 'ethers';
import { getProvider, CHAINS } from '../config/chains.js';

const router = Router();

// GET /api/portfolio/:address  — native balance on all EVM chains
router.get('/:address', async (req, res, next) => {
  try {
    const { address } = req.params;
    if (!ethers.isAddress(address)) return res.status(400).json({ error: 'Invalid address' });

    const results = {};
    await Promise.all(
      Object.entries(CHAINS).map(async ([key, chain]) => {
        try {
          const provider = getProvider(key);
          const balance  = await provider.getBalance(address);
          results[key] = {
            chain:    chain.name,
            currency: chain.nativeCurrency,
            balance:  ethers.formatEther(balance),
            explorer: `${chain.blockExplorer}/address/${address}`,
          };
        } catch (_) {
          results[key] = { chain: chain.name, error: 'RPC unavailable' };
        }
      })
    );

    res.json({ address, chains: results });
  } catch (err) {
    next(err);
  }
});

export default router;
