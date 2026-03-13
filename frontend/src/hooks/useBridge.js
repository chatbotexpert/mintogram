// frontend/src/hooks/useBridge.js
import { useState, useCallback } from 'react';
import { useWalletClient, usePublicClient } from 'wagmi';
import { parseEther, encodeFunctionData } from 'viem';
import { getBridgeQuote } from '../utils/api';

// LayerZero chain IDs
const LZ_CHAIN_IDS = { ethereum: 101, bnb: 102, polygon: 109, goerli: 10121 };

// MintogramBridge ABI (sendFrom function)
const BRIDGE_ABI = [
  {
    name: 'bridge',
    type: 'function',
    inputs: [
      { name: 'dstChainId',  type: 'uint16'  },
      { name: 'toAddress',   type: 'bytes32'  },
      { name: 'amount',      type: 'uint256'  },
      { name: 'refundAddr',  type: 'address'  },
    ],
    outputs: [],
    stateMutability: 'payable',
  },
];

export function useBridge() {
  const [status,  setStatus]  = useState('idle');    // idle | quoting | signing | pending | done | error
  const [quote,   setQuote]   = useState(null);
  const [txHash,  setTxHash]  = useState(null);
  const [error,   setError]   = useState(null);

  const { data: walletClient } = useWalletClient();
  const publicClient           = usePublicClient();

  const fetchQuote = useCallback(async ({ from, to, amount, tokenAddress, recipient }) => {
    setStatus('quoting');
    setError(null);
    try {
      const q = await getBridgeQuote({ from, to, amount, tokenAddress, recipient });
      setQuote(q);
      setStatus('idle');
      return q;
    } catch (e) {
      setError(e.message);
      setStatus('error');
    }
  }, []);

  const executeBridge = useCallback(async ({
    bridgeContractAddress,
    fromChain,
    toChain,
    amount,
    recipient,
    nativeFee,
  }) => {
    if (!walletClient) throw new Error('Wallet not connected');
    setStatus('signing');
    setError(null);

    try {
      const dstChainId  = LZ_CHAIN_IDS[toChain];
      const toBytes32   = recipient.padStart(64, '0');
      const amountWei   = parseEther(amount.toString());
      const feeWei      = parseEther((nativeFee || '0.003').toString());

      const data = encodeFunctionData({
        abi:      BRIDGE_ABI,
        functionName: 'bridge',
        args: [dstChainId, `0x${toBytes32}`, amountWei, walletClient.account.address],
      });

      const hash = await walletClient.sendTransaction({
        to:    bridgeContractAddress,
        data,
        value: feeWei,
      });

      setTxHash(hash);
      setStatus('pending');

      // Wait for confirmation
      const receipt = await publicClient.waitForTransactionReceipt({ hash });
      setStatus(receipt.status === 'success' ? 'done' : 'error');
      return { hash, receipt };
    } catch (e) {
      setError(e.shortMessage || e.message);
      setStatus('error');
      throw e;
    }
  }, [walletClient, publicClient]);

  const reset = () => { setStatus('idle'); setQuote(null); setTxHash(null); setError(null); };

  return { status, quote, txHash, error, fetchQuote, executeBridge, reset };
}
