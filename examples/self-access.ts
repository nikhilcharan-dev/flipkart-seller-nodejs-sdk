/**
 * Self-Access Example
 *
 * Demonstrates the self-access OAuth flow for sellers
 * managing their own Flipkart marketplace.
 */

import { FlipkartClient } from '../src/index.js';

async function main() {
  // 1. Create the client (tokens are managed automatically)
  const client = new FlipkartClient({
    clientId: process.env.FLIPKART_CLIENT_ID!,
    clientSecret: process.env.FLIPKART_CLIENT_SECRET!,
    environment: 'SANDBOX', // Use 'PROD' for production
    debug: true, // Enable request logging
  });

  try {
    // 2. Get listings for specific SKUs
    console.log('--- Fetching Listings ---');
    const listings = await client.listings.getListings('SKU001,SKU002');
    console.log('Listings:', JSON.stringify(listings, null, 2));

    // 3. Update inventory
    console.log('\n--- Updating Inventory ---');
    const inventoryResult = await client.listings.updateInventory({
      SKU001: {
        product_id: 'PROD123',
        locations: [
          {
            id: 'LOC001',
            inventory: 50,
          },
        ],
      },
    });
    console.log('Inventory Update Result:', JSON.stringify(inventoryResult, null, 2));

    // 4. Update price
    console.log('\n--- Updating Price ---');
    const priceResult = await client.listings.updatePrice({
      SKU001: {
        mrp: 1999,
        selling_price: 1499,
        currency: 'INR',
      },
    });
    console.log('Price Update Result:', JSON.stringify(priceResult, null, 2));

  } catch (error) {
    console.error('Error:', error);
  }
}

main();
