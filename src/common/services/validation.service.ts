import { Injectable } from '@nestjs/common';

/**
 * ValidationService provides common utility methods for normalizing and validating
 * request data across the application. This centralizes data validation logic
 * to reduce code duplication in controllers and services.
 */
@Injectable()
export class ValidationService {
  /**
   * Normalize text by trimming and returning undefined if empty.
   * @param value - The value to normalize
   * @returns Trimmed string or undefined
   */
  normalizeText(value: any): string | undefined {
    if (value == null) return undefined;
    const normalized = String(value).trim();
    return normalized ? normalized : undefined;
  }

  /**
   * Normalize email by trimming, converting to lowercase, and returning undefined if empty.
   * @param value - The email value to normalize
   * @returns Normalized email or undefined
   */
  normalizeEmail(value: any): string | undefined {
    if (value == null) return undefined;
    const normalized = String(value).trim().toLowerCase();
    return normalized ? normalized : undefined;
  }

  /**
   * Normalize text allowing null values.
   * @param value - The value to normalize
   * @returns Trimmed string or null
   */
  normalizeNullableText(value: any): string | null {
    if (value == null) return null;
    const normalized = String(value).trim();
    return normalized ? normalized : null;
  }

  /**
   * Normalize email allowing null values.
   * @param value - The email value to normalize
   * @returns Normalized email or null
   */
  normalizeNullableEmail(value: any): string | null {
    if (value == null) return null;
    const normalized = String(value).trim().toLowerCase();
    return normalized ? normalized : null;
  }

  /**
   * Check if body object has any of the specified keys.
   * @param body - The object to check
   * @param keys - Array of keys to look for
   * @returns True if any key exists in body
   */
  hasAnyKey(body: Record<string, any>, keys: string[]): boolean {
    return keys.some((key) => Object.prototype.hasOwnProperty.call(body, key));
  }

  /**
   * Extract and normalize a required text value from body by checking multiple possible field names.
   * @param body - The request body object
   * @param keys - Array of possible field names to check (in priority order)
   * @returns Normalized text or undefined
   */
  extractRequiredText(
    body: Record<string, any>,
    keys: string[],
  ): string | undefined {
    for (const key of keys) {
      if (Object.prototype.hasOwnProperty.call(body, key)) {
        return this.normalizeText(body[key]);
      }
    }
    return undefined;
  }

  /**
   * Extract and normalize an optional text value from body by checking multiple possible field names.
   * @param body - The request body object
   * @param keys - Array of possible field names to check (in priority order)
   * @returns Normalized text, null, or undefined
   */
  extractOptionalText(
    body: Record<string, any>,
    keys: string[],
  ): string | null | undefined {
    for (const key of keys) {
      if (Object.prototype.hasOwnProperty.call(body, key)) {
        return this.normalizeNullableText(body[key]);
      }
    }
    return undefined;
  }

  /**
   * Extract and normalize an optional email value from body by checking multiple possible field names.
   * @param body - The request body object
   * @param keys - Array of possible field names to check (in priority order)
   * @returns Normalized email, null, or undefined
   */
  extractOptionalEmail(
    body: Record<string, any>,
    keys: string[],
  ): string | null | undefined {
    for (const key of keys) {
      if (Object.prototype.hasOwnProperty.call(body, key)) {
        return this.normalizeNullableEmail(body[key]);
      }
    }
    return undefined;
  }

  /**
   * Normalize an array of values (supports array, comma/pipe/newline separated strings).
   * @param value - Value to normalize as array
   * @returns Array of strings or null
   */
  normalizeArray(value: any): string[] | null {
    if (value == null) return null;
    if (Array.isArray(value)) {
      return value.map((item) => String(item));
    }
    const normalized = String(value).trim();
    if (!normalized) return null;
    // Support comma, pipe, or newline separated lists
    return normalized
      .split(/[,|\n]+/)
      .map((item) => item.trim())
      .filter(Boolean);
  }
}
