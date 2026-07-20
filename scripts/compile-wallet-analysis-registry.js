const fs = require('fs');
const path = require('path');
const solc = require('solc');

const projectRoot = process.cwd();
const sourcePath = path.join(projectRoot, 'contracts', 'WalletAnalysisRegistry.sol');
const artifactPath = path.join(
  projectRoot,
  'artifacts',
  'contracts',
  'WalletAnalysisRegistry.sol',
  'WalletAnalysisRegistry.json'
);

const source = fs.readFileSync(sourcePath, 'utf8');
const input = {
  language: 'Solidity',
  sources: {
    'contracts/WalletAnalysisRegistry.sol': {
      content: source
    }
  },
  settings: {
    optimizer: {
      enabled: true,
      runs: 200
    },
    viaIR: true,
    outputSelection: {
      '*': {
        '*': ['abi', 'evm.bytecode', 'evm.deployedBytecode']
      }
    }
  }
};

const output = JSON.parse(solc.compile(JSON.stringify(input)));

if (output.errors?.length) {
  const fatalErrors = output.errors.filter((item) => item.severity === 'error');
  output.errors.forEach((item) => {
    const prefix = item.severity === 'error' ? 'error' : 'warning';
    console.log(`${prefix}: ${item.formattedMessage || item.message}`);
  });
  if (fatalErrors.length > 0) {
    process.exit(1);
  }
}

const compiled = output.contracts['contracts/WalletAnalysisRegistry.sol'].WalletAnalysisRegistry;

fs.mkdirSync(path.dirname(artifactPath), { recursive: true });
fs.writeFileSync(
  artifactPath,
  JSON.stringify(
    {
      contractName: 'WalletAnalysisRegistry',
      sourceName: 'contracts/WalletAnalysisRegistry.sol',
      abi: compiled.abi,
      bytecode: `0x${compiled.evm.bytecode.object}`,
      deployedBytecode: `0x${compiled.evm.deployedBytecode.object}`,
      linkReferences: {},
      deployedLinkReferences: {}
    },
    null,
    2
  )
);

console.log(`Artifact written to ${artifactPath}`);
