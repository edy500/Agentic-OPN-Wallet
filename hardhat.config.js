require('@nomicfoundation/hardhat-toolbox');

const OPN_RPC_URL = process.env.NEXT_PUBLIC_OPN_RPC_URL || 'https://testnet-rpc.iopn.tech';
const PRIVATE_KEY = process.env.DEPLOYER_PRIVATE_KEY || '';

module.exports = {
  solidity: {
    version: '0.8.20',
    settings: {
      optimizer: {
        enabled: true,
        runs: 200
      }
    }
  },
  networks: {
    hardhat: {},
    opnTestnet: {
      url: OPN_RPC_URL,
      chainId: 984,
      accounts: PRIVATE_KEY ? [PRIVATE_KEY] : []
    }
  }
};
