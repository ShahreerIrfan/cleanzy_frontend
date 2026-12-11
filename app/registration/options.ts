import { djangoRequest } from "../auth-session";

export async function registrationOptions() {
  try {
    const response = await djangoRequest("/api/register/");
    if (response.ok) {
      const data = await response.json();
      if (typeof data.phone_verification_required === "boolean") return { phone: data.phone_verification_required };
    }
  } catch {
    // The caller can show its own availability state.
  }
  return null;
}
