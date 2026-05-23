/**
 * Reports V3 API
 *
 * Endpoints for reports management — trigger reports, fetch report details,
 * and manage notification subscriptions.
 *
 * Based on the Flipkart API Platform documentation.
 */

import type { FlipkartClient } from '../FlipkartClient.js';

export class ReportsV3Api {
  constructor(private readonly client: FlipkartClient) {}

  /**
   * Report Trigger API
   * Generates a specific type of report given in request.
   *
   * @param reportTypeIdentifier - A unique identifier of report type (e.g. 'SETTLEMENT', 'COMMISSION', etc.)
   * @param body - Report request parameters (e.g. from_date, warehouse_id, month, year)
   */
  async triggerReport(reportTypeIdentifier: string, body: unknown): Promise<unknown> {
    if (!reportTypeIdentifier) {
      throw new Error("Missing required parameter 'reportTypeIdentifier'");
    }

    return this.client.request({
      method: 'POST',
      path: `/v3/reports/${encodeURIComponent(reportTypeIdentifier)}`,
      body,
    });
  }

  /**
   * Reports Detail
   * Returns report details like status and download location.
   *
   * @param reportId - Unique identifier of the triggered report
   */
  async getReportDetail(reportId: string): Promise<unknown> {
    if (!reportId) {
      throw new Error("Missing required parameter 'reportId'");
    }

    return this.client.request({
      method: 'GET',
      path: `/v3/reports/${encodeURIComponent(reportId)}/detail`,
    });
  }

  /**
   * Update Notification Subscription
   * Enables or disables order and returns notifications for a specific seller and location.
   *
   * @param body - Subscription settings (seller_id, location_id, disable_order, disable_returns)
   */
  async updateNotificationSubscription(body: unknown): Promise<unknown> {
    if (!body) {
      throw new Error("Missing required parameter 'body'");
    }

    return this.client.request({
      method: 'POST',
      path: '/v3/notification/subscription',
      body,
    });
  }
}
