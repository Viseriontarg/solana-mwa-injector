// Empty shim for Node.js 'stream' module.
// The qrcode dependency (transitive via @solana-mobile/wallet-standard-mobile)
// imports 'stream' for server-side QR rendering. Our code path only uses
// LocalSolanaMobileWalletAdapterWallet which never touches qrcode's stream code.
export default {};
export const Readable = undefined;
export const Writable = undefined;
export const Transform = undefined;
export const PassThrough = undefined;
