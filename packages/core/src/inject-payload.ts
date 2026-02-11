/**
 * MWA Wallet Standard Injection Payload
 *
 * This IIFE registers the Solana Mobile Wallet Adapter as a wallet-standard
 * wallet on the current page. It is designed to be injected into arbitrary
 * web pages via a Chrome extension content script, CDP scripting, or a
 * userscript manager.
 */

import {
  registerMwa,
  createDefaultAuthorizationCache,
  createDefaultChainSelector,
  createDefaultWalletNotFoundHandler,
} from '@solana-mobile/wallet-standard-mobile';

import {
  SOLANA_MAINNET_CHAIN,
  SOLANA_DEVNET_CHAIN,
} from '@solana/wallet-standard-chains';

declare global {
  interface Window {
    __MWA_INJECTOR_ACTIVE__?: boolean;
  }
}

(function injectMwa() {
  // Guard against double-injection
  if (window.__MWA_INJECTOR_ACTIVE__) {
    console.log('[MWA Injector] Already active, skipping duplicate injection.');
    return;
  }
  window.__MWA_INJECTOR_ACTIVE__ = true;

  try {
    registerMwa({
      appIdentity: {
        uri: window.location.origin,
      },
      authorizationCache: createDefaultAuthorizationCache(),
      chains: [SOLANA_MAINNET_CHAIN, SOLANA_DEVNET_CHAIN],
      chainSelector: createDefaultChainSelector(),
      onWalletNotFound: createDefaultWalletNotFoundHandler(),
    });

    console.log(
      '[MWA Injector] Mobile Wallet Adapter registered successfully.',
      `Origin: ${window.location.origin}`
    );
  } catch (err) {
    console.error('[MWA Injector] Failed to register MWA wallet:', err);
    window.__MWA_INJECTOR_ACTIVE__ = false;
  }
})();
