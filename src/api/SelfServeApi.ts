/**
 * Self-Serve API
 *
 * Sandbox-only endpoints for testing the order lifecycle.
 * These APIs are only available in the SANDBOX environment.
 *
 * Ported from Java SDK's SelfServeApi.java
 */

import type { FlipkartClient } from '../FlipkartClient.js';

export class SelfServeApi {
  constructor(private readonly client: FlipkartClient) {}

  /**
   * Change `dispatch_by_date` and `dispatch_after_date`
   * Dates should be in IST format: 'YYYY-MM-DDTHH:MM:SS+05:30'
   *
   * @param body - Request with order item ID and new dispatch dates
   */
  async changeDispatchSlots(body: unknown): Promise<unknown> {
    if (!body) throw new Error("Missing required parameter 'body'");

    return this.client.request({
      method: 'POST',
      path: '/orders/sandbox/update_dispatch_slot',
      body,
    });
  }

  /**
   * Create courier or customer return
   * Creates return for order in post-dispatch state.
   *
   * @param body - Return creation request (type: 'courier' or 'customer')
   */
  async createReturn(body: unknown): Promise<unknown> {
    if (!body) throw new Error("Missing required parameter 'body'");

    return this.client.request({
      method: 'POST',
      path: '/returns/sandbox/create_returns',
      body,
    });
  }

  /**
   * Create forward or reverse services for drop ship orders
   * Order items should be of type self-ship. serviceType: 'FORWARD' | 'REVERSE'
   *
   * @param body - Service creation request
   */
  async createService(body: unknown): Promise<unknown> {
    if (!body) throw new Error("Missing required parameter 'body'");

    return this.client.request({
      method: 'POST',
      path: '/v2/shipments/sandbox/create_service/',
      body,
    });
  }

  /**
   * Create test orders in sandbox
   *
   * @param body - Test orders request
   */
  async createTestOrders(body: unknown): Promise<unknown> {
    if (!body) throw new Error("Missing required parameter 'body'");

    return this.client.request({
      method: 'POST',
      path: '/orders/sandbox/test_orders',
      body,
    });
  }

  /**
   * Mark order un-hold (release from hold)
   *
   * @param body - Order un-hold request
   */
  async makeOrderUnHold(body: unknown): Promise<unknown> {
    if (!body) throw new Error("Missing required parameter 'body'");

    return this.client.request({
      method: 'PUT',
      path: '/orders/sandbox/un_hold',
      body,
    });
  }

  /**
   * Mark order item as delivered
   * Sends delivery notification.
   *
   * @param body - Mark delivered request
   */
  async markOrderItemDelivered(body: unknown): Promise<unknown> {
    if (!body) throw new Error("Missing required parameter 'body'");

    return this.client.request({
      method: 'POST',
      path: '/orders/sandbox/delivered',
      body,
    });
  }

  /**
   * Mark order item as pick up complete
   * Sends pickup complete notification.
   *
   * @param body - Mark pickup complete request
   */
  async markOrderItemPickupComplete(body: unknown): Promise<unknown> {
    if (!body) throw new Error("Missing required parameter 'body'");

    return this.client.request({
      method: 'POST',
      path: '/orders/sandbox/pick_up_complete',
      body,
    });
  }

  /**
   * Mark order item as shipped
   * Sends shipped notification.
   *
   * @param body - Mark shipped request
   */
  async markOrderItemShipped(body: unknown): Promise<unknown> {
    if (!body) throw new Error("Missing required parameter 'body'");

    return this.client.request({
      method: 'POST',
      path: '/orders/sandbox/shipped',
      body,
    });
  }

  /**
   * Process return events
   * Marks return completed or cancelled, sends notification.
   *
   * @param body - Return events request
   */
  async processReturnEvents(body: unknown): Promise<unknown> {
    if (!body) throw new Error("Missing required parameter 'body'");

    return this.client.request({
      method: 'POST',
      path: '/returns/sandbox/return_events',
      body,
    });
  }

  /**
   * Put order on hold
   * Sends hold notification.
   *
   * @param body - Put on hold request
   */
  async putOrderOnHold(body: unknown): Promise<unknown> {
    if (!body) throw new Error("Missing required parameter 'body'");

    return this.client.request({
      method: 'PUT',
      path: '/orders/sandbox/on_hold',
      body,
    });
  }
}
