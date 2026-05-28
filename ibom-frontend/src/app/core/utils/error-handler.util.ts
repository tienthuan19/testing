import { HttpErrorResponse } from '@angular/common/http';

export interface ErrorResponse {
  message: string;
  code?: string;
  details?: any;
}

/**
 * Utility service for handling HTTP errors and converting them to user-friendly messages
 */
export class ErrorHandlerUtil {
  /**
   * Extract error message from HttpErrorResponse
   */
  static getErrorMessage(error: HttpErrorResponse | any): string {
    if (error instanceof HttpErrorResponse) {
      // Server responded with error code
      if (error.status === 0) {
        return 'Network error. Please check your connection.';
      }

      if (error.error instanceof ErrorEvent) {
        // Client-side error
        return error.error.message || 'An error occurred';
      }

      // Server-side error
      if (error.error && typeof error.error === 'object') {
        return error.error.message || error.error.error || 'An error occurred';
      }

      return error.message || 'An error occurred';
    }

    if (error && typeof error === 'object' && 'message' in error) {
      return error.message;
    }

    return 'An unexpected error occurred';
  }

  /**
   * Get HTTP status code specific message
   */
  static getStatusMessage(status: number): string {
    const messages: { [key: number]: string } = {
      400: 'Bad request. Please check your input.',
      401: 'Unauthorized. Please login again.',
      403: 'Forbidden. You do not have permission.',
      404: 'Not found.',
      409: 'Conflict. This resource already exists.',
      422: 'Invalid input. Please check your data.',
      500: 'Server error. Please try again later.',
      503: 'Service unavailable. Please try again later.',
    };

    return messages[status] || 'An error occurred';
  }

  /**
   * Parse validation errors from response
   */
  static getValidationErrors(error: HttpErrorResponse): { [key: string]: string } {
    const errors: { [key: string]: string } = {};

    if (error.error && typeof error.error === 'object') {
      if (Array.isArray(error.error.errors)) {
        error.error.errors.forEach((err: any) => {
          if (err.field && err.message) {
            errors[err.field] = err.message;
          }
        });
      }
    }

    return errors;
  }

  /**
   * Check if error is authentication related
   */
  static isAuthError(error: HttpErrorResponse): boolean {
    return error.status === 401 || error.status === 403;
  }

  /**
   * Check if error is validation related
   */
  static isValidationError(error: HttpErrorResponse): boolean {
    return error.status === 400 || error.status === 422;
  }

  /**
   * Check if error is server error
   */
  static isServerError(error: HttpErrorResponse): boolean {
    return error.status >= 500;
  }

  /**
   * Check if error is network error
   */
  static isNetworkError(error: HttpErrorResponse): boolean {
    return error.status === 0;
  }
}
