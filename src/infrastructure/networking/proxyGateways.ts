/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface ProxyProxyGateway {
  localPort: number;
  externalBindingHost: string;
  securityMode: 'tls-strict' | 'proxy-mTLS' | 'unencrypted';
  isConnected: boolean;
}
