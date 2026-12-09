import crypto from 'crypto';

function getSessionSecret() {
  return (
    process.env.SESSION_SECRET ||
    process.env.JWT_SECRET ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    'coachpr_dev_ephemeral_secret_do_not_use_in_prod'
  );
}

export function signSessionToken({ userId, role, ttlSeconds = 60 * 60 * 24 * 7 }) {
  const exp = Math.floor(Date.now() / 1000) + ttlSeconds;
  const data = JSON.stringify({ userId, role, exp });
  const encoded = Buffer.from(data, 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', getSessionSecret()).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token) {
  try {
    const parts = token.split('.');
    if (parts.length !== 2) return { authenticated: false, userId: null, role: null };
    const [encoded, sig] = parts;
    const expectedSig = crypto.createHmac('sha256', getSessionSecret()).update(encoded).digest('base64url');

    const sigBuf = Buffer.from(sig, 'utf8');
    const expBuf = Buffer.from(expectedSig, 'utf8');
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return { authenticated: false, userId: null, role: null };
    }

    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (!parsed?.userId || !parsed?.exp || parsed.exp < Math.floor(Date.now() / 1000)) {
      return { authenticated: false, userId: null, role: null };
    }

    return {
      authenticated: true,
      userId: String(parsed.userId),
      role: parsed.role || 'COACH',
      exp: parsed.exp,
    };
  } catch {
    return { authenticated: false, userId: null, role: null };
  }
}
