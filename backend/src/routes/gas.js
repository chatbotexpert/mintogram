// backend/src/routes/gas.js
import { Router } from 'express';
import { ethers }  from 'ethers';
import { getProvider, CHAINS } from '../config/chains.js';

const router = Router();

// GET /api/gas  — returns gas prices for all EVM chains
router.get('/', async (req, res, next) => {
  try {
    const results = {};
    await Promise.all(
      Object.entries(CHAINS).map(async ([key, chain]) => {
        try {
          const provider = getProvider(key);
          const feeData  = await provider.getFeeData();
          results[key] = {
            name:    chain.name,
            gasPrice: Number(ethers.formatUnits(feeData.gasPrice || 0n, 'gwei')).toFixed(2) + ' gwei',
            maxFee:   feeData.maxFeePerGas
              ? Number(ethers.formatUnits(feeData.maxFeePerGas, 'gwei')).toFixed(2) + ' gwei'
              : null,
          };
        } catch (_) {
          results[key] = { name: chain.name, error: 'RPC unavailable' };
        }
      })
    );
    res.json(results);
  } catch (err) {
    next(err);
  }
});

export default router;
