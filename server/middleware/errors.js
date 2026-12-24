export class AppError extends Error {
  constructor(status, message, code = "REQUEST_FAILED", details = undefined) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function errorHandler(error, request, response, _next) {
  if (error?.name === "MulterError") {
    const guestUpload = request.originalUrl.startsWith("/api/guest/");
    const sizeLimit = guestUpload ? "2 MB" : "5 MB";
    const message = error.code === "LIMIT_FILE_SIZE"
      ? `The resume must be ${sizeLimit} or smaller.`
      : "Resume upload failed validation.";
    return response.status(error.code === "LIMIT_FILE_SIZE" ? 413 : 400).json({ error: message, code: error.code });
  }
  if (error?.code === 11000) {
    return response.status(409).json({ error: "An account with that email already exists.", code: "DUPLICATE_EMAIL" });
  }
  if (error?.name === "ValidationError") {
    return response.status(400).json({ error: "The submitted data is invalid.", code: "VALIDATION_FAILED" });
  }
  if (error?.name === "CastError") {
    return response.status(400).json({ error: "The requested resource ID is invalid.", code: "INVALID_ID" });
  }

  const status = Number.isInteger(error?.status) ? error.status : 500;
  if (status >= 500 && status !== 503) {
    console.error("API request failed:", request.method, request.originalUrl, error?.name || "Error", error?.code || "");
  }
  return response.status(status).json({
    error: status === 500 ? "An unexpected server error occurred." : error.message,
    code: error.code || "INTERNAL_ERROR",
    ...(error.details ? { details: error.details } : {}),
  });
}
