/**
 * Flipkart Seller API — Webhook Notification Types
 *
 * TypeScript interfaces for all notification event payloads
 * sent from Flipkart to seller systems.
 *
 * Based on the Flipkart API Platform documentation:
 * https://seller.flipkart.com/fk-api-platform-docs/docs/order-management-notifications
 *
 * 17 notification event types covering the complete
 * shipment and return lifecycle.
 */

// ─── Common Types ─────────────────────────────────────────────────────

export type NotificationEventType =
  | 'shipment_created'
  | 'shipment_hold'
  | 'shipment_unhold'
  | 'shipment_packed'
  | 'shipment_ready_to_dispatch'
  | 'shipment_pickup_complete'
  | 'shipment_shipped'
  | 'shipment_delivered'
  | 'shipment_dispatch_dates_changed'
  | 'shipment_cancelled'
  | 'shipment_form_failed'
  | 'return_created'
  | 'return_tracking_id_update'
  | 'return_expected_date_changed'
  | 'return_picked_up'
  | 'return_completed'
  | 'return_cancelled';

export type PackagingPolicy = 'GREEN_PACKAGE' | 'DEFAULT' | 'NA';

export type PaymentType = 'COD' | 'PREPAID';

export type OrderItemStatus =
  | 'APPROVED'
  | 'PACKING_IN_PROGRESS'
  | 'PACKED'
  | 'READY_TO_DISPATCH'
  | 'PICKUP_COMPLETE'
  | 'SHIPPED'
  | 'DELIVERED'
  | 'CANCELLED';

// ─── Shared Sub-Types ─────────────────────────────────────────────────

export interface PriceComponents {
  sellingPrice: number;
  totalPrice: number;
  shippingCharge: number;
  customerPrice: number;
  flipkartDiscount: number;
}

export interface PackageDimensions {
  length: number;
  breadth: number;
  height: number;
  weight: number;
}

export interface NotificationPackage {
  packageId: string;
  packageTitle: string;
  packageSku: string;
  dimensions: PackageDimensions;
}

export interface NotificationSubShipment {
  subShipmentId: string;
  packages: NotificationPackage[];
}

export interface NotificationForm {
  name: string;
  link: string;
  automated: boolean;
}

export interface NotificationOrderItem {
  fsn: string;
  quantity: number;
  orderId: string;
  orderItemId: string;
  listingId: string;
  hsn: string | null;
  sku: string;
  title: string;
  paymentType: PaymentType;
  cancellationGroupId: string;
  isReplacement: boolean;
  priceComponents: PriceComponents;
  orderDate: string;
  status: OrderItemStatus;
  packageIds: string[];
}

// ─── Base Notification ────────────────────────────────────────────────

export interface BaseNotification {
  shipmentId: string;
  eventType: NotificationEventType;
  locationId: string;
  source: 'flipkart';
  version?: string;
  timestamp: string;
}

// ─── Shipment Created ─────────────────────────────────────────────────

export interface ShipmentCreatedAttributes {
  dispatchByDate: string;
  dispatchAfterDate: string;
  updatedAt?: string;
  hold: boolean;
  mps: boolean;
  packagingPolicy: PackagingPolicy;
  orderItems: NotificationOrderItem[];
  forms: NotificationForm[];
  dispatchLocation: string | null;
  subShipments: NotificationSubShipment[];
}

export interface ShipmentCreatedNotification extends BaseNotification {
  eventType: 'shipment_created';
  attributes: ShipmentCreatedAttributes;
}

// ─── Hold / Unhold ────────────────────────────────────────────────────

export interface HoldAttributes {
  orderItems: Array<{
    orderItemId: string;
    orderId: string;
    cancellationGroupId: string;
    status: OrderItemStatus;
    quantity: number;
    fsn: string;
    sku: string;
  }>;
}

export interface HoldNotification extends BaseNotification {
  eventType: 'shipment_hold';
  attributes: HoldAttributes;
}

export interface UnholdNotification extends BaseNotification {
  eventType: 'shipment_unhold';
  attributes: HoldAttributes;
}

// ─── Packed ───────────────────────────────────────────────────────────

export interface PackedAttributes {
  orderItems: Array<{
    orderItemId: string;
    orderId: string;
    cancellationGroupId: string;
    status: 'PACKED';
    quantity: number;
    fsn: string;
    sku: string;
    packageIds: string[];
  }>;
  subShipments: NotificationSubShipment[];
}

