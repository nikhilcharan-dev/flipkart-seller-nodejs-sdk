# flipkart-seller-sdk

> Official Node.js/TypeScript SDK for the **Flipkart Seller Marketplace API v3.0**

[![Node.js](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen)](https://nodejs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-success)](package.json)

Manage **listings**, **orders**, **shipments**, **returns**, and more on the Flipkart marketplace. Zero runtime dependencies — uses native `fetch` (Node 18+).

This SDK is developed based on the official Flipkart developer resources:
1. [flipkart-seller-api-java-sdk](https://github.com/Flipkart/flipkart-seller-api-java-sdk) (Official Flipkart Seller Java SDK)
2. [fk-api-platform-docs](https://github.com/Flipkart/fk-api-platform-docs) (Official Flipkart Developer Platform Documentation)

---

## Features

- 🚀 **50+ API endpoints** covering the complete seller workflow
- 🔐 **OAuth2 auto-refresh** — token management handled automatically
- 📦 **Zero dependencies** — uses Node.js native `fetch` and `crypto`
- 📝 **Full TypeScript support** with rich type definitions
- 🔔 **Webhook types** — TypeScript interfaces for all 17 notification events
- 🛡️ **Webhook signature verification** — validate notification authenticity
- 📄 **PDF downloads** — labels, invoices, and manifests returned as `Buffer`
- 🧪 **Sandbox support** — test with sandbox APIs before going live
- ⚡ **Configurable** — timeout, debug logging, custom headers

---

## Installation

```bash
npm install flipkart-seller-sdk
```

```bash
yarn add flipkart-seller-sdk
```

```bash
pnpm add flipkart-seller-sdk
```

> **Requires Node.js 18+** (for native `fetch` support)

---

## Quick Start

### Self-Access (for sellers managing their own store)

```typescript
import { FlipkartClient } from 'flipkart-seller-sdk';

const client = new FlipkartClient({
  clientId: 'your_client_id',
  clientSecret: 'your_client_secret',
  environment: 'SANDBOX', // or 'PROD'
});

// Get listings
const listings = await client.listings.getListings('SKU001,SKU002');

// Search orders
const orders = await client.orders.searchOrderItems({
  filter: { type: 'preDispatch', states: ['APPROVED'] },
});

// Get shipment details
const shipment = await client.shipments.getShipmentDetails('SHIP-123');
```

### Third-Party Access (for aggregators/partners)

```typescript
const client = new FlipkartClient({
  clientId: 'your_client_id',
  clientSecret: 'your_client_secret',
  environment: 'PROD',
  redirectUrl: 'https://your-app.com/callback',
  state: 'random_state_string',
  authorizationCode: 'code_from_flipkart_redirect',
});
```

---

## API Reference

### Client Setup

| Option | Type | Required | Default | Description |
|---|---|---|---|---|
| `clientId` | `string` | ✅ | — | OAuth Application ID |
| `clientSecret` | `string` | ✅ | — | OAuth Application Secret |
| `environment` | `'SANDBOX' \| 'PROD'` | ✅ | — | API environment |
| `timeout` | `number` | ❌ | `30000` | Request timeout in ms |
| `debug` | `boolean` | ❌ | `false` | Enable request logging |

> [!IMPORTANT]
> **Recommended API Timeout Configurations:**
> - **Listing APIs**: Flipkart recommends a **10-second** (`10000`) timeout.
> - **Order & Shipment APIs**: Flipkart recommends a **60-second** (`60000`) timeout.
> 
> You can override this dynamically at client initialization. When managing fulfillment/order lifecycles, it is highly recommended to configure `timeout: 60000` to avoid premature connection terminations.
| `redirectUrl` | `string` | ❌ | — | Third-party: redirect URL |
| `state` | `string` | ❌ | — | Third-party: state parameter |
| `authorizationCode` | `string` | ❌ | — | Third-party: auth code |

### API Modules

Access all APIs through the client instance:

```typescript
client.listings        // ListingsCommonV3Api
client.listingsFlipkart // ListingsFlipkartV3Api
client.listingsHyperlocal // ListingsHyperlocalV3Api
client.orders          // OrdersV2Api
client.shipments       // ShipmentV3Api
client.returns         // ReturnsV2Api
client.reports         // ReportsV3Api
client.returnsV3       // ReturnsV3Api
client.selfServe       // SelfServeApi (sandbox only)
```

---

### Listings API (`client.listings`)

| Method | Description |
|---|---|
| `getListings(skuIds)` | Get listings for comma-separated SKU IDs |
| `updateInventory(body)` | Update listing inventory |
| `updatePrice(body)` | Update listing prices |

### Listings Flipkart API (`client.listingsFlipkart`)

| Method | Description |
|---|---|
| `createListings(body)` | Create new Flipkart listings |
| `updateListings(body)` | Update existing listings |

### Listings Hyperlocal API (`client.listingsHyperlocal`)

| Method | Description |
|---|---|
| `createListings(body)` | Create hyperlocal listings |
| `updateListings(body)` | Update hyperlocal listings |

### Orders API (`client.orders`)

| Method | Description |
|---|---|
| `cancelOrders(body)` | Cancel order items |
| `getBulkActionProgress(requestId)` | Check label generation status |
| `getInvoicesInfo(orderItemIds?)` | Get invoice details |
| `getLabels(orderItemIds?)` | Download labels/invoices PDF |
| `getManifestPdf()` | Download manifest PDF |
| `getOrderItemById(orderItemId)` | Get single order item |
| `getOrderItemsByIds(orderItemIds?)` | Get multiple order items |
| `getShipments(orderItemIds?)` | Get shipping details |
| `searchOrderItems(body)` | Search with filters |
| `submitBulkConfirmRequest(body)` | Trigger label generation |
| `submitBulkRtdRequest(body)` | Mark ready for dispatch |
| `selfShipDeliverAttempt(body)` | Update delivery attempt |
| `selfShipDeliver(body)` | Update delivery date |
| `selfShipDispatch(body)` | Mark self-ship dispatched |
| `serviceAttempt(body)` | Update service attempts |
| `serviceComplete(body)` | Mark services complete |

### Shipment API (`client.shipments`)

| Method | Description |
|---|---|
| `cancelByEnforcedGroupIds(body)` | Cancel shipment items |
| `getInvoicesPdf(shipmentIds)` | Download invoice PDF |
| `getLabels(shipmentIds)` | Download labels PDF |
| `getLabelsOnly(shipmentIds, reprint?)` | Download labels byte-stream |
| `getLabelsOnlyPDF(shipmentIds, reprint?)` | Download labels-only PDF |
| `getManifest(body?)` | Download manifest PDF |
| `getShipmentDetails(shipmentIds)` | Get shipment details |
| `getShipmentDetailsByInternalId(opts)` | Get by shipment/order/item IDs |
| `getVendorGroupDetails(locationId?)` | Get vendor handover counts |
| `markRTD(body)` | Mark ready for dispatch |
| `pack(body)` | Trigger label generation |
| `searchShipmentsGet(nextToken?)` | Paginate shipment search |
| `searchShipmentsPost(body)` | Search shipments |
| `selfShipDeliverAttempt(body)` | Update delivery attempt |
| `selfShipDelivery(body)` | Update delivery date |
| `selfShipDispatch(body)` | Mark self-ship dispatched |
| `updateTrackingInfo(shipmentId, body)` | Update tracking ID |
| `getReturnsOtc(locationId, requestType?)` | Get Returns OTC |

### Returns API (`client.returns`)

| Method | Description |
|---|---|
| `approveSelfShipReturns(body)` | Approve self-ship returns |
| `cancelSelfShipReturn(body)` | Cancel self-ship return |
| `getReturns(options?)` | Fetch returns with filters |
| `pickup(body)` | Update pickup details |
| `pickupAttempt(body)` | Update pickup attempt |
| `rejectSelfShipReturns(body)` | Reject self-ship returns |
| `returnComplete(body)` | Mark returns complete |

### Self-Serve API (`client.selfServe`) — Sandbox Only

| Method | Description |
|---|---|
| `changeDispatchSlots(body)` | Change dispatch dates |
| `createReturn(body)` | Create test return |
| `createService(body)` | Create test service |
| `createTestOrders(body)` | Create test orders |
| `makeOrderUnHold(body)` | Release order from hold |
| `markOrderItemDelivered(body)` | Mark item delivered |
| `markOrderItemPickupComplete(body)` | Mark pickup complete |
| `markOrderItemShipped(body)` | Mark item shipped |
| `processReturnEvents(body)` | Process return events |
| `putOrderOnHold(body)` | Put order on hold |

### Reports API (`client.reports`)

| Method | Description |
|---|---|
| `triggerReport(reportTypeIdentifier, body)` | Trigger report generation |
| `getReportDetail(reportId)` | Fetch report status and download URL |
| `updateNotificationSubscription(body)` | Update notification settings |

### Returns V3 API (`client.returnsV3`)

| Method | Description |
|---|---|
| `initialPageLoad(body)` | Initial OTC Returns task load |
| `startOtcDetails(body)` | Validate and start returns OTC process |
| `shipmentScanning(body)` | Trigger scanning task for returns handover |
| `shipmentScanningSubsequent(encodedUrl)` | Fetch subsequent scan entries using nextUrl |
| `endOtcDetails(body)` | Finalize and complete return OTC scanning |

---

## Error Handling

All API errors throw a `FlipkartApiError` with structured information:

```typescript
import { FlipkartApiError } from 'flipkart-seller-sdk';

try {
  await client.orders.getOrderItemById('invalid-id');
} catch (error) {
  if (error instanceof FlipkartApiError) {
    console.log(error.statusCode);       // 404
    console.log(error.message);          // "[404] Not Found"
    console.log(error.responseBody);     // Raw response body
    console.log(error.responseHeaders);  // Response headers
    console.log(error.getResponseJson()); // Parsed JSON or null
  }
}
```

---

## Webhook Notifications

### Type-Safe Notification Handling

The SDK includes TypeScript interfaces for all 17 notification event types:

```typescript
import type { FlipkartNotification } from 'flipkart-seller-sdk';

function handleNotification(notification: FlipkartNotification) {
  switch (notification.eventType) {
    case 'shipment_created':
      // TypeScript knows the attributes shape
      for (const item of notification.attributes.orderItems) {
        console.log(`New order: ${item.orderId} - ${item.title}`);
      }
      break;

    case 'shipment_delivered':
      console.log(`Delivered: ${notification.shipmentId}`);
      break;

    case 'return_created':
      for (const item of notification.attributes.returnItems) {
        console.log(`Return: ${item.returnId} - ${item.returnReason}`);
      }
      break;
  }
}
```

### Webhook Signature Verification

Verify that notifications originate from Flipkart:

```typescript
import { verifyWebhookSignature } from 'flipkart-seller-sdk';

app.post('/webhook', async (req, res) => {
  const isValid = await verifyWebhookSignature({
    xDate: req.headers['x_date'] as string,
    xAuthorization: req.headers['x_authorization'] as string,
    notificationUrl: 'https://your-domain.com/webhook',
    httpMethod: 'POST',
    appId: process.env.FLIPKART_APP_ID!,
    appSecret: process.env.FLIPKART_APP_SECRET!,
  });

  if (!isValid) return res.status(401).send('Unauthorized');

  const notification = req.body as FlipkartNotification;
  // Process...
  res.status(200).send('OK');
});
```

### Supported Events

| Event Type | Description |
|---|---|
| `shipment_created` | Order placed |
| `shipment_hold` | Order put on hold |
| `shipment_unhold` | Order released from hold |
| `shipment_packed` | Order packed |
| `shipment_ready_to_dispatch` | Ready for pickup |
| `shipment_pickup_complete` | Picked up by logistics |
| `shipment_shipped` | In transit |
| `shipment_delivered` | Delivered to customer |
| `shipment_dispatch_dates_changed` | Dispatch dates updated |
| `shipment_cancelled` | Order cancelled |
| `shipment_form_failed` | Form generation failed |
| `return_created` | Return request created |
| `return_tracking_id_update` | Return tracking updated |
| `return_expected_date_changed` | Return date changed |
| `return_picked_up` | Return picked up |
| `return_completed` | Return completed |
| `return_cancelled` | Return cancelled |

---

## PDF Downloads

Methods that download PDFs/binary files return a `Buffer`:

```typescript
import { writeFileSync } from 'node:fs';

// Download label PDF
const labelPdf = await client.shipments.getLabels('SHIP-123');
writeFileSync('label.pdf', labelPdf);

// Download invoice PDF
const invoicePdf = await client.shipments.getInvoicesPdf('SHIP-123');
writeFileSync('invoice.pdf', invoicePdf);

// Download manifest
const manifest = await client.shipments.getManifest({ vendorGroupCode: 'VGC1' });
writeFileSync('manifest.pdf', manifest);
```

---

## Environment Configuration

| Environment | Base URL | Use Case |
|---|---|---|
| `SANDBOX` | `https://sandbox-api.flipkart.net/sellers` | Development & testing |
| `PROD` | `https://api.flipkart.net/sellers` | Production |

Get your credentials:
- **Sandbox**: [Sandbox Developer Admin](https://sandbox-api.flipkart.net/oauth-register/login)
- **Production (Self)**: [Seller Dashboard → Developer Access](https://seller.flipkart.com)
- **Production (Third-Party)**: [Partner Portal](https://api.flipkart.net/oauth-register/login)

---

## Authorization

### Self-Access Flow

For sellers managing their own marketplace store. Uses OAuth2 `client_credentials` grant type.

### Third-Party Access Flow

For aggregators/partners managing multiple sellers. Uses OAuth2 `authorization_code` grant type. Requires `redirectUrl`, `state`, and `authorizationCode`.

Both flows are handled automatically by the SDK — just pass the correct configuration.

---

## Migrating from the Java SDK

This SDK was ported from the [official Flipkart Java SDK](https://github.com/Flipkart/flipkart-seller-api-java-sdk). Key differences:

| Feature | Java SDK | This SDK |
|---|---|---|
| Token management | Manual | Automatic with caching |
| Token refresh | Manual | Auto-refresh on expiry |
| HTTP client | Jersey | Native `fetch` |
| Error handling | `ApiException` | `FlipkartApiError` |
| Module system | Java packages | ES Modules |
| PDF responses | `File` object | `Buffer` |
| Method naming | camelCase | camelCase (same) |

---

## License

[MIT](LICENSE)

## Author

- seller-api-queries@flipkart.com (original Java SDK)
- Nikhil Charan (Node.js SDK port)
