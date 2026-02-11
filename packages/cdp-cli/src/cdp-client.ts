/**
 * CDP WebSocket client — connects to a Chrome tab and injects the MWA payload.
 */

import WebSocket from 'ws';

let messageId = 0;

function nextId(): number {
  return ++messageId;
}

interface CDPResponse {
  id: number;
  result?: any;
  error?: { code: number; message: string };
}

/**
 * Send a CDP command over a WebSocket and wait for the response.
 */
function sendCommand(
  ws: WebSocket,
  method: string,
  params: Record<string, any> = {}
): Promise<CDPResponse> {
  return new Promise((resolve, reject) => {
    const id = nextId();
    const timeout = setTimeout(() => reject(new Error(`CDP command ${method} timed out`)), 10000);

    const handler = (data: WebSocket.Data) => {
      try {
        const msg: CDPResponse = JSON.parse(data.toString());
        if (msg.id === id) {
          clearTimeout(timeout);
          ws.off('message', handler);
          resolve(msg);
        }
      } catch {
        // Ignore parse errors for event messages
      }
    };

    ws.on('message', handler);
    ws.send(JSON.stringify({ id, method, params }));
  });
}

/**
 * Connect to a Chrome tab via CDP and inject the MWA payload.
 *
 * - Uses Page.addScriptToEvaluateOnNewDocument so every future navigation
 *   automatically gets the wallet injected (earliest possible timing).
 * - Also calls Runtime.evaluate to inject into the currently loaded page.
 */
export async function injectIntoTab(
  wsUrl: string,
  payload: string,
  tabTitle: string
): Promise<void> {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(wsUrl);

    ws.on('error', (err) => {
      reject(new Error(`WebSocket error for "${tabTitle}": ${err.message}`));
    });

    ws.on('open', async () => {
      try {
        // Enable Page domain (required for addScriptToEvaluateOnNewDocument)
        const enableResult = await sendCommand(ws, 'Page.enable');
        if (enableResult.error) {
          console.warn(`  [warn] Page.enable failed for "${tabTitle}": ${enableResult.error.message}`);
        }

        // Inject for all future navigations
        const addScriptResult = await sendCommand(ws, 'Page.addScriptToEvaluateOnNewDocument', {
          source: payload,
        });
        if (addScriptResult.error) {
          console.error(`  [error] addScriptToEvaluateOnNewDocument failed: ${addScriptResult.error.message}`);
        } else {
          console.log(`  [ok] Registered persistent injection for "${tabTitle}"`);
        }

        // Inject into the currently loaded page
        const evalResult = await sendCommand(ws, 'Runtime.evaluate', {
          expression: payload,
          allowUnsafeEvalBlockedByCSP: true,
        });
        if (evalResult.error) {
          console.warn(`  [warn] Runtime.evaluate failed for "${tabTitle}": ${evalResult.error.message}`);
        } else {
          console.log(`  [ok] Injected into current page: "${tabTitle}"`);
        }

        // Keep WebSocket open so persistent injection survives
        resolve();
      } catch (err) {
        reject(err);
      }
    });
  });
}
