import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { appOrigin, authResponse, cookieNames, djangoRequest, readPackedCookie, renewDjangoSession, setSession } from "./auth-session";

type ActionOptions = Omit<NonNullable<Parameters<typeof djangoRequest>[1]>, "access">;
type ActionFailure = { error: string; data?: never; csv?: never };

async function authenticatedResponse(path: string, options: ActionOptions) {
  const store = await cookies();
  const access = store.get(cookieNames.access)?.value;
  if (access) {
    const response = await djangoRequest(path, { ...options, access });
    if (response.status !== 401) return response;
  }

  const refresh = readPackedCookie(store.get(cookieNames.refresh)?.value);
  if (!refresh) return null;
  if ((await headers()).get("origin") !== appOrigin) return new Response(null, { status: 403 });
  const renewal = await renewDjangoSession(refresh.value);
  if (renewal.status === 401 || renewal.status === 403) return null;
  if (!renewal.ok) return renewal;

  const tokens: { access?: unknown; refresh?: unknown } = await renewal.json();
  if (typeof tokens.access !== "string" || typeof tokens.refresh !== "string") {
    return new Response(null, { status: 503 });
  }
  const session = authResponse({});
  setSession(session, tokens.access, tokens.refresh);
  for (const cookie of session.cookies.getAll()) store.set(cookie);
  return djangoRequest(path, { ...options, access: tokens.access });
}

// Server actions can rotate HttpOnly cookies and retry a rejected request in the same round trip.
export async function authenticatedAction<T>(
  path: string, options: ActionOptions, failure: string, handle: (response: Response) => T | Promise<T>,
): Promise<T | ActionFailure> {
  try {
    const response = await authenticatedResponse(path, options);
    if (response && response.status !== 401) return await handle(response);
  } catch {
    return { error: failure };
  }
  redirect("/sign-in");
}
