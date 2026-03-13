// backend/src/routes/bridge.js
import { Router } from 'express';
import { ethers }  from 'ethers';
import { z }       from 'zod';
import { getProvider, CHAINS } from '../config/chains.js';

const router = Router();

// LayerZero OFT (Omnichain Fungible Token) ABI — key functions only
const OFT_ABI = [
  "function estimateSendFee(uint16 dstChainId, bytes calldata toAddress, uint256 amount, bool useZro, bytes calldata adapterParams) external view returns (uint256 nativeFee, uint256 zroFee)",
  "function sendFrom(address from, uint16 dstChainId, bytes calldata toAddress, uint256 amount, address payable refundAddress, address zroPaymentAddress, bytes calldata adapterParams) external payable",
  "event SendToChain(uint16 indexed dstChainId, address indexed from, bytes indexed toAddress, uint256 amount)"
];

// ── GET BRIDGE QUOTE ───────────────────────────────────────
// GET /api/bridge/quote?from=ethereum&to=polygon&amount=100&tokenAddress=0x...
router.get('/quote', async (req, res, next) => {
  try {
    const { from, to, amount, tokenAddress } = req.query;

    const fromChain = CHAINS[from];
    const toChain   = CHAINS[to];
    if (!fromChain || !toChain) return res.status(400).json({ error: 'Invalid chain' });

    const provider = getProvider(from);

    // Get gas price
    const feeData    = await provider.getFeeData();
    const gasPriceGw = Number(ethers.formatUnits(feeData.gasPrice || 0n, 'gwei')).toFixed(2);

    // If a real OFT contract is provided, get LayerZero native fee quote
    let layerZeroFee = '0';
    if (tokenAddress && ethers.isAddress(tokenAddress)) {
      try {
        const oft          = new ethers.Contract(tokenAddress, OFT_ABI, provider);
        const amountWei    = ethers.parseEther(amount.toString());
        const addrBytes    = ethers.zeroPadValue(req.query.recipient || ethers.ZeroAddress, 32);
        const adapterParams = ethers.solidityPacked(['uint16', 'uint256'], [1, 200000]);

        const [nativeFee] = await oft.estimateSendFee(
          toChain.layerZeroChainId,
          addrBytes,
          amountWei,
          false,
          adapterParams
        );
        layerZeroFee = ethers.formatEther(nativeFee);
      } catch (_) {
        // contract not deployed yet — use estimate
        layerZeroFee = '0.002';
      }
    }

    const bridgeFeePercent = 0.16; // 0.16%
    const bridgeFee  = (parseFloat(amount) * bridgeFeePercent / 100).toFixed(4);
    const youReceive = (parseFloat(amount) - parseFloat(bridgeFee)).toFixed(4);

    res.json({
      from: fromChain.name,
      to:   toChain.name,
      amount,
      bridgeFee,
      layerZeroFee,
      gasPrice: gasPriceGw + ' gwei',
      estimatedTime: '3-5 minutes',
      youReceive,
      protocol: 'LayerZero',
      dstChainId: toChain.layerZeroChainId,
    });
  } catch (err) {
    next(err);
  }
});

// ── GET BRIDGE STATUS ──────────────────────────────────────
// GET /api/bridge/status/:txHash?chain=ethereum
router.get('/status/:txHash', async (req, res, next) => {
  try {
    const { txHash } = req.params;
    const { chain = 'ethereum' } = req.query;
    const provider = getProvider(chain);

    const [tx, receipt] = await Promise.all([
      provider.getTransaction(txHash),
      provider.getTransactionReceipt(txHash)
    ]);

    if (!tx) return res.status(404).json({ error: 'Transaction not found' });

    const currentBlock = await provider.getBlockNumber();
    const confirmations = receipt ? currentBlock - receipt.blockNumber : 0;

    res.json({
      txHash,
      status:       receipt ? (receipt.status === 1 ? 'confirmed' : 'failed') : 'pending',
      confirmations,
      blockNumber:  receipt?.blockNumber || null,
      gasUsed:      receipt ? receipt.gasUsed.toString() : null,
      from:         tx.from,
      to:           tx.to,
      value:        ethers.formatEther(tx.value),
    });
  } catch (err) {
    next(err);
  }
});

// ── GET BRIDGE HISTORY ─────────────────────────────────────
// GET /api/bridge/history/:address
router.get('/history/:address', async (req, res, next) => {
  try {
    const { address } = req.params;
    if (!ethers.isAddress(address)) return res.status(400).json({ error: 'Invalid address' });

    // In production: query your PostgreSQL database
    // For now: return mock history + note
    res.json({
      address,
      note: 'Connect your DB (DATABASE_URL in .env) to persist real bridge history.',
      bridges: [
        { from: 'Ethereum', to: 'Polygon',   amount: '500 USDT', status: 'confirmed', ts: Date.now() - 7200000 },
        { from: 'BNB Chain', to: 'Ethereum', amount: '1.2 BNB',  status: 'confirmed', ts: Date.now() - 172800000 },
      ]
    });
  } catch (err) {
    next(err);
  }
});

export default router;
