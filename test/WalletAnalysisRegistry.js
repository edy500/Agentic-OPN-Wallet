const { expect } = require('chai');

describe('WalletAnalysisRegistry', function () {
  it('stores and returns analyses', async function () {
    const Factory = await ethers.getContractFactory('WalletAnalysisRegistry');
    const registry = await Factory.deploy();
    await registry.waitForDeployment();

    const wallet = '0x0000000000000000000000000000000000000001';
    await registry.recordAnalysis(
      wallet,
      1,
      80,
      'Carteira ativa',
      'Resumo',
      'Acompanhar o historico',
      ['Saldo disponivel'],
      ['Validar no explorer']
    );

    expect(await registry.getAnalysisCount(wallet)).to.equal(1);

    const latest = await registry.getLatestAnalysis(wallet);
    expect(latest.wallet).to.equal(wallet);
    expect(latest.priority).to.equal(1);
    expect(latest.activityScore).to.equal(80);
    expect(latest.status).to.equal('Carteira ativa');
  });
});
