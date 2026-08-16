export const allowRoles = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    const error = new Error("Forbidden");
    error.statusCode = 403;
    error.errorCode = "FORBIDDEN";
    return next(error);
  }
  next();
};
