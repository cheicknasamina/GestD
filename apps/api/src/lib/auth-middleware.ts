import { verifyToken, TokenPayload } from './jwt';

/**
 * Extracts and cryptographically verifies the JWT bearer token from the request headers.
 * Returns decoded payload if signature matches, or null if unauthenticated.
 */
export async function getAuthUser(request: Request): Promise<TokenPayload | null> {
  try {
    const authHeader = request.headers.get('Authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return null;
    }
    const token = authHeader.split(' ')[1];
    return await verifyToken(token);
  } catch (error) {
    console.error('Auth middleware token extraction error:', error);
    return null;
  }
}
