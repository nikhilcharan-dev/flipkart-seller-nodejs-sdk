/**
 * Shipment V3 API
 *
 * Endpoints for shipment management — cancel, labels, invoices,
 * manifest, pack, dispatch, search, self-ship operations, and tracking.
 *
 * Ported from Java SDK's ShipmentV3Api.java
 */

import type { FlipkartClient } from '../FlipkartClient.js';

export class ShipmentV3Api {
  constructor(private readonly client: FlipkartClient) {}

  /**
   * Cancel order items in a shipment
   * Cancel items before marking them PACKED.
   *
   * @param body - Cancel shipment request
   */
  async cancelByEnforcedGroupIds(body: unknown): Promise<unknown> {
    return this.client.request({
      method: 'POST',
      path: '/v3/shipments/cancel',
      body,
    });
  }

  /**
   * Download invoice PDF for shipments
   * Label and invoice must have been generated first.
   *
   * @param shipmentIds - Comma-separated shipment IDs
   * @returns PDF as Buffer
   */
  async getInvoicesPdf(shipmentIds: string): Promise<Buffer> {
    if (!shipmentIds) {
      throw new Error("Missing required parameter 'shipmentIds'");
    }

    const encodedIds = shipmentIds.split(',').map(encodeURIComponent).join(',');
    return this.client.request<Buffer>({
      method: 'GET',
      path: `/v3/shipments/${encodedIds}/invoices`,
      accept: 'application/pdf',
    });
  }

  /**
   * Download labels and invoices in PDF format for shipments
   *
   * @param shipmentIds - Comma-separated shipment IDs
   * @returns PDF as Buffer
   */
  async getLabels(shipmentIds: string): Promise<Buffer> {
    if (!shipmentIds) {
      throw new Error("Missing required parameter 'shipmentIds'");
    }

    const encodedIds = shipmentIds.split(',').map(encodeURIComponent).join(',');
    return this.client.request<Buffer>({
      method: 'GET',
      path: `/v3/shipments/${encodedIds}/labels`,
      accept: 'application/pdf',
    });
  }

  /**
   * Download labels as byte-stream for shipments
   *
   * @param shipmentIds - Comma-separated shipment IDs
   * @param reprint - True to reprint label (default: false)
   * @returns Label data as Buffer
   */
  async getLabelsOnly(shipmentIds: string, reprint = false): Promise<Buffer> {
    if (!shipmentIds) {
      throw new Error("Missing required parameter 'shipmentIds'");
    }

    const encodedIds = shipmentIds.split(',').map(encodeURIComponent).join(',');
    return this.client.request<Buffer>({
      method: 'POST',
      path: `/v3/shipments/${encodedIds}/labelOnly`,
      queryParams: { reprint },
      accept: 'application/octet-stream',
    });
  }

  /**
   * Download labels in PDF format for shipments
   *
   * @param shipmentIds - Comma-separated shipment IDs
   * @param reprint - True to reprint label (default: false)
   * @returns PDF as Buffer
   */
  async getLabelsOnlyPDF(shipmentIds: string, reprint = false): Promise<Buffer> {
    if (!shipmentIds) {
      throw new Error("Missing required parameter 'shipmentIds'");
    }

    const encodedIds = shipmentIds.split(',').map(encodeURIComponent).join(',');
    return this.client.request<Buffer>({
      method: 'POST',
      path: `/v3/shipments/${encodedIds}/labelOnly/pdf`,
      queryParams: { reprint },
      accept: 'application/pdf',
    });
  }

  /**
   * Download manifest PDF
   *
   * @param body - Manifest request (optional)
   * @returns PDF as Buffer
   */
  async getManifest(body?: unknown): Promise<Buffer> {
    return this.client.request<Buffer>({
      method: 'POST',
      path: '/v3/shipments/manifest',
      body,
      accept: 'application/pdf',
    });
  }

  /**
   * Get shipping related details for shipments
   * Returns delivery/billing address, tracking ID, buyer address, etc.
   *
   * @param shipmentIds - Comma-separated shipment IDs
   */
  async getShipmentDetails(shipmentIds: string): Promise<unknown> {
    if (!shipmentIds) {
      throw new Error("Missing required parameter 'shipmentIds'");
    }

    const encodedIds = shipmentIds.split(',').map(encodeURIComponent).join(',');
    return this.client.request({
      method: 'GET',
      path: `/v3/shipments/${encodedIds}`,
    });
  }

  /**
   * Get order details for given shipment, order, or order item IDs
   * Accepts only one type of query param per invocation.
   *
   * @param options - At least one of shipmentIds, orderItemIds, or orderIds
   */
  async getShipmentDetailsByInternalId(options: {
    shipmentIds?: string;
    orderItemIds?: string;
    orderIds?: string;
  } = {}): Promise<unknown> {
    return this.client.request({
      method: 'GET',
      path: '/v3/shipments',
      queryParams: {
        shipmentIds: options.shipmentIds,
        orderItemIds: options.orderItemIds,
        orderIds: options.orderIds,
      },
    });
  }