export interface PackedNotification extends BaseNotification {
  eventType: 'shipment_packed';
  attributes: PackedAttributes;
}

// ─── Ready To Dispatch ────────────────────────────────────────────────

export interface ReadyToDispatchNotification extends BaseNotification {
  eventType: 'shipment_ready_to_dispatch';
  attributes: {
    orderItems: Array<{
      orderItemId: string;
      orderId: string;
      cancellationGroupId: string;
      status: 'READY_TO_DISPATCH';
      quantity: number;
      fsn: string;
      sku: string;
    }>;
  };
}

// ─── Pickup Complete ──────────────────────────────────────────────────

export interface PickupCompleteNotification extends BaseNotification {
  eventType: 'shipment_pickup_complete';
  attributes: {
    orderItems: Array<{
      orderItemId: string;
      orderId: string;
      cancellationGroupId: string;
      status: 'PICKUP_COMPLETE';
      quantity: number;
      fsn: string;
      sku: string;
    }>;
  };
}

// ─── Shipped ──────────────────────────────────────────────────────────

export interface ShippedNotification extends BaseNotification {
  eventType: 'shipment_shipped';
  attributes: {
    orderItems: Array<{
      orderItemId: string;
      orderId: string;
      cancellationGroupId: string;
      status: 'SHIPPED';
      quantity: number;
      fsn: string;
      sku: string;
    }>;
  };
}

// ─── Delivered ────────────────────────────────────────────────────────

export interface DeliveredNotification extends BaseNotification {
  eventType: 'shipment_delivered';
  attributes: {
    orderItems: Array<{
      orderItemId: string;
      orderId: string;
      cancellationGroupId: string;
      status: 'DELIVERED';
      quantity: number;
      fsn: string;
      sku: string;
    }>;
  };
}

// ─── Dispatch Dates Changed ───────────────────────────────────────────

export interface DispatchDatesChangedNotification extends BaseNotification {
  eventType: 'shipment_dispatch_dates_changed';
  attributes: {
    dispatchByDate: string;
    dispatchAfterDate: string;
    orderItems: Array<{
      orderItemId: string;
      orderId: string;
      cancellationGroupId: string;
      status: OrderItemStatus;
      quantity: number;
      fsn: string;
      sku: string;
    }>;
  };
}

// ─── Shipment Cancelled ───────────────────────────────────────────────

export interface ShipmentCancelledAttributes {
  cancellationType: string;
  cancellationReason: string;
  orderItems: Array<{
    orderItemId: string;
    orderId: string;
    cancellationGroupId: string;
    status: 'CANCELLED';
    quantity: number;
    fsn: string;
    sku: string;
  }>;
}

export interface ShipmentCancelledNotification extends BaseNotification {
  eventType: 'shipment_cancelled';
  attributes: ShipmentCancelledAttributes;
}

// ─── Shipment Form Failed ─────────────────────────────────────────────

export interface ShipmentFormFailedNotification extends BaseNotification {
  eventType: 'shipment_form_failed';
  attributes: {
    orderItems: Array<{
      orderItemId: string;
      orderId: string;
      cancellationGroupId: string;
      status: OrderItemStatus;
      quantity: number;
      fsn: string;
      sku: string;
    }>;
    failedForms: Array<{
      name: string;
      reason: string;
    }>;
  };
}

// ─── Return Notifications ─────────────────────────────────────────────

export interface ReturnItem {
  returnId: string;
  orderItemId: string;
  orderId: string;
  returnType: string;
  returnReason: string;
  returnSubReason: string;
  quantity: number;
  fsn: string;
  sku: string;
  listingId: string;
  title: string;
}

export interface ReturnCreatedNotification extends BaseNotification {
  eventType: 'return_created';
  attributes: {
    returnItems: ReturnItem[];
    expectedDate?: string;
    trackingId?: string;
    courierName?: string;
  };
}

export interface ReturnTrackingIdUpdateNotification extends BaseNotification {
  eventType: 'return_tracking_id_update';
  attributes: {
    returnItems: ReturnItem[];
    trackingId: string;
    courierName: string;
  };
}

export interface ReturnExpectedDateChangeNotification extends BaseNotification {
  eventType: 'return_expected_date_changed';
  attributes: {
    returnItems: ReturnItem[];
    expectedDate: string;
  };
}

export interface ReturnPickedUpNotification extends BaseNotification {
  eventType: 'return_picked_up';
  attributes: {
    returnItems: ReturnItem[];
  };
}

