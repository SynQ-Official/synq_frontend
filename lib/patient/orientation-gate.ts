import { ROUTES } from "@/lib/config/routes";

/**
 * Dashboard routes an unfinished orientation must never block: the check-in and the safety plan (in settings).
 * Crisis Mode and SOS are overlays (CrisisHost), so they are never held behind a redirect either.
 */
const ORIENTATION_EXEMPT_ROUTES = [ROUTES.checkIn, `${ROUTES.dashboard}/settings`];

/**
 * Whether a patient with no orientation and no track is sent to /orientation on this route. An unverified account
 * never is: Mira refuses it (EMAIL_NOT_VERIFIED), so the orientation could never finish.
 */
export function orientationBlocksRoute(pathname: string | null | undefined, isEmailVerified: boolean | undefined): boolean {
  if (isEmailVerified === false) return false;
  if (!pathname?.startsWith(ROUTES.dashboard)) return false;
  return !ORIENTATION_EXEMPT_ROUTES.some((route) => pathname === route || pathname.startsWith(`${route}/`));
}
