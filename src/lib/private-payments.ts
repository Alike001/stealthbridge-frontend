/**
 * Local adapter for `@stealthbridge/sdk/private` (0.4.0-next.N). Until that
 * module is published, the types below are copied verbatim from the agreed
 * contract (stealthbridge-sdk/src/private/types.ts) and no function is wired:
 * `privateClient()` returns null, so every screen shows its honest disabled
 * state. The lead replaces the body of `privateClient()` with the real client.
 * Nothing here simulates a payment, a balance or a receipt.
 */

/** Stablecoins supported on Stellar. One SPP pool per asset. */
export type PrivateAsset = "EURC" | "USDC";

/** Decimal string with up to 7 places, e.g. "12.5". Never a float. */
export type DecimalAmount = string;

export type StellarNetwork = "testnet";

/** Stellar Wallets Kit module ids (2.8.0). `varial` is the former Freighter. */
export type WalletId =
  | "varial" | "xbull" | "lobstr" | "albedo" | "rabet" | "hana" | "hot-wallet"
  | "klever" | "onekey" | "bitget" | "ledger" | "trezor" | "wallet_connect"
  | (string & {});

/** One signer interface for every wallet; the app never calls a wallet API directly. */
export interface StellarSigner {
  readonly address: string; // G…
  signTransaction(xdr: string, opts: { networkPassphrase: string }): Promise<string>;
  signAuthEntry(entryXdr: string, opts: { networkPassphrase: string }): Promise<string>;
  /** SEP-53. Absent when the wallet cannot sign arbitrary messages. */
  signMessage?(message: string): Promise<string>;
}

/**
 * How shielded keys are created for this wallet:
 * - `wallet-message`: derived from a SEP-53 signMessage (same account → same keys in any SEP-53 wallet);
 * - `device-key`: a key generated and held on this device, encrypted at rest; needs a backup file.
 */
export type ShieldedKeySource = "wallet-message" | "device-key";

export interface WalletCapabilities {
  walletId: WalletId;
  walletName: string; // e.g. "Varial (formerly Freighter)"
  address: string;
  signMessage: boolean;
  signAuthEntry: boolean;
  keySource: ShieldedKeySource;
  hardware: boolean;
}

export interface WalletOption {
  id: WalletId;
  name: string;
  icon?: string;
  installed: boolean;
  kind: "extension" | "web" | "mobile" | "hardware";
}

/** Address others pay privately. Share as text, QR or payment link. */
export interface ShieldedAddress {
  /** Encoded shielded receiving key (upstream format). */
  value: string;
  owner: string; // the G… account
  /** True when listed in the public key registry so payers can use the G… address. */
  registered: boolean;
}

export interface Balances {
  public: Array<{ asset: PrivateAsset | "XLM"; amount: DecimalAmount }>;
  /** From notes this device has synced; `syncedThroughLedger` says how fresh. */
  private: Array<{ asset: PrivateAsset; amount: DecimalAmount }>;
  syncedThroughLedger: number | null;
}

export type PaymentKind = "shield" | "private-send" | "private-receive" | "withdraw";

/** What a receipt row reveals and to whom. */
export type Visibility = "private" | "public";

export interface Receipt {
  id: string; // tx hash
  kind: PaymentKind;
  asset: PrivateAsset;
  amount: DecimalAmount;
  /** Only ever set from a confirmed ledger. */
  confirmedAt: string; // ISO time
  ledger: number;
  txHash: string;
  counterparty?: string; // shielded address or G…, known to this device only
  rows: Array<{ label: string; value: string; visibility: Visibility }>;
}

/** Progress for long operations. Proving reports honest stages, never a fake percentage. */
export type ProgressEvent =
  | { stage: "preparing" }
  | { stage: "loading-circuits"; loadedBytes: number; totalBytes: number | null }
  | { stage: "proving"; elapsedMs: number }
  | { stage: "awaiting-signature" }
  | { stage: "submitting" }
  | { stage: "awaiting-confirmation"; txHash: string }
  | { stage: "confirmed"; txHash: string; ledger: number };

export interface OperationOptions {
  onProgress?: (event: ProgressEvent) => void;
  signal?: AbortSignal;
}

export type PrivateErrorCode =
  | "WALLET_REJECTED"
  | "UNSUPPORTED_WALLET"
  | "INSUFFICIENT_BALANCE"
  | "POOL_REFUSED"
  | "PROOF_FAILED"
  | "NETWORK"
  | "KEYS_MISSING"
  | "INVALID_INPUT"
  | "MAINNET_BLOCKED";

export interface PrivateClient {
  readonly network: StellarNetwork;
  listWallets(): Promise<WalletOption[]>;
  connect(walletId: WalletId): Promise<WalletCapabilities>;
  capabilities(): WalletCapabilities | null;
  disconnect(): Promise<void>;

  getShieldedAddress(): Promise<ShieldedAddress>;
  /** Opt in to the public key registry (a public transaction). */
  register(opts?: OperationOptions): Promise<Receipt>;

  shield(asset: PrivateAsset, amount: DecimalAmount, opts?: OperationOptions): Promise<Receipt>;
  /** `to` is a shielded address, or a G… account listed in the registry. */
  sendPrivately(to: string, asset: PrivateAsset, amount: DecimalAmount, opts?: OperationOptions): Promise<Receipt>;
  withdraw(to: string, asset: PrivateAsset, amount: DecimalAmount, opts?: OperationOptions): Promise<Receipt>;

  sync(opts?: OperationOptions): Promise<{ syncedThroughLedger: number; newReceipts: number }>;
  balances(): Promise<Balances>;
  receipts(): Promise<Receipt[]>;

  /** Encrypted backup file (passphrase-protected). */
  backupKeys(passphrase: string): Promise<Blob>;
  restoreKeys(file: Blob, passphrase: string): Promise<void>;
  /** Removes shielded keys and notes from this device. */
  forgetKeys(): Promise<void>;
  lastBackupAt(): Promise<string | null>;
}

/** True once the SDK's private module is wired in. Screens disable their final action until then. */
export const PRIVATE_PAYMENTS_WIRED = false;

/** The private payments client, or null until the SDK module lands. */
export function privateClient(): PrivateClient | null {
  return null;
}
