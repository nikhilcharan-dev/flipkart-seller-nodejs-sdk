/**
 * Orders V2 API
 *
 * Endpoints for order management — cancel, search, labels, dispatch,
 * self-ship delivery, and service management.
 *
 * Ported from Java SDK's OrdersV2Api.java
 */

import type { FlipkartClient } from '../FlipkartClient.js';

export class OrdersV2Api {
  constructor(private readonly client: FlipkartClient) {}

  /**
   * Cancel order items
   * Cancel order items before marking them PACKED.
   *
   * @param body - Cancel request containing order item IDs and reason
   */
  async cancelOrders(body: unknown): Promise<unknown> {
    return this.client.request({
      method: 'POST',
      path: '/v2/orders/cancel',
      body,
    });
  }

  /**
   * Check label generation status
   * Returns the status of label generation triggered via POST /v2/orders/labels.
   *
   * @param requestId - The request ID from the label generation response
   */
  async getBulkActionProgress(requestId: string): Promise<unknown> {
    if (!requestId) {
      throw new Error("Missing required parameter 'requestId'");
    }

    return this.client.request({
      method: 'GET',
      path: `/v2/orders/labelRequest/${encodeURIComponent(requestId)}`,
    });
  }

  /**
   * Get invoice details for order items
   * Returns GST tax details, invoice number and date.
   *
   * @param orderItemIds - Comma-separated order item IDs (optional)
   */
  async getInvoicesInfo(orderItemIds?: string): Promise<unknown> {
    return this.client.request({
      method: 'GET',
      path: '/v2/orders/invoices',
      queryParams: { orderItemIds },
    });
  }

  /**
   * Download labels and invoices in PDF format for order items
   * Label and invoice must have been generated before invoking this method.
   *
   * @param orderItemIds - Comma-separated order item IDs (optional)
   * @returns PDF as Buffer
   */
  async getLabels(orderItemIds?: string): Promise<Buffer> {
    return this.client.request<Buffer>({
      method: 'GET',
      path: '/v2/orders/labels',
      queryParams: { orderItemIds },
      accept: 'application/pdf',
    });
  }

  /**
   * Download manifest PDF
   *
   * @returns PDF as Buffer
   */
  async getManifestPdf(): Promise<Buffer> {
    return this.client.request<Buffer>({
      method: 'GET',
      path: '/v2/orders/manifest',
      accept: 'application/octet-stream',
    });
  }

  /**
   * Get details of a single order item
   *
   * @param orderItemId - A single order item ID
   */
  async getOrderItemById(orderItemId: string): Promise<unknown> {
    if (!orderItemId) {
      throw new Error("Missing required parameter 'orderItemId'");
    }

    return this.client.request({
      method: 'GET',
      path: `/v2/orders/${encodeURIComponent(orderItemId)}`,
    });
  }

  /**
   * Get details of multiple order items (bulk)
   *
   * @param orderItemIds - Comma-separated order item IDs (optional)
   */
  async getOrderItemsByIds(orderItemIds?: string): Promise<unknown> {
    return this.client.request({
      method: 'GET',
      path: '/v2/orders',
      queryParams: { orderItemIds },
    });
  }

  /**
   * Get shipping related details of order items
   * Returns delivery/billing address, tracking ID, etc.
   *
   * @param orderItemIds - Comma-separated order item IDs (optional)
   */
  async getShipments(orderItemIds?: string): Promise<unknown> {
    return this.client.request({
      method: 'GET',
      path: '/v2/orders/shipments',
      queryParams: { orderItemIds },
    });
  }

  /**
   * Search order items using filters
   *
   * @param body - Search filter request
   */
  async searchOrderItems(body: unknown): Promise<unknown> {
    return this.client.request({
      method: 'POST',
      path: '/v2/orders/search',
      body,
    });
  }

  /**
   * Trigger label generation for order items
   * Generates invoice and shipping labels, marks items as PACKED.
   *
   * @param body - Label generation request
   */
  async submitBulkConfirmRequest(body: unknown): Promise<unknown> {
    return this.client.request({
      method: 'POST',
      path: '/v2/orders/labels',
      body,
    });
  }

  /**
   * Mark order items ready for dispatch
   * Must be invoked after downloading invoice and label.
   *
   * @param body - RTD action request
   */
  async submitBulkRtdRequest(body: unknown): Promise<unknown> {
    return this.client.request({
      method: 'POST',
      path: '/v2/orders/dispatch',
      body,
    });
  }

  /**
   * Update delivery attempt for self-ship order items
   * Updates with failure reason and new delivery date.
   *
   * @param body - Delivery attempt request
   */
  async selfShipDeliverAttempt(body: unknown): Promise<unknown> {
    return this.client.request({
      method: 'POST',
      path: '/v2/shipments/deliveryAttempt',
      body,
    });
  }

  /**
   * Update delivery date for self-ship order items
   *
   * @param body - Delivery request
   */
  async selfShipDeliver(body: unknown): Promise<unknown> {
    return this.client.request({
      method: 'POST',
      path: '/v2/shipments/delivery',
      body,
    });
  }

  /**
   * Mark self-ship order items ready for dispatch
   *
   * @param body - Self-ship dispatch request
   */
  async selfShipDispatch(body: unknown): Promise<unknown> {
    return this.client.request({
      method: 'POST',
      path: '/v2/shipments/dispatch',
      body,
    });
  }

  /**
   * Update service attempts
   * Update with failure reason and new delivery date.
   *
   * @param body - Service attempt request
   */
  async serviceAttempt(body: unknown): Promise<unknown> {
    return this.client.request({
      method: 'POST',
      path: '/v2/services/attempt',
      body,
    });
  }

  /**
   * Update services as complete
   *
   * @param body - Service complete request
   */
  async serviceComplete(body: unknown): Promise<unknown> {
    return this.client.request({
      method: 'POST',
      path: '/v2/services/complete',
      body,
    });
  }
}
