// contracts/scripts/deploy.js
const { ethers, network } = require('hardhat');

// LayerZero endpoint addresses by network
const LZ_ENDPOINTS = {
  goerli:   '0xbfD2135BFfbb0B5378b56643c2Df8a87552Bfa23',
  ethereum: '0x66A71Dcef29A0fFBDBE3c6a460a3B5BC225Cd675',
  bnb:      '0x3c2269811836af69497E5F486A85D7316753cf62',
  polygon:  '0x3c2269811836af69497E5F486A85D7316753cf62',
};

async function main() {
  const [deployer] = await ethers.getSigners();
  const netName    = network.name;
  const lzEndpoint = LZ_ENDPOINTS[netName];

  console.log(`\n🚀 Deploying Mintogram contracts on ${netName}`);
  console.log(`   Deployer: ${deployer.address}`);
  console.log(`   Balance:  ${ethers.formatEther(await deployer.provider.getBalance(deployer.address))} ETH\n`);

  // ── 1. Deploy MintogramToken ─────────────────────────────
  console.log('📦 Deploying MintogramToken...');
  const Token = await ethers.getContractFactory('MintogramToken');
  const token = await Token.deploy(
    'Mintogram Token',  // name
    'MGT',              // symbol
    1_000_000,          // total supply (before decimals)
    18,                 // decimals
    true,               // mintable
    true,               // pausable
    deployer.address    // owner
  );
  await token.waitForDeployment();
  console.log(`   ✅ MintogramToken deployed: ${await token.getAddress()}`);

  // ── 2. Deploy MintogramBridge (if LayerZero endpoint available) ──
  if (lzEndpoint) {
    console.log('\n🌉 Deploying MintogramBridge (LayerZero OFT)...');
    const Bridge = await ethers.getContractFactory('MintogramBridge');
    const bridge = await Bridge.deploy(
      'Mintogram Bridge Token',
      'mMGT',
      6,           // shared decimals (LayerZero standard)
      lzEndpoint
    );
    await bridge.waitForDeployment();
    console.log(`   ✅ MintogramBridge deployed: ${await bridge.getAddress()}`);
    console.log(`\n   ⚠️  Next step: call setTrustedRemote() on each chain to link bridges.`);
    console.log(`   See: https://layerzero.gitbook.io/docs/evm-guides/master/set-trusted-remotes`);
  }

  console.log('\n✅ Deployment complete!\n');
  console.log('Next steps:');
  console.log('  1. Copy contract addresses to your .env');
  console.log('  2. Run: npx hardhat verify <address> --network ' + netName);
  console.log('  3. Set trusted remotes between chains for bridging');
}

main().catch((err) => { console.error(err); process.exitCode = 1; });
