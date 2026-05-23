/**
 * FlipkartClient
 *
 * Central HTTP client for the Flipkart Seller API.
 * Manages authentication, request construction, and response handling.
 * All API modules use this client to make requests.
 *
 * Ported from Java SDK's ApiClient.java with Node.js-idiomatic improvements.
 */

import {
  type Environment,
  ENVIRONMENT_CONFIG,
  DEFAULT_TIMEOUT,
  SDK_USER_AGENT,
} from './constants.js';
import {
  AccessTokenManager,
  type AccessTokenConfig,
} from './auth/AccessTokenManager.js';
import { FlipkartApiError } from './errors/FlipkartApiError.js';
import { ListingsCommonV3Api } from './api/ListingsCommonV3Api.js';
import { ListingsFlipkartV3Api } from './api/ListingsFlipkartV3Api.js';
import { ListingsHyperlocalV3Api } from './api/ListingsHyperlocalV3Api.js';
import { OrdersV2Api } from './api/OrdersV2Api.js';
import { ShipmentV3Api } from './api/ShipmentV3Api.js';
import { ReturnsV2Api } from './api/ReturnsV2Api.js';
import { SelfServeApi } from './api/SelfServeApi.js';
import { ReportsV3Api } from './api/ReportsV3Api.js';
import { ReturnsV3Api } from './api/ReturnsV3Api.js';

export type FlipkartClientConfig = AccessTokenConfig & {
  /** Request timeout in ms (default: 30000) */
  timeout?: number;
  /** Enable debug logging (default: false) */
  debug?: boolean;
};

export interface RequestOptions {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  path: string;
  queryParams?: Record<string, string | number | boolean | undefined>;
  body?: unknown;
  /** Override accept header (default: application/json) */
  accept?: string;
  /** Override content-type (default: application/json) */
  contentType?: string;
}

export class FlipkartClient {
  private readonly baseUrl: string;
  private readonly timeout: number;
  private readonly debug: boolean;
  private readonly tokenManager: AccessTokenManager;

  // Lazy-initialized API modules
  private _listings?: ListingsCommonV3Api;
  private _listingsFlipkart?: ListingsFlipkartV3Api;
  private _listingsHyperlocal?: ListingsHyperlocalV3Api;
  private _orders?: OrdersV2Api;
  private _shipments?: ShipmentV3Api;
  private _returns?: ReturnsV2Api;
  private _selfServe?: SelfServeApi;
  private _reports?: ReportsV3Api;
  private _returnsV3?: ReturnsV3Api;

  constructor(config: FlipkartClientConfig) {
    this.baseUrl = ENVIRONMENT_CONFIG[config.environment].baseUrl;
    this.timeout = config.timeout ?? DEFAULT_TIMEOUT;
    this.debug = config.debug ?? false;
    this.tokenManager = new AccessTokenManager(config);
  }

  // ─── API Module Accessors ───────────────────────────────────────────

  /** Listings Common V3 API — get listings, update inventory/price */
  get listings(): ListingsCommonV3Api {
    return (this._listings ??= new ListingsCommonV3Api(this));
  }

  /** Listings Flipkart V3 API — create/update Flipkart listings */
  get listingsFlipkart(): ListingsFlipkartV3Api {
    return (this._listingsFlipkart ??= new ListingsFlipkartV3Api(this));
  }

  /** Listings Hyperlocal V3 API — create/update hyperlocal listings */
  get listingsHyperlocal(): ListingsHyperlocalV3Api {
    return (this._listingsHyperlocal ??= new ListingsHyperlocalV3Api(this));
  }

  /** Orders V2 API — manage orders, labels, dispatch */
  get orders(): OrdersV2Api {
    return (this._orders ??= new OrdersV2Api(this));
  }

  /** Shipment V3 API — manage shipments, labels, tracking */
  get shipments(): ShipmentV3Api {
    return (this._shipments ??= new ShipmentV3Api(this));
  }

  /** Returns V2 API — manage returns */
  get returns(): ReturnsV2Api {
    return (this._returns ??= new ReturnsV2Api(this));
  }

