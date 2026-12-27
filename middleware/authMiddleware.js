export const requireApiKey = (req, res, next) => {
  const configuredKey = process.env.API_KEY;
  if (!configuredKey) {
    return next();
  }

  const providedKey = req.headers['x-api-key'];
  if (!providedKey || providedKey !== configuredKey) {
    return res.status(401).json({
      success: false,
      message: 'Unauthorized: Invalid or missing API key',
    });
  }

  next();
};
