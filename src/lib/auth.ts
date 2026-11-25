import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'jayas-homemade-secret-key-2024';

export function signToken(payload: object): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
}

export function verifyToken(token: string): any {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch {
    return null;
  }
}

export function getAdminFromRequest(request: Request): any {
  const authHeader = request.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const token = authHeader.substring(7);
  return verifyToken(token);
}

export function getCustomerFromRequest(request: Request): any {
  const authHeader = request.headers.get('x-customer-id');
  if (authHeader) {
    return { id: authHeader };
  }
  return null;
}