  /**
   * Get shipment handover counts per vendor
   * Returns count of shipments to be handed over to logistics partner.
   *
   * @param locationId - Location ID (optional)
   */
  async getVendorGroupDetails(locationId?: string): Promise<unknown> {
    return this.client.request({
      method: 'GET',
      path: '/v3/shipments/handover/counts',
      queryParams: { locationId },
    });
  }

  /**
   * Mark shipments ready for dispatch
   * Use after labels and invoices are generated and downloaded.
   *
   * @param body - Dispatch shipment request
   */
  async markRTD(body: unknown): Promise<unknown> {
    return this.client.request({
      method: 'POST',
      path: '/v3/shipments/dispatch',
      body,
    });
  }

  /**
   * Trigger label generation for shipments
   * Generates invoice and shipping labels, marks shipments as PACKED.
   *
   * @param body - Pack request
   */
  async pack(body: unknown): Promise<unknown> {
    return this.client.request({
      method: 'POST',
      path: '/v3/shipments/labels',
      body,
    });
  }

  /**
   * Search shipments using filters (GET — for pagination)
   * Use the nextPageUrl returned from POST /v3/shipments/filter.
   *
   * @param nextToken - Pagination token
   */
  async searchShipmentsGet(nextToken?: string): Promise<unknown> {
    return this.client.request({
      method: 'GET',
      path: '/v3/shipments/filter',
      queryParams: { next_token: nextToken },
    });
  }

  /**
   * Search shipments using filters (POST — initial search)
   *
   * @param body - Search filter request
   */
  async searchShipmentsPost(body: unknown): Promise<unknown> {
    return this.client.request({
      method: 'POST',
      path: '/v3/shipments/filter',
      body,
    });
  }

  /**
   * Update delivery attempt for self-ship shipments
   * Updates with failure reason and new delivery date.
   *
   * @param body - Delivery attempt request
   */
  async selfShipDeliverAttempt(body: unknown): Promise<unknown> {
    return this.client.request({
      method: 'POST',
      path: '/v3/shipments/selfShip/deliveryAttempt',
      body,
    });
  }

  /**
   * Update delivery date for self-ship shipments
   *
   * @param body - Delivery request
   */
  async selfShipDelivery(body: unknown): Promise<unknown> {
    return this.client.request({
      method: 'POST',
      path: '/v3/shipments/selfShip/delivery',
      body,
    });
  }

  /**
   * Mark self-ship shipments as dispatched (SHIPPED)
   *
   * @param body - Self-ship dispatch request
   */
  async selfShipDispatch(body: unknown): Promise<unknown> {
    return this.client.request({
      method: 'POST',
      path: '/v3/shipments/selfShip/dispatch',
      body,
    });
  }

  /**
   * Update tracking ID of a shipment
   *
   * @param shipmentId - The shipment ID to update
   * @param body - Update shipment request with new tracking info
   */
  async updateTrackingInfo(shipmentId: string, body: unknown): Promise<void> {
    if (!shipmentId) {
      throw new Error("Missing required parameter 'shipmentId'");
    }

    await this.client.request({
      method: 'POST',
      path: `/v3/shipments/${encodeURIComponent(shipmentId)}/update`,
      body,
    });
  }

  /**
   * Get Returns OTC
   * Returns the OTCs for Return type.
   *
   * @param locationId - Comma-separated locationId(s)
   * @param requestType - Request type (possible values: 'RETURN')
   */
  async getReturnsOtc(locationId: string, requestType?: 'RETURN'): Promise<unknown> {
    if (!locationId) {
      throw new Error("Missing required parameter 'locationId'");
    }

    const encodedIds = locationId.split(',').map(encodeURIComponent).join(',');
    return this.client.request({
      method: 'GET',
      path: `/v3/shipments/otc/${encodedIds}`,
      queryParams: requestType ? { requestType } : undefined,
    });
  }

  /**
   * Get forms for shipments
   * Returns the forms associated with the shipments.
   * Maximum 100 shipment IDs allowed per request.
   *
   * @param shipmentIds - Comma separated shipment IDs
   */
  async getForms(shipmentIds: string): Promise<unknown> {
    if (!shipmentIds) {
      throw new Error("Missing required parameter 'shipmentIds'");
    }

    const encodedIds = shipmentIds.split(',').map(encodeURIComponent).join(',');
    return this.client.request({
      method: 'POST',
      path: `/v3/shipments/${encodedIds}/forms`,
    });
  }

  /**
   * Update logistics form acknowledgement number
   * Updates ACK number for form failed shipments.
   * Maximum 25 shipments allowed per request.
   *
   * @param body - Update ACK number request body
   */
  async updateAckNumber(body: unknown): Promise<unknown> {
    if (!body) {
      throw new Error("Missing required parameter 'body'");
    }

    return this.client.request({
      method: 'POST',
      path: '/v3/shipments/forms/updateAck',
      body,
    });
  }
}

