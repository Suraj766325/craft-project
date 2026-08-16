import { sendError } from "../utils/response.js";

export const notFound = (req, res, next) => {
  const error = new Error(`Route not found: ${req.originalUrl}`);
  error.statusCode = 404;
  error.errorCode = "NOT_FOUND";
  next(error);
};

export const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const errorCode = err.errorCode || "SERVER_ERROR";

  if (process.env.NODE_ENV !== "test") {
    console.error(err.message);
  }

  sendError(res, err.message || "Something went wrong", statusCode, errorCode);
};
