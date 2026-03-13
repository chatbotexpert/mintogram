// contracts/hardhat.config.js
require('@nomicfoundation/hardhat-toolbox');
require('dotenv').config({ path: '../.env' });

const PK = process.env.DEPLOYER_PRIVATE_KEY || '0x0000000000000000000000000000000000000000000000000000000000000001';

module.exports = {
  solidity: {
    version: '0.8.22',
    settings: { optimizer: { enabled: true, runs: 200 } },
  },
  networks: {
    hardhat: {},
    goerli: {
      url: process.env.RPC_ETHEREUM_GOERLI,
      accounts: [PK],
    },
    ethereum: {
      url: process.env.RPC_ETHEREUM,
      accounts: [PK],
    },
    bnb: {
      url: process.env.RPC_BNB,
      accounts: [PK],
      chainId: 56,
    },
    polygon: {
      url: process.env.RPC_POLYGON,
      accounts: [PK],
      chainId: 137,
    },
  },
  etherscan: {
    apiKey: {
      mainnet: process.env.ETHERSCAN_API_KEY,
      goerli:  process.env.ETHERSCAN_API_KEY,
      bsc:     process.env.BSCSCAN_API_KEY,
      polygon: process.env.POLYGONSCAN_API_KEY,
    },
  },
};
