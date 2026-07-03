// Minimal human-readable ABIs (ethers v6 supports this string format directly).
// These cover exactly the functions the UI calls.

export const ERC20_ABI = [
  "function name() view returns (string)",
  "function symbol() view returns (string)",
  "function decimals() view returns (uint8)",
  "function balanceOf(address) view returns (uint256)",
  "function allowance(address owner, address spender) view returns (uint256)",
  "function approve(address spender, uint256 amount) returns (bool)",
  "function faucet()",
];

export const VAULT_ABI = [
  "function name() view returns (string)",
  "function symbol() view returns (string)",
  "function asset() view returns (address)",
  "function decimals() view returns (uint8)",
  "function totalAssets() view returns (uint256)",
  "function totalSupply() view returns (uint256)",
  "function balanceOf(address) view returns (uint256)",
  "function convertToAssets(uint256 shares) view returns (uint256)",
  "function convertToShares(uint256 assets) view returns (uint256)",
  "function maxWithdraw(address owner) view returns (uint256)",
  "function deposit(uint256 assets, address receiver) returns (uint256)",
  "function withdraw(uint256 assets, address receiver, address owner) returns (uint256)",
  "function strategy() view returns (address)",
  "event Deposit(address indexed sender, address indexed owner, uint256 assets, uint256 shares)",
  "event Withdraw(address indexed sender, address indexed receiver, address indexed owner, uint256 assets, uint256 shares)",
];

export const RISK_ORACLE_ABI = [
  "function getRiskScore(address protocol) view returns (uint256)",
  "function latestRoundData(address protocol) view returns (uint256 answer, uint256 updatedAt)",
];

export const REGISTRY_ABI = [
  "function protocolCount() view returns (uint256)",
  "function strategyWhitelist(address) view returns (bool)",
];

export const CONFIG_ABI = [
  "function liquidationThreshold() view returns (uint256)",
  "function protocolFeeBps() view returns (uint256)",
];

export const PRICE_ORACLE_ABI = [
  "function getPrice(address token) view returns (uint256)",
  "function valueUSD(address token, uint256 amount, uint8 tokenDecimals) view returns (uint256)",
];

export const LENDING_ABI = [
  "function collateralToken() view returns (address)",
  "function debtToken() view returns (address)",
  "function collateralOf(address) view returns (uint256)",
  "function debtOf(address) view returns (uint256)",
  "function totalCollateral() view returns (uint256)",
  "function totalDebt() view returns (uint256)",
  "function liquidationThresholdBps() view returns (uint256)",
  "function collateralValueUSD(address) view returns (uint256)",
  "function debtValueUSD(address) view returns (uint256)",
  "function healthFactor(address) view returns (uint256)",
  "function maxBorrowable(address) view returns (uint256)",
  "function depositCollateral(uint256 amount)",
  "function borrow(uint256 amount)",
  "function repay(uint256 amount)",
  "function withdrawCollateral(uint256 amount)",
  "event CollateralDeposited(address indexed user, uint256 amount)",
  "event Borrowed(address indexed user, uint256 amount)",
  "event Repaid(address indexed user, uint256 amount)",
  "event CollateralWithdrawn(address indexed user, uint256 amount)",
];
