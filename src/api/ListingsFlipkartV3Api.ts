/**
 * Listings Flipkart V3 API
 *
 * Endpoints for creating and updating Flipkart marketplace listings.
 *
 * Ported from Java SDK's ListingsFlipkartV3Api.java
 */

import type { FlipkartClient } from '../FlipkartClient.js';

export class ListingsFlipkartV3Api {
  constructor(private readonly client: FlipkartClient) {}

  /**
   * Create listing request
   *
   * @param body - Listing creation request body
   * @returns Listing change response
   */
  async createListings(body: Record<string, unknown>): Promise<unknown> {
    if (!body) {
      throw new Error("Missing required parameter 'body'");
    }

    return this.client.request({
      method: 'POST',
      path: '/listings/v3',
      body,
    });
  }

  /**
   * Update listing request
   *
   * @param body - Listing update request body
   * @returns Listing change response
   */
  async updateListings(body: Record<string, unknown>): Promise<unknown> {
    if (!body) {
      throw new Error("Missing required parameter 'body'");
    }

    return this.client.request({
      method: 'POST',
      path: '/listings/v3/update',
      body,
    });
  }
}
