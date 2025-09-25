const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

export interface FileValidationOptions {
  maxSize?: number;
  allowedTypes?: string[];
}

export function validateFile(
  file: File | Blob,
  options: FileValidationOptions = {
    maxSize: MAX_FILE_SIZE,
    allowedTypes: ['application/pdf']
  }
): void {
  // Check file size
  if (options.maxSize && file.size > options.maxSize) {
    throw new ValidationError(
      `File size exceeds maximum limit of ${Math.round(options.maxSize / 1024 / 1024)}MB`
    );
  }

  // Check file type
  if (options.allowedTypes && !options.allowedTypes.includes(file.type)) {
    throw new ValidationError(
      `Invalid file type. Allowed types: ${options.allowedTypes.join(', ')}`
    );
  }
}

export function formatErrorMessage(error: unknown): string {
  if (error instanceof ValidationError) {
    return error.message;
  }
  if (error instanceof Error) {
    // Return user-friendly message for known error types
    if (error.message.includes('Memory limit exceeded')) {
      return 'The PDF file is too large to process';
    }
    if (error.message.includes('Invalid PDF structure')) {
      return 'The file appears to be corrupted or is not a valid PDF';
    }
    // Return generic error for unknown cases
    return 'An error occurred while processing the PDF';
  }
  return 'An unexpected error occurred';
}