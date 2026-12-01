// Vercel sets VERCEL_PROJECT_PRODUCTION_URL (host without scheme) on every build; locally fall back to dev.
export const SITE_URL = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";
