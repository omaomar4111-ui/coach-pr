/**
 * Server-side session & tenant authorization helper
 * Derives authenticated user identity from coachpr_session cookie.
 */

export interface ServerSession {
  authenticated: boolean;
  userId: string | null;
  role: 'COACH' | 'ATHLETE' | 'ADMIN' | null;
}

export function getServerSessionFromRequest(request: Request): ServerSession {
  try {
    const cookieHeader = request.headers.get('cookie') || '';
    const match = cookieHeader.match(/(?:^|;\s*)coachpr_session=([^;]+)/);
    if (match && match[1]) {
      const parsed = JSON.parse(decodeURIComponent(match[1]));
      if (parsed?.user?.id) {
        return {
          authenticated: true,
          userId: String(parsed.user.id),
          role: (parsed.user.role as ServerSession['role']) || 'COACH',
        };
      }
    }
  } catch {
    // Invalid cookie JSON
  }

  return {
    authenticated: false,
    userId: null,
    role: null,
  };
}