export interface ReturnCompletedNotification extends BaseNotification {
  eventType: 'return_completed';
  attributes: {
    returnItems: ReturnItem[];
  };
}

export interface ReturnCancelledNotification extends BaseNotification {
  eventType: 'return_cancelled';
  attributes: {
    returnItems: ReturnItem[];
  };
}

// ─── Union Type for All Notifications ─────────────────────────────────

/**
 * Discriminated union of all possible Flipkart notification payloads.
 * Use `eventType` to narrow the type.
 *
 * @example
 * ```ts
 * function handleNotification(notification: FlipkartNotification) {
 *   switch (notification.eventType) {
 *     case 'shipment_created':
 *       console.log(notification.attributes.orderItems);
 *       break;
 *     case 'return_created':
 *       console.log(notification.attributes.returnItems);
 *       break;
 *   }
 * }
 * ```
 */
export type FlipkartNotification =
  | ShipmentCreatedNotification
  | HoldNotification
  | UnholdNotification
  | PackedNotification
  | ReadyToDispatchNotification
  | PickupCompleteNotification
  | ShippedNotification
  | DeliveredNotification
  | DispatchDatesChangedNotification
  | ShipmentCancelledNotification
  | ShipmentFormFailedNotification
  | ReturnCreatedNotification
  | ReturnTrackingIdUpdateNotification
  | ReturnExpectedDateChangeNotification
  | ReturnPickedUpNotification
  | ReturnCompletedNotification
  | ReturnCancelledNotification;

// ─── Webhook Signature Verification ───────────────────────────────────

/**
 * Verify the authenticity of a Flipkart webhook notification.
 *
 * Flipkart signs notifications using SHA-1:
 * `SHA1(epoch + url + method + appSecret)`
 *
 * The X_Authorization header contains:
 * `FKLOGIN Base64(appId:signature)`
 *
 * @param params - Verification parameters
 * @returns true if the signature is valid
 *
 * @example
 * ```ts
 * import { verifyWebhookSignature } from 'flipkart-seller-sdk';
 * import crypto from 'crypto';
 *
 * app.post('/webhook', (req, res) => {
 *   const isValid = verifyWebhookSignature({
 *     xDate: req.headers['x_date'],
 *     xAuthorization: req.headers['x_authorization'],
 *     notificationUrl: 'https://your-domain.com/webhook',
 *     httpMethod: 'POST',
 *     appId: process.env.FLIPKART_APP_ID,
 *     appSecret: process.env.FLIPKART_APP_SECRET,
 *   });
 *
 *   if (!isValid) {
 *     return res.status(401).send('Invalid signature');
 *   }
 *
 *   const notification = req.body as FlipkartNotification;
 *   // Process notification...
 *   res.status(200).send('OK');
 * });
 * ```
 */
export interface WebhookVerificationParams {
  /** X_Date header value from the notification request */
  xDate: string;
  /** X_Authorization header value from the notification request */
  xAuthorization: string;
  /** Your registered notification receiver URL */
  notificationUrl: string;
  /** HTTP method (usually 'POST') */
  httpMethod: string;
  /** Your OAuth Application ID */
  appId: string;
  /** Your OAuth Application Secret */
  appSecret: string;
}

/**
 * Verify a Flipkart webhook notification signature.
 * Uses Node.js crypto module for SHA-1 hashing.
 */
export async function verifyWebhookSignature(
  params: WebhookVerificationParams
): Promise<boolean> {
  try {
    // Dynamic import of crypto to keep this module compatible
    const crypto = await import('node:crypto');

    // Parse the epoch from X_Date
    const epoch = Math.floor(new Date(params.xDate).getTime() / 1000);

    // Compute expected signature: SHA1(epoch + url + method + secret)
    const signatureInput = `${epoch}${params.notificationUrl}${params.httpMethod}${params.appSecret}`;
    const expectedSignature = crypto
      .createHash('sha1')
      .update(signatureInput)
      .digest('hex');

    // Build expected authorization: Base64(appId:signature)
    const expectedAuth = Buffer.from(
      `${params.appId}:${expectedSignature}`
    ).toString('base64');

    // X_Authorization format: "FKLOGIN <base64>"
    const actualAuth = params.xAuthorization.replace(/^FKLOGIN\s+/i, '').trim();

    return actualAuth === expectedAuth;
  } catch {
    return false;
  }
}
