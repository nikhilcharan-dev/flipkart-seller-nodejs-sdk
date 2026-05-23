/**
 * Returns V3 API
 *
 * Endpoints for modern returns processing — Initial Page Load, Start OTC,
 * Shipment Scanning, and End OTC for handover tasks.
 *
 * Based on the Flipkart API Platform documentation.
 */

import type { FlipkartClient } from '../FlipkartClient.js';

export class ReturnsV3Api {
  constructor(private readonly client: FlipkartClient) {}

  /**
   * Returns OTC - Initial Page Load
   * Called to load the initial OTC return tasks view.
   *
   * @param body - Initial page request payload
   */
  async initialPageLoad(body: unknown): Promise<unknown> {
    return this.client.request({
      method: 'POST',
      path: '/v3/returns/tasks/otc/init',
      body,
    });
  }

  /**
   * Returns OTC - Start OTC Details
   * Called to validate and start the OTC handover process.
   *
   * @param body - Start OTC request payload
   */
  async startOtcDetails(body: unknown): Promise<unknown> {
    return this.client.request({
      method: 'POST',
      path: '/v3/returns/tasks/otc/start',
      body,
    });
  }

  /**
   * Returns OTC - Shipment Scanning (First Request)
   * Trigger scanning for returns handover task.
   *
   * @param body - Scanning request payload
   */
  async shipmentScanning(body: unknown): Promise<unknown> {
    return this.client.request({
      method: 'POST',
      path: '/v3/returns/tasks/shipments',
      body,
    });
  }

  /**
   * Returns OTC - Shipment Scanning (Subsequent Requests)
   * Fetch next shipments to be scanned using the encoded URL returned from previous scanning request.
   *
   * @param encodedUrl - Base64 encoded URL containing query parameters from previous response's nextUrl
   */
  async shipmentScanningSubsequent(encodedUrl: string): Promise<unknown> {
    if (!encodedUrl) {
      throw new Error("Missing required parameter 'encodedUrl'");
    }

    return this.client.request({
      method: 'GET',
      path: `/v3/returns/tasks/shipments/${encodedUrl}`,
    });
  }

  /**
   * Returns OTC - End OTC Details
   * Completes and validates return task scanning.
   *
   * @param body - End OTC request payload
   */
  async endOtcDetails(body: unknown): Promise<unknown> {
    return this.client.request({
      method: 'POST',
      path: '/v3/returns/tasks/otc/end',
      body,
    });
  }
}
