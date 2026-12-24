import { validationResult } from "express-validator";
import { AppError } from "./errors.js";

export function validateRequest(request, _response, next) {
  const result = validationResult(request);
  if (!result.isEmpty()) {
    const errors = result.array().map(({ path, msg }) => ({ field: path, message: msg }));
    return next(new AppError(400, "Please review the highlighted fields.", "VALIDATION_FAILED", { errors }));
  }
  return next();
}