  /** Self-Serve API — sandbox testing helpers */
  get selfServe(): SelfServeApi {
    return (this._selfServe ??= new SelfServeApi(this));
  }

  /** Reports V3 API — trigger reports, report detail, notify subscription */
  get reports(): ReportsV3Api {
    return (this._reports ??= new ReportsV3Api(this));
  }

  /** Returns V3 API — returns OTC and scan handover tasks */
  get returnsV3(): ReturnsV3Api {
    return (this._returnsV3 ??= new ReturnsV3Api(this));
  }

  // ─── Token Management ──────────────────────────────────────────────

  /** Get the current access token (auto-refreshes if expired) */
  async getAccessToken(): Promise<string> {
    return this.tokenManager.getAccessToken();
  }

  /** Force token refresh */
  async refreshAccessToken(): Promise<string> {
    return this.tokenManager.refreshToken();
  }

  // ─── HTTP Request Engine ───────────────────────────────────────────

  /**
   * Make an authenticated API request.
   * Returns the parsed JSON response body.
   */
  async request<T = unknown>(options: RequestOptions): Promise<T> {
    const url = this.buildUrl(options.path, options.queryParams);
    const accessToken = await this.tokenManager.getAccessToken();

    const headers: Record<string, string> = {
      Authorization: `Bearer ${accessToken}`,
      'User-Agent': SDK_USER_AGENT,
      Accept: options.accept ?? 'application/json',
    };

    // Only set Content-Type for requests with a body
    if (options.body !== undefined) {
      headers['Content-Type'] = options.contentType ?? 'application/json';
    }

    const fetchOptions: RequestInit = {
      method: options.method,
      headers,
      signal: AbortSignal.timeout(this.timeout),
    };

    if (options.body !== undefined) {
      fetchOptions.body = JSON.stringify(options.body);
    }

    if (this.debug) {
      console.log(`[flipkart-sdk] ${options.method} ${url}`);
      if (options.body) {
        console.log('[flipkart-sdk] Body:', JSON.stringify(options.body, null, 2));
      }
    }

    const response = await fetch(url, fetchOptions);

    if (this.debug) {
      console.log(`[flipkart-sdk] Response: ${response.status} ${response.statusText}`);
    }

    // Handle No Content
    if (response.status === 204) {
      return undefined as T;
    }

    // Handle error responses
    if (!response.ok) {
      const responseBody = await response.text();
      const responseHeaders = this.extractHeaders(response);

      if (this.debug) {
        console.error('[flipkart-sdk] Error body:', responseBody);
      }

      throw new FlipkartApiError(
        response.status,
        responseBody || response.statusText,
        responseBody,
        responseHeaders
      );
    }

    // Handle binary responses (PDF, octet-stream)
    const contentType = response.headers.get('content-type') || '';
    if (
      contentType.includes('application/pdf') ||
      contentType.includes('application/octet-stream')
    ) {
      const buffer = Buffer.from(await response.arrayBuffer());
      return buffer as T;
    }

    // Parse JSON response
    const text = await response.text();
    if (!text) return undefined as T;

    try {
      return JSON.parse(text) as T;
    } catch {
      // If response isn't JSON, return the raw text
      return text as T;
    }
  }

  // ─── URL Builder ───────────────────────────────────────────────────

  private buildUrl(
    path: string,
    queryParams?: Record<string, string | number | boolean | undefined>
  ): string {
    const url = new URL(path, this.baseUrl);

    // If path doesn't start with the baseUrl, prepend it
    const fullUrl = path.startsWith('http') ? path : `${this.baseUrl}${path}`;

    if (!queryParams) return fullUrl;

    const urlObj = new URL(fullUrl);
    for (const [key, value] of Object.entries(queryParams)) {
      if (value !== undefined && value !== null) {
        urlObj.searchParams.set(key, String(value));
      }
    }
    return urlObj.toString();
  }

  private extractHeaders(response: Response): Record<string, string> {
    const headers: Record<string, string> = {};
    response.headers.forEach((value, key) => {
      headers[key] = value;
    });
    return headers;
  }
}
