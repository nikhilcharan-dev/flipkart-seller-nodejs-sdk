/**
 * FlipkartApiError
 *
 * Custom error class for Flipkart Seller API errors.
 * Captures HTTP status code, response body, and headers for debugging.
 * Ported from the Java SDK's ApiException.java.
 */
export class FlipkartApiError extends Error {
  /** HTTP status code returned by the API */
  public readonly statusCode: number;

  /** Raw response body string (may be JSON or HTML) */
  public readonly responseBody: string | null;

  /** Response headers */
  public readonly responseHeaders: Record<string, string>;

  constructor(
    statusCode: number,
    message: string,
    responseBody: string | null = null,
    responseHeaders: Record<string, string> = {}
  ) {
    super(`[${statusCode}] ${message}`);
    this.name = 'FlipkartApiError';
    this.statusCode = statusCode;
    this.responseBody = responseBody;
    this.responseHeaders = responseHeaders;

    // Maintain proper stack trace in V8 engines
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, FlipkartApiError);
    }
  }

  /**
   * Attempt to parse the response body as JSON.
   * Returns null if the body is not valid JSON.
   */
  public getResponseJson(): unknown | null {
    if (!this.responseBody) return null;
    try {
      return JSON.parse(this.responseBody);
    } catch {
      return null;
    }
  }
}
