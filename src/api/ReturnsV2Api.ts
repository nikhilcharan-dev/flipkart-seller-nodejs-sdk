/**
 * Returns V2 API
 *
 * Endpoints for managing returns — approve, cancel, reject,
 * pickup, and complete self-ship returns.
 *
 * Ported from Java SDK's ReturnsV2Api.java
 */

import type { FlipkartClient } from '../FlipkartClient.js';

export class ReturnsV2Api {
  constructor(private readonly client: FlipkartClient) {}

  /**
   * Approve self-ship returns
   *
   * @param body - Returns approve request
   */
  async approveSelfShipReturns(body: unknown): Promise<unknown> {
    return this.client.request({
      method: 'POST',
      path: '/v2/returns/approve',
      body,
    });
  }

  /**
   * Cancel self-ship return
   *
   * @param body - Return cancellation request
   */
  async cancelSelfShipReturn(body: unknown): Promise<unknown> {
    return this.client.request({
      method: 'POST',
      path: '/v2/returns/cancel',
      body,
    });
  }

  /**
   * Fetch returns
   * Fetch returns based on date ranges, return IDs, or tracking IDs.
   *
   * @param options - Filter options
   */
  async getReturns(options: {
    source?: string;
    modifiedAfter?: string;
    modifiedBefore?: string;
    createdAfter?: string;
    createdBefore?: string;
    /** Comma-separated return IDs (max 25) */
    returnIds?: string;
    /** Comma-separated tracking IDs (max 25) */
    trackingIds?: string;
    locationId?: string;
  } = {}): Promise<unknown> {
    return this.client.request({
      method: 'GET',
      path: '/v2/returns',
      queryParams: {
        source: options.source,
        modifiedAfter: options.modifiedAfter,
        modifiedBefore: options.modifiedBefore,
        createdAfter: options.createdAfter,
        createdBefore: options.createdBefore,
        returnIds: options.returnIds,
        trackingIds: options.trackingIds,
        locationId: options.locationId,
      },
    });
  }

  /**
   * Update self-ship returns pickup details
   *
   * @param body - Pickup request
   */
  async pickup(body: unknown): Promise<unknown> {
    return this.client.request({
      method: 'POST',
      path: '/v2/returns/pickup',
      body,
    });
  }

  /**
   * Update self-ship returns pickup attempt
   * For failed pickup attempts.
   *
   * @param body - Pickup attempt request
   */
  async pickupAttempt(body: unknown): Promise<unknown> {
    return this.client.request({
      method: 'POST',
      path: '/v2/returns/pickupAttempt',
      body,
    });
  }

  /**
   * Reject self-ship returns
   *
   * @param body - Returns reject request
   */
  async rejectSelfShipReturns(body: unknown): Promise<unknown> {
    return this.client.request({
      method: 'POST',
      path: '/v2/returns/reject',
      body,
    });
  }

  /**
   * Update self-ship returns as complete
   *
   * @param body - Return complete request
   */
  async returnComplete(body: unknown): Promise<unknown> {
    return this.client.request({
      method: 'POST',
      path: '/v2/returns/complete',
      body,
    });
  }
}
