/** Google OAuth je uključen samo ako su oba env ključa postavljena (isto kao u lib/auth/config.ts). */
export function isGoogleAuthConfigured(): boolean {
  return !!(
    process.env.GOOGLE_CLIENT_ID?.trim() && process.env.GOOGLE_CLIENT_SECRET?.trim()
  );
}
