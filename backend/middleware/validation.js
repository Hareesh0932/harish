// Input validation middleware

export function validateTenantData(req, res, next) {
  // This is for future POST/PUT endpoints
  // Currently all endpoints are GET, but keeping for extensibility
  next();
}

export function sanitizeInput(input) {
  if (typeof input === 'string') {
    // Remove potentially dangerous characters
    return input.trim().replace(/[<>]/g, '');
  }
  return input;
}

export function validateQueryParams(req, res, next) {
  // Validate query parameters if any are added in future
  const { limit, offset } = req.query;
  
  if (limit && (isNaN(limit) || limit < 1 || limit > 1000)) {
    return res.status(400).json({ 
      error: true, 
      message: 'Invalid limit parameter. Must be between 1 and 1000.' 
    });
  }
  
  if (offset && (isNaN(offset) || offset < 0)) {
    return res.status(400).json({ 
      error: true, 
      message: 'Invalid offset parameter. Must be >= 0.' 
    });
  }
  
  next();
}

