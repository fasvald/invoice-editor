import { AxiosError } from "openapi-client-axios";

const commonErrorMsg = "An unexpected error occurred";

/**
 * Extracting an error message from the Error object depends on Error instance
 *
 * @param err Unknown error object
 * @returns Error message
 */
export function extractErrorMessage(err: unknown): string {
  if (err instanceof AxiosError) {
    return err.response?.data?.message || err.response?.data?.error || err.message || commonErrorMsg;
  }

  if (err instanceof Error) {
    return err.message;
  }

  return commonErrorMsg;
}
