/**
 * Listings Common V3 API
 *
 * Endpoints for managing product listings — get listings by SKU,
 * update inventory, and update prices.
 *
 * Ported from Java SDK's ListingsCommonV3Api.java
 */

import type { FlipkartClient } from '../FlipkartClient.js';

export class ListingsCommonV3Api {
  constructor(private readonly client: FlipkartClient) {}

  /**
   * Get listings for SKUs
   *
   * @param skuIds - Comma-separated SKU IDs
   * @returns Marketplace listing details
   *
   * @example
   * ```ts
   * const listings = await client.listings.getListings('SKU001,SKU002');
   * ```
   */
  async getListings(skuIds: string): Promise<unknown> {
    if (!skuIds) {
      throw new Error("Missing required parameter 'skuIds'");
    }

    const encodedIds = skuIds.split(',').map(encodeURIComponent).join(',');
    return this.client.request({
      method: 'GET',
      path: `/listings/v3/${encodedIds}`,
    });
  }

  /**
   * Update listing inventory
   *
   * @param body - Map of SKU ID to inventory update request
   * @returns Map of SKU ID to listing change response
   *
   * @example
   * ```ts
   * const result = await client.listings.updateInventory({
   *   'SKU001': {
   *     product_id: 'PROD123',
   *     locations: [{ id: 'LOC1', inventory: 100 }]
   *   }
   * });
   * ```
   */
  async updateInventory(body: Record<string, unknown>): Promise<unknown> {
    if (!body) {
      throw new Error("Missing required parameter 'body'");
    }

    return this.client.request({
      method: 'POST',
      path: '/listings/v3/update/inventory',
      body,
    });
  }

  /**
   * Update listing price
   *
   * @param body - Map of SKU ID to price update request
   * @returns Map of SKU ID to listing change response
   *
   * @example
   * ```ts
   * const result = await client.listings.updatePrice({
   *   'SKU001': { mrp: 999, selling_price: 799, currency: 'INR' }
   * });
   * ```
   */
  async updatePrice(body: Record<string, unknown>): Promise<unknown> {
    if (!body) {
      throw new Error("Missing required parameter 'body'");
    }

    return this.client.request({
      method: 'POST',
      path: '/listings/v3/update/price',
      body,
    });
  }

  /**
   * Get listing details for SKUs
   * Returns detailed listing information for the specified SKU IDs.
   * Maximum 10 SKU IDs are supported per request.
   *
   * @param skuIds - Array of SKU IDs
   * @returns Detailed listing mapping (available, unavailable, invalid)
   */
  async getListingDetails(skuIds: string[]): Promise<unknown> {
    if (!skuIds || !Array.isArray(skuIds) || skuIds.length === 0) {
      throw new Error("Missing required parameter 'skuIds' or empty array");
    }
    if (skuIds.length > 10) {
      throw new Error("Maximum 10 SKU IDs allowed per request");
    }

    return this.client.request({
      method: 'POST',
      path: '/listings/v3/details',
      body: { sku_ids: skuIds },
    });
  }

  /**
   * Listing Search
   * Paginated search of seller listings (returns batch of 500).
   *
   * @param body - Search payload containing filters and page_id
   */
  async listingSearch(body?: {
    filters?: { lisitng_status?: 'ACTIVE' | 'INACTIVE' };
    page_id?: string;
  }): Promise<unknown> {
    return this.client.request({
      method: 'POST',
      path: '/listings/v3/search',
      body: body || {},
    });
  }

  /**
   * Search Listings and Product Details
   * Paginated search returning up to 20 listings in batches.
   *
   * @param body - Product search query containing batchNo, internalState, and optional searchText
   */
  async searchProducts(body: {
    batchNo: number;
    internalState: 'ACTIVE' | 'INACTIVE' | 'READY_FOR_ACTIVATION' | 'ARCHIVED' | 'INACTIVATED_BY_FLIPKART';
    searchText?: string;
  }): Promise<unknown> {
    if (!body) {
      throw new Error("Missing required parameter 'body'");
    }
    if (body.batchNo === undefined || body.batchNo === null) {
      throw new Error("Missing required parameter 'batchNo' in request body");
    }
    if (!body.internalState) {
      throw new Error("Missing required parameter 'internalState' in request body");
    }

    return this.client.request({
      method: 'POST',
      path: '/listings/v3/product/search',
      body,
    });
  }
}

