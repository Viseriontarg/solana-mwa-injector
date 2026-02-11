/**
 * ADB helpers — port-forwarding and Chrome tab discovery.
 */

import { execSync } from 'child_process';

export interface ChromeTab {
  id: string;
  title: string;
  url: string;
  webSocketDebuggerUrl: string;
}

/**
 * Forward the Chrome DevTools remote debugging socket from the Android device
 * to a local TCP port.
 */
export function forwardDevToolsPort(port: number, serial?: string): void {
  const serialFlag = serial ? `-s ${serial}` : '';
  const cmd = `adb ${serialFlag} forward tcp:${port} localabstract:chrome_devtools_remote`;
  try {
    execSync(cmd, { stdio: 'pipe' });
  } catch (err) {
    throw new Error(
      `Failed to run: ${cmd}\n` +
      'Ensure:\n' +
      '  1. ADB is installed and on your PATH\n' +
      '  2. USB debugging is enabled on the device\n' +
      '  3. The device is connected via USB\n' +
      '  4. Chrome is running on the device'
    );
  }
}

/**
 * Fetch the list of inspectable tabs from Chrome DevTools.
 */
export async function listTabs(port: number): Promise<ChromeTab[]> {
  const url = `http://localhost:${port}/json`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to fetch tab list from ${url}: ${response.status}`);
  }
  const tabs: any[] = await response.json();
  return tabs
    .filter((t) => t.type === 'page' && t.webSocketDebuggerUrl)
    .map((t) => ({
      id: t.id,
      title: t.title || '(untitled)',
      url: t.url,
      webSocketDebuggerUrl: t.webSocketDebuggerUrl,
    }));
}

/**
 * Remove the ADB port forward.
 */
export function removeForward(port: number, serial?: string): void {
  const serialFlag = serial ? `-s ${serial}` : '';
  try {
    execSync(`adb ${serialFlag} forward --remove tcp:${port}`, { stdio: 'pipe' });
  } catch {
    // Ignore errors during cleanup
  }
}
