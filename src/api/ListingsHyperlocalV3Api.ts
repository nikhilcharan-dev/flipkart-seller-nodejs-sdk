/**
 * Listings Hyperlocal V3 API
 *
 * Endpoints for creating and updating hyperlocal marketplace listings.
 *
 * Ported from Java SDK's ListingsHyperlocalV3Api.java
 */

import type { FlipkartClient } from '../FlipkartClient.js';

export class ListingsHyperlocalV3Api {
  constructor(private readonly client: FlipkartClient) {}

  /**
   * Create hyperlocal listing request
   *
   * @param body - Hyperlocal listing creation request body
   * @returns Listing change response
   */
  async createListings(body: Record<string, unknown>): Promise<unknown> {
    if (!body) {
      throw new Error("Missing required parameter 'body'");
    }

    return this.client.request({
      method: 'POST',
      path: '/listings/v3/hyperlocal',
      body,
    });
  }

  /**
   * Update hyperlocal listing request
   *
   * @param body - Hyperlocal listing update request body
   * @returns Listing change response
   */
  async updateListings(body: Record<string, unknown>): Promise<unknown> {
    if (!body) {
      throw new Error("Missing required parameter 'body'");
    }

    return this.client.request({
      method: 'POST',
      path: '/listings/v3/hyperlocal/update',
      body,
    });
  }
}
