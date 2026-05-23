/**
 * Flipkart Seller API Constants
 *
 * Base URLs and OAuth endpoints for SANDBOX and PROD environments.
 * Ported from the Java SDK's Constants.java and UrlConfiguration.java.
 */

export type Environment = 'SANDBOX' | 'PROD';

const HTTPS = 'https://';
const PROD_HOST = 'api.flipkart.net';
const SANDBOX_HOST = 'sandbox-api.flipkart.net';
const OAUTH_PATH = '/oauth-service/oauth/token';
const SELLERS_PATH = '/sellers';

export const ENVIRONMENT_CONFIG = {
  PROD: {
    baseUrl: `${HTTPS}${PROD_HOST}${SELLERS_PATH}`,
    tokenUrl: `${HTTPS}${PROD_HOST}${OAUTH_PATH}`,
  },
  SANDBOX: {
    baseUrl: `${HTTPS}${SANDBOX_HOST}${SELLERS_PATH}`,
    tokenUrl: `${HTTPS}${SANDBOX_HOST}${OAUTH_PATH}`,
  },
} as const;

/** Default request timeout in milliseconds */
export const DEFAULT_TIMEOUT = 30_000;

/** SDK User-Agent string */
export const SDK_USER_AGENT = 'flipkart-seller-nodejs-sdk/1.0.0';

/** OAuth scopes */
export const SELLER_API_SCOPE = 'Seller_Api';
