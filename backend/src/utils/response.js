export const sendSuccess = (res, message, data = {}, statusCode = 200) => {
  res.status(statusCode).json({ success: true, message, data });
};

export const sendError = (res, message, statusCode = 500, errorCode = "SERVER_ERROR") => {
  res.status(statusCode).json({ success: false, message, errorCode });
};
