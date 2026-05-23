/**
 * AccessTokenManager
 *
 * Handles OAuth2 token generation for the Flipkart Seller API.
 * Supports both Self-Access (client_credentials) and Third-Party (authorization_code) flows.
 * Automatically caches tokens and refreshes them when expired.
 *
 * Ported from Java SDK's AccessTokenGenerator.java with significant improvements:
 *  - Automatic token caching with expiry tracking
 *  - Auto-refresh on expiry
 *  - Uses native fetch instead of HttpsURLConnection
 *  - Proper JSON parsing instead of regex extraction
 */

import { type Environment, ENVIRONMENT_CONFIG, SELLER_API_SCOPE } from '../constants.js';
import { FlipkartApiError } from '../errors/FlipkartApiError.js';

export interface SelfAccessConfig {
  clientId: string;
  clientSecret: string;
  environment: Environment;
}

export interface ThirdPartyAccessConfig extends SelfAccessConfig {
  redirectUrl: string;
  state: string;
  authorizationCode: string;
}

export type AccessTokenConfig = SelfAccessConfig | ThirdPartyAccessConfig;

interface CachedToken {
  accessToken: string;
  expiresAt: number; // Unix timestamp in ms
}

function isThirdPartyConfig(config: AccessTokenConfig): config is ThirdPartyAccessConfig {
  return 'authorizationCode' in config && !!config.authorizationCode;
}

export class AccessTokenManager {
  private config: AccessTokenConfig;
  private cachedToken: CachedToken | null = null;
  private pendingRefresh: Promise<string> | null = null;

  /**
   * Buffer time before actual expiry (5 minutes) to account for clock skew
   * and network latency.
   */
  private static readonly EXPIRY_BUFFER_MS = 5 * 60 * 1000;

  constructor(config: AccessTokenConfig) {
    if (!config.clientId || !config.clientSecret) {
      throw new Error('clientId and clientSecret are required');
    }
    if (!config.environment || !ENVIRONMENT_CONFIG[config.environment]) {
      throw new Error('environment must be either "SANDBOX" or "PROD"');
    }
    this.config = config;
  }

  /**
   * Get a valid access token. Returns cached token if still valid,
   * otherwise fetches a new one.
   */
  async getAccessToken(): Promise<string> {
    if (this.cachedToken && Date.now() < this.cachedToken.expiresAt) {
      return this.cachedToken.accessToken;
    }
    if (this.pendingRefresh) {
      return this.pendingRefresh;
    }
    this.pendingRefresh = this.refreshToken().finally(() => {
      this.pendingRefresh = null;
    });
    return this.pendingRefresh;
  }

  /**
   * Force a token refresh regardless of cache state.
   */
  async refreshToken(): Promise<string> {
    const tokenUrl = this.buildTokenUrl();
    const basicAuth = Buffer.from(
      `${this.config.clientId}:${this.config.clientSecret}`
    ).toString('base64');

    const response = await fetch(tokenUrl, {
      method: 'GET',
      headers: {
        Authorization: `Basic ${basicAuth}`,
        Accept: 'application/json',
      },
    });

    if (!response.ok) {
      const body = await response.text();
      throw new FlipkartApiError(
        response.status,
        `Failed to fetch access token: ${body}`,
        body
      );
    }

    const data = (await response.json()) as {
      access_token: string;
      token_type: string;
      expires_in: number;
      scope: string;
    };

    if (!data.access_token) {
      throw new FlipkartApiError(
        500,
        'No access_token in token response',
        JSON.stringify(data)
      );
    }

    // Cache the token with expiry (subtract buffer for safety)
    this.cachedToken = {
      accessToken: data.access_token,
      expiresAt:
        Date.now() +
        (data.expires_in ? data.expires_in * 1000 : 60 * 24 * 60 * 60 * 1000) -
        AccessTokenManager.EXPIRY_BUFFER_MS,
    };

    return this.cachedToken.accessToken;
  }

  /**
   * Clear the cached token, forcing a fresh fetch on next call.
   */
  clearCache(): void {
    this.cachedToken = null;
  }

  /**
   * Build the token URL based on the configuration.
   * Self-access uses client_credentials grant type.
   * Third-party uses authorization_code grant type.
   */
  private buildTokenUrl(): string {
    const { tokenUrl } = ENVIRONMENT_CONFIG[this.config.environment];

    if (isThirdPartyConfig(this.config)) {
      const params = new URLSearchParams({
        redirect_uri: this.config.redirectUrl,
        grant_type: 'authorization_code',
        state: this.config.state,
        code: this.config.authorizationCode,
      });
      return `${tokenUrl}?${params.toString()}`;
    }

    // Self-access: client_credentials flow
    const params = new URLSearchParams({
      grant_type: 'client_credentials',
      scope: SELLER_API_SCOPE,
    });
    return `${tokenUrl}?${params.toString()}`;
  }
}
