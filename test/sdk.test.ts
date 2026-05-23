import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  FlipkartClient,
  verifyWebhookSignature,
  FlipkartApiError,
} from '../src/index.js';

describe('Flipkart Seller SDK', () => {
  describe('FlipkartClient Initialization', () => {
    it('should initialize correctly with SANDBOX environment', () => {
      const client = new FlipkartClient({
        clientId: 'mock_client_id',
        clientSecret: 'mock_client_secret',
        environment: 'SANDBOX',
      });
      expect(client).toBeDefined();
      expect(client.listings).toBeDefined();
      expect(client.orders).toBeDefined();
      expect(client.shipments).toBeDefined();
      expect(client.returns).toBeDefined();
      expect(client.selfServe).toBeDefined();
    });

    it('should initialize correctly with PROD environment', () => {
      const client = new FlipkartClient({
        clientId: 'mock_client_id',
        clientSecret: 'mock_client_secret',
        environment: 'PROD',
      });
      expect(client).toBeDefined();
    });

    it('should throw error when missing client credentials', () => {
      expect(() => {
        new FlipkartClient({
          clientId: '',
          clientSecret: 'mock_secret',
          environment: 'SANDBOX',
        });
      }).toThrow('clientId and clientSecret are required');
    });
  });

  describe('Webhook Signature Verification', () => {
    const mockAppId = 'my_app_id';
    const mockAppSecret = 'my_super_secret_webhook_key';
    const xDate = '2026-05-23T21:40:00.000Z';
    const notificationUrl = 'https://example.com/webhook';
    const httpMethod = 'POST';

    it('should verify a valid signature correctly', async () => {
      const crypto = require('node:crypto');
      const epoch = Math.floor(new Date(xDate).getTime() / 1000);
      const signatureInput = `${epoch}${notificationUrl}${httpMethod}${mockAppSecret}`;
      const expectedSignature = crypto
        .createHash('sha1')
        .update(signatureInput)
        .digest('hex');

      const expectedAuth = Buffer.from(
        `${mockAppId}:${expectedSignature}`
      ).toString('base64');

      const xAuthorization = `FKLOGIN ${expectedAuth}`;

      const isValid = await verifyWebhookSignature({
        xDate,
        xAuthorization,
        notificationUrl,
        httpMethod,
        appId: mockAppId,
        appSecret: mockAppSecret,
      });

      expect(isValid).toBe(true);
    });

    it('should return false for an invalid signature', async () => {
      const isValid = await verifyWebhookSignature({
        xDate,
        xAuthorization: 'FKLOGIN invalid_base64',
        notificationUrl,
        httpMethod,
        appId: mockAppId,
        appSecret: mockAppSecret,
      });

      expect(isValid).toBe(false);
    });
  });

  describe('FlipkartApiError Class', () => {
    it('should hold API error details', () => {
      const responseHeaders = { 'x-request-id': 'req_123' };
      const err = new FlipkartApiError(
        400,
        'Bad Request',
        '{"error":"invalid_sku"}',
        responseHeaders
      );

      expect(err.statusCode).toBe(400);
      expect(err.message).toContain('Bad Request');
      expect(err.responseBody).toBe('{"error":"invalid_sku"}');
      expect(err.responseHeaders).toEqual(responseHeaders);
      expect(err.getResponseJson()).toEqual({ error: 'invalid_sku' });
    });

    it('should return null for non-JSON or empty error bodies', () => {
      const errEmpty = new FlipkartApiError(500, 'Internal Server Error');
      expect(errEmpty.getResponseJson()).toBeNull();

      const errHtml = new FlipkartApiError(502, 'Bad Gateway', '<html>Bad Gateway</html>');
      expect(errHtml.getResponseJson()).toBeNull();
    });
  });

  describe('Marketplace API V3 (Modern Docs Aligned)', () => {
    let client: FlipkartClient;

    beforeEach(() => {
      client = new FlipkartClient({
        clientId: 'mock_client_id',
        clientSecret: 'mock_client_secret',
        environment: 'SANDBOX',
      });
    });

    it('should correctly expose new API sub-modules', () => {
      expect(client.reports).toBeDefined();
      expect(client.returnsV3).toBeDefined();
    });

    it('should trigger reports V3 correctly', async () => {
      const spy = vi.spyOn(client, 'request').mockResolvedValue({ report_id: 'rep_001' });
      const res = await client.reports.triggerReport('SETTLEMENT', { from_date: '2026-05-23' });

      expect(spy).toHaveBeenCalledWith({
        method: 'POST',
        path: '/v3/reports/SETTLEMENT',
        body: { from_date: '2026-05-23' },
      });
      expect(res).toEqual({ report_id: 'rep_001' });
    });

    it('should get report detail V3 correctly', async () => {
      const spy = vi.spyOn(client, 'request').mockResolvedValue({ status: 'COMPLETED' });
      const res = await client.reports.getReportDetail('rep_001');

      expect(spy).toHaveBeenCalledWith({
        method: 'GET',
        path: '/v3/reports/rep_001/detail',
      });
      expect(res).toEqual({ status: 'COMPLETED' });
    });

    it('should update notification subscription correctly', async () => {
      const spy = vi.spyOn(client, 'request').mockResolvedValue({ message: 'Success' });
      const res = await client.reports.updateNotificationSubscription({
        seller_id: 'sel_1',
        location_id: 'loc_1',
      });

      expect(spy).toHaveBeenCalledWith({
        method: 'POST',
        path: '/v3/notification/subscription',
        body: { seller_id: 'sel_1', location_id: 'loc_1' },
      });
      expect(res).toEqual({ message: 'Success' });
    });

    it('should execute returns V3 task endpoints correctly', async () => {
      const spy = vi.spyOn(client, 'request').mockResolvedValue({ status: 'OK' });

      await client.returnsV3.initialPageLoad({ task: 'init' });
      expect(spy).toHaveBeenLastCalledWith({
        method: 'POST',
        path: '/v3/returns/tasks/otc/init',
        body: { task: 'init' },
      });

      await client.returnsV3.startOtcDetails({ otc: '123' });
      expect(spy).toHaveBeenLastCalledWith({
        method: 'POST',
        path: '/v3/returns/tasks/otc/start',
        body: { otc: '123' },
      });

      await client.returnsV3.shipmentScanning({ scan: 'item' });
      expect(spy).toHaveBeenLastCalledWith({
        method: 'POST',
        path: '/v3/returns/tasks/shipments',
        body: { scan: 'item' },
      });

      await client.returnsV3.shipmentScanningSubsequent('encoded_token');
      expect(spy).toHaveBeenLastCalledWith({
        method: 'GET',
        path: '/v3/returns/tasks/shipments/encoded_token',
      });

      await client.returnsV3.endOtcDetails({ end: true });
      expect(spy).toHaveBeenLastCalledWith({
        method: 'POST',
        path: '/v3/returns/tasks/otc/end',
        body: { end: true },
      });
    });

    it('should execute getReturnsOtc correctly on ShipmentV3Api', async () => {
      const spy = vi.spyOn(client, 'request').mockResolvedValue({ otcs: [] });
      const res = await client.shipments.getReturnsOtc('loc_1', 'RETURN');

      expect(spy).toHaveBeenCalledWith({
        method: 'GET',
        path: '/v3/shipments/otc/loc_1',
        queryParams: { requestType: 'RETURN' },
      });
      expect(res).toEqual({ otcs: [] });
    });

    it('should execute getForms correctly on ShipmentV3Api', async () => {
      const spy = vi.spyOn(client, 'request').mockResolvedValue({ shipments: [] });
      const res = await client.shipments.getForms('ship_1,ship_2');

      expect(spy).toHaveBeenCalledWith({
        method: 'POST',
        path: '/v3/shipments/ship_1,ship_2/forms',
      });
      expect(res).toEqual({ shipments: [] });
    });

    it('should execute updateAckNumber correctly on ShipmentV3Api', async () => {
      const spy = vi.spyOn(client, 'request').mockResolvedValue({ shipments: [] });
      const body = { shipments: [{ shipmentId: 'ship_1', forms: [{ name: 'form_1', ackNumber: 'ack_123' }] }] };
      const res = await client.shipments.updateAckNumber(body);

      expect(spy).toHaveBeenCalledWith({
        method: 'POST',
        path: '/v3/shipments/forms/updateAck',
        body,
      });
      expect(res).toEqual({ shipments: [] });
    });


    it('should execute getListingDetails correctly', async () => {
      const spy = vi.spyOn(client, 'request').mockResolvedValue({ available: {} });
      const res = await client.listings.getListingDetails(['SKU1', 'SKU2']);

      expect(spy).toHaveBeenCalledWith({
        method: 'POST',
        path: '/listings/v3/details',
        body: { sku_ids: ['SKU1', 'SKU2'] },
      });
      expect(res).toEqual({ available: {} });

      // Error case: empty array
      await expect(client.listings.getListingDetails([])).rejects.toThrow("Missing required parameter 'skuIds'");

      // Error case: too many SKU IDs (> 10)
      const tooManySkus = Array.from({ length: 11 }, (_, i) => `SKU${i}`);
      await expect(client.listings.getListingDetails(tooManySkus)).rejects.toThrow("Maximum 10 SKU IDs allowed");
    });

    it('should execute listingSearch correctly', async () => {
      const spy = vi.spyOn(client, 'request').mockResolvedValue({ listings: {} });
      const query = { filters: { lisitng_status: 'ACTIVE' as const }, page_id: 'page_123' };
      const res = await client.listings.listingSearch(query);

      expect(spy).toHaveBeenCalledWith({
        method: 'POST',
        path: '/listings/v3/search',
        body: query,
      });
      expect(res).toEqual({ listings: {} });
    });

    it('should execute searchProducts correctly', async () => {
      const spy = vi.spyOn(client, 'request').mockResolvedValue({ listingData: [] });
      const query = { batchNo: 0, internalState: 'ACTIVE' as const, searchText: 'test' };
      const res = await client.listings.searchProducts(query);

      expect(spy).toHaveBeenCalledWith({
        method: 'POST',
        path: '/listings/v3/product/search',
        body: query,
      });
      expect(res).toEqual({ listingData: [] });

      // Error cases
      await expect(client.listings.searchProducts(null as any)).rejects.toThrow("Missing required parameter 'body'");
      await expect(client.listings.searchProducts({ batchNo: undefined } as any)).rejects.toThrow("Missing required parameter 'batchNo'");
      await expect(client.listings.searchProducts({ batchNo: 0 } as any)).rejects.toThrow("Missing required parameter 'internalState'");
    });
  });

  describe('AccessTokenManager Stampede Protection', () => {
    it('should cache concurrent token refresh requests so only one fetch is fired', async () => {
      const client = new FlipkartClient({
        clientId: 'mock_client_id',
        clientSecret: 'mock_client_secret',
        environment: 'SANDBOX',
      });

      const tokenManager = (client as any).tokenManager;
      let fetchCount = 0;

      // Mock the global fetch
      const originalFetch = globalThis.fetch;
      globalThis.fetch = vi.fn().mockImplementation(async () => {
        fetchCount++;
        // Delay response slightly to simulate network latency
        await new Promise((resolve) => setTimeout(resolve, 50));
        return {
          ok: true,
          status: 200,
          json: async () => ({
            access_token: `token_${fetchCount}`,
            expires_in: 3600,
          }),
        } as any;
      });

      try {
        // Fire concurrent token requests
        const results = await Promise.all([
          tokenManager.getAccessToken(),
          tokenManager.getAccessToken(),
          tokenManager.getAccessToken(),
        ]);

        expect(fetchCount).toBe(1);
        expect(results[0]).toBe('token_1');
        expect(results[1]).toBe('token_1');
        expect(results[2]).toBe('token_1');
      } finally {
        globalThis.fetch = originalFetch;
      }
    });
  });

  describe('Case-Insensitive Webhook Matching', () => {
    const mockAppId = 'my_app_id';
    const mockAppSecret = 'my_super_secret_webhook_key';
    const xDate = '2026-05-23T21:40:00.000Z';
    const notificationUrl = 'https://example.com/webhook';
    const httpMethod = 'POST';

    it('should verify signature case-insensitively with fklogin prefix', async () => {
      const crypto = require('node:crypto');
      const epoch = Math.floor(new Date(xDate).getTime() / 1000);
      const signatureInput = `${epoch}${notificationUrl}${httpMethod}${mockAppSecret}`;
      const expectedSignature = crypto
         .createHash('sha1')
         .update(signatureInput)
         .digest('hex');

      const expectedAuth = Buffer.from(
        `${mockAppId}:${expectedSignature}`
      ).toString('base64');

      // Use lowercase "fklogin" instead of uppercase "FKLOGIN"
      const xAuthorization = `fklogin ${expectedAuth}`;

      const isValid = await verifyWebhookSignature({
        xDate,
        xAuthorization,
        notificationUrl,
        httpMethod,
        appId: mockAppId,
        appSecret: mockAppSecret,
      });

      expect(isValid).toBe(true);
    });
  });

  describe('Comma-Preserved Path Encoding', () => {
    let client: FlipkartClient;

    beforeEach(() => {
      client = new FlipkartClient({
        clientId: 'mock_client_id',
        clientSecret: 'mock_client_secret',
        environment: 'SANDBOX',
      });
    });

    it('should preserve literal commas in shipment list paths', async () => {
      const spy = vi.spyOn(client, 'request').mockResolvedValue({});
      await client.shipments.getShipmentDetails('ship_1,ship_2');

      expect(spy).toHaveBeenCalledWith({
        method: 'GET',
        path: '/v3/shipments/ship_1,ship_2',
      });
    });

    it('should preserve literal commas in listing SKU paths', async () => {
      const spy = vi.spyOn(client, 'request').mockResolvedValue({});
      await client.listings.getListings('SKU1,SKU2');

      expect(spy).toHaveBeenCalledWith({
        method: 'GET',
        path: '/listings/v3/SKU1,SKU2',
      });
    });
  });
});
