export function getErrorMessage(
  error: unknown,
  fallback = "Something went wrong. Please try again."
) {
  if (typeof error === "string" && error.trim()) {
    return error;
  }

  if (error && typeof error === "object") {
    const err = error as {
      message?: string;
      response?: { data?: { message?: string } };
      data?: { message?: string };
    };

    const message =
      err.response?.data?.message || err.data?.message || err.message;

    if (typeof message === "string" && message.trim()) {
      return message;
    }
  }

  return fallback;
}
