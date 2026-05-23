/**
 * Flipkart Seller SDK
 *
 * Official Node.js SDK for the Flipkart Seller Marketplace API v3.0
 *
 * @example
 * ```ts
 * import { FlipkartClient } from 'flipkart-seller-sdk';
 *
 * const client = new FlipkartClient({
 *   clientId: 'your_client_id',
 *   clientSecret: 'your_client_secret',
 *   environment: 'SANDBOX',
 * });
 *
 * // Listings
 * const listings = await client.listings.getListings('SKU1,SKU2');
 *
 * // Orders
 * const orders = await client.orders.searchOrderItems({ filter: { ... } });
 *
 * // Shipments
 * const details = await client.shipments.getShipmentDetails('SHIP1,SHIP2');
 * ```
 *
 * @packageDocumentation
 */

// ─── Core ─────────────────────────────────────────────────────────────
export { FlipkartClient } from './FlipkartClient.js';
export type { FlipkartClientConfig, RequestOptions } from './FlipkartClient.js';

// ─── Auth ─────────────────────────────────────────────────────────────
export { AccessTokenManager } from './auth/AccessTokenManager.js';
export type {
  SelfAccessConfig,
  ThirdPartyAccessConfig,
  AccessTokenConfig,
} from './auth/AccessTokenManager.js';

// ─── Errors ───────────────────────────────────────────────────────────
export { FlipkartApiError } from './errors/FlipkartApiError.js';

// ─── Constants ────────────────────────────────────────────────────────
export type { Environment } from './constants.js';
export { ENVIRONMENT_CONFIG, SDK_USER_AGENT } from './constants.js';

// ─── API Modules ──────────────────────────────────────────────────────
export { ListingsCommonV3Api } from './api/ListingsCommonV3Api.js';
export { ListingsFlipkartV3Api } from './api/ListingsFlipkartV3Api.js';
export { ListingsHyperlocalV3Api } from './api/ListingsHyperlocalV3Api.js';
export { OrdersV2Api } from './api/OrdersV2Api.js';
export { ShipmentV3Api } from './api/ShipmentV3Api.js';
export { ReturnsV2Api } from './api/ReturnsV2Api.js';
export { SelfServeApi } from './api/SelfServeApi.js';
export { ReportsV3Api } from './api/ReportsV3Api.js';
export { ReturnsV3Api } from './api/ReturnsV3Api.js';

// ─── Notification Types ───────────────────────────────────────────────
export type {
  NotificationEventType,
  PackagingPolicy,
  PaymentType,
  OrderItemStatus,
  PriceComponents,
  PackageDimensions,
  NotificationPackage,
  NotificationSubShipment,
  NotificationForm,
  NotificationOrderItem,
  BaseNotification,
  ShipmentCreatedAttributes,
  ShipmentCreatedNotification,
  HoldAttributes,
  HoldNotification,
  UnholdNotification,
  PackedAttributes,
  PackedNotification,
  ReadyToDispatchNotification,
  PickupCompleteNotification,
  ShippedNotification,
  DeliveredNotification,
  DispatchDatesChangedNotification,
  ShipmentCancelledAttributes,
  ShipmentCancelledNotification,
  ShipmentFormFailedNotification,
  ReturnItem,
  ReturnCreatedNotification,
  ReturnTrackingIdUpdateNotification,
  ReturnExpectedDateChangeNotification,
  ReturnPickedUpNotification,
  ReturnCompletedNotification,
  ReturnCancelledNotification,
  FlipkartNotification,
  WebhookVerificationParams,
} from './types/notifications.js';

export { verifyWebhookSignature } from './types/notifications.js';
