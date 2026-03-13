// frontend/src/hooks/useTokenDeploy.js
import { useState, useCallback } from 'react';
import { useWalletClient, usePublicClient } from 'wagmi';
import { encodeDeployData, parseUnits } from 'viem';

// Minimal ERC-20 ABI for deployment
const ERC20_ABI = [
  {
    type: 'constructor',
    inputs: [
      { name: 'name_',        type: 'string'  },
      { name: 'symbol_',      type: 'string'  },
      { name: 'totalSupply_', type: 'uint256' },
      { name: 'decimals_',    type: 'uint8'   },
      { name: 'mintable_',    type: 'bool'    },
      { name: 'pausable_',    type: 'bool'    },
      { name: 'owner_',       type: 'address' },
    ],
  },
];

// This bytecode must be replaced with the actual compiled output from:
// npx hardhat compile  (inside /contracts)
// Then copy artifacts/src/MintogramToken.sol/MintogramToken.json -> bytecode field
const PLACEHOLDER_BYTECODE = '0x'; // replace after: npx hardhat compile

export function useTokenDeploy() {
  const [status,          setStatus]          = useState('idle');
  const [contractAddress, setContractAddress] = useState(null);
  const [txHash,          setTxHash]          = useState(null);
  const [error,           setError]           = useState(null);

  const { data: walletClient } = useWalletClient();
  const publicClient           = usePublicClient();

  const deploy = useCallback(async ({
    name, symbol, totalSupply, decimals = 18,
    mintable = false, pausable = false,
    bytecode = PLACEHOLDER_BYTECODE,
  }) => {
    if (!walletClient) throw new Error('Wallet not connected');
    if (!bytecode || bytecode === '0x') {
      throw new Error('Compile contracts first: cd contracts && npm run compile');
    }

    setStatus('signing');
    setError(null);
    setContractAddress(null);
    setTxHash(null);

    try {
      const deployData = encodeDeployData({
        abi:      ERC20_ABI,
        bytecode,
        args: [
          name,
          symbol,
          parseUnits(totalSupply.toString(), decimals),
          decimals,
          mintable,
          pausable,
          walletClient.account.address,
        ],
      });

      const hash = await walletClient.deployContract({
        abi:      ERC20_ABI,
        bytecode,
        args: [
          name,
          symbol,
          parseUnits(totalSupply.toString(), decimals),
          decimals,
          mintable,
          pausable,
          walletClient.account.address,
        ],
      });

      setTxHash(hash);
      setStatus('pending');

      const receipt = await publicClient.waitForTransactionReceipt({ hash });
      const addr    = receipt.contractAddress;
      setContractAddress(addr);
      setStatus('done');
      return { hash, contractAddress: addr, receipt };
    } catch (e) {
      setError(e.shortMessage || e.message);
      setStatus('error');
      throw e;
    }
  }, [walletClient, publicClient]);

  const reset = () => {
    setStatus('idle');
    setContractAddress(null);
    setTxHash(null);
    setError(null);
  };

  return { status, contractAddress, txHash, error, deploy, reset };
}
