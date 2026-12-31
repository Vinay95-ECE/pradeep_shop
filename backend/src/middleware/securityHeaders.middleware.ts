import { Request, Response, NextFunction } from 'express';

// Additional security headers (beyond helmet)
export default function securityHeaders(req: Request, res: Response, next: NextFunction) {
  // Prevent MIME type sniffing
  res.setHeader('X-Content-Type-Options', 'nosniff');
  // Clickjacking protection
  res.setHeader('X-Frame-Options', 'DENY');
  // Referrer Policy
  res.setHeader('Referrer-Policy', 'no-referrer');
  // XSS protection (deprecated in modern browsers but harmless)
  res.setHeader('X-XSS-Protection', '1; mode=block');
  // Content Security Policy – allow scripts from self and trusted CDNs only
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; script-src 'self' https://cdn.jsdelivr.net; style-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net; img-src 'self' data: https://res.cloudinary.com; connect-src 'self' wss://*"
  );
  next();
}
