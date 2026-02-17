// Security middleware

export function securityHeaders(req, res, next) {
  // Security headers
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  
  // Only set HSTS in production
  if (process.env.NODE_ENV === 'production') {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  
  // Content Security Policy (adjust for your needs)
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline';"
  );
  
  next();
}

// Rate limiting (simple in-memory implementation)
const requestCounts = new Map();
const RATE_LIMIT_WINDOW = 15 * 60 * 1000; // 15 minutes
const RATE_LIMIT_MAX_REQUESTS = 100; // 100 requests per window

export function rateLimiter(req, res, next) {
  const clientId = req.ip || req.connection.remoteAddress;
  const now = Date.now();
  
  // Clean up old entries
  if (requestCounts.has(clientId)) {
    const { count, resetTime } = requestCounts.get(clientId);
    if (now > resetTime) {
      requestCounts.delete(clientId);
    }
  }
  
  // Check rate limit
  if (requestCounts.has(clientId)) {
    const { count, resetTime } = requestCounts.get(clientId);
    if (count >= RATE_LIMIT_MAX_REQUESTS) {
      return res.status(429).json({
        error: true,
        message: 'Too many requests. Please try again later.',
        retryAfter: Math.ceil((resetTime - now) / 1000)
      });
    }
    requestCounts.set(clientId, { count: count + 1, resetTime });
  } else {
    requestCounts.set(clientId, { count: 1, resetTime: now + RATE_LIMIT_WINDOW });
  }
  
  next();
}

