/**
 * Order Workflow Example
 *
 * Demonstrates the complete order lifecycle:
 * Search → Pack → Download Labels → Mark Ready for Dispatch
 */

import { FlipkartClient, FlipkartApiError } from '../src/index.js';
import { writeFileSync } from 'node:fs';

async function main() {
  const client = new FlipkartClient({
    clientId: process.env.FLIPKART_CLIENT_ID!,
    clientSecret: process.env.FLIPKART_CLIENT_SECRET!,
    environment: 'SANDBOX',
  });

  try {
    // ──────────────────────────────────────────────────
    // Step 1: Search for pending shipments
    // ──────────────────────────────────────────────────
    console.log('Step 1: Searching for pending shipments...');

    const searchResult = await client.shipments.searchShipmentsPost({
      filter: {
        type: 'preDispatch',
        states: ['APPROVED'],
      },
      sort: {
        field: 'dispatchByDate',
        order: 'asc',
      },
      pagination: {
        pageSize: 10,
      },
    });

    console.log('Search Results:', JSON.stringify(searchResult, null, 2));

    // ──────────────────────────────────────────────────
    // Step 2: Pack shipments (generate labels)
    // ──────────────────────────────────────────────────
    const shipmentId = 'SHIP-12345'; // From search results

    console.log('\nStep 2: Packing shipment (generating labels)...');
    const packResult = await client.shipments.pack({
      shipmentIds: [shipmentId],
    });
    console.log('Pack Result:', JSON.stringify(packResult, null, 2));

    // ──────────────────────────────────────────────────
    // Step 3: Download labels PDF
    // ──────────────────────────────────────────────────
    console.log('\nStep 3: Downloading labels...');
    const labelPdf = await client.shipments.getLabels(shipmentId);
    writeFileSync(`label_${shipmentId}.pdf`, labelPdf);
    console.log(`Label saved to label_${shipmentId}.pdf`);

    // ──────────────────────────────────────────────────
    // Step 4: Download invoice PDF
    // ──────────────────────────────────────────────────
    console.log('\nStep 4: Downloading invoice...');
    const invoicePdf = await client.shipments.getInvoicesPdf(shipmentId);
    writeFileSync(`invoice_${shipmentId}.pdf`, invoicePdf);
    console.log(`Invoice saved to invoice_${shipmentId}.pdf`);

    // ──────────────────────────────────────────────────
    // Step 5: Mark Ready to Dispatch
    // ──────────────────────────────────────────────────
    console.log('\nStep 5: Marking shipment ready for dispatch...');
    const dispatchResult = await client.shipments.markRTD({
      shipmentIds: [shipmentId],
    });
    console.log('Dispatch Result:', JSON.stringify(dispatchResult, null, 2));

    // ──────────────────────────────────────────────────
    // Step 6: Get final shipment details
    // ──────────────────────────────────────────────────
    console.log('\nStep 6: Fetching final shipment details...');
    const details = await client.shipments.getShipmentDetails(shipmentId);
    console.log('Shipment Details:', JSON.stringify(details, null, 2));

    console.log('\n✅ Order workflow complete!');

  } catch (error) {
    if (error instanceof FlipkartApiError) {
      console.error(`API Error [${error.statusCode}]:`, error.message);
      console.error('Response Body:', error.responseBody);
      console.error('Response JSON:', error.getResponseJson());
    } else {
      console.error('Unexpected error:', error);
    }
  }
}

main();
