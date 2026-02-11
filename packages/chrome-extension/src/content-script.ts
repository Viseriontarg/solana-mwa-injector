/**
 * Content script — runs in the extension's isolated world at document_start.
 *
 * Since wallet-standard events are CustomEvents on the page's main window,
 * we cannot call registerMwa() from the isolated world. Instead, we inject
 * the pre-built IIFE as a <script> element so it executes in the page's
 * main world.
 */

async function inject() {
  // Check if injection is enabled
  const { enabled } = await chrome.storage.local.get({ enabled: true });
  if (!enabled) return;

  const script = document.createElement('script');
  script.src = chrome.runtime.getURL('lib/mwa-inject.iife.js');
  script.onload = () => script.remove();

  // document.documentElement exists at document_start, unlike head/body
  (document.documentElement || document).appendChild(script);
}

inject();
