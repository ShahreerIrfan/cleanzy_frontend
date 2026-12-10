"use server";

import { cookies, headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { appOrigin, cookieNames, djangoRequest } from "../../auth-session";
import type { Resource } from "./types";

export async function saveCatalogItem(resource: Resource, id: number | null, payload: Record<string, unknown>) {
  if ((await headers()).get("origin") !== appOrigin) return { error: "Request origin is not allowed." };
  const access = (await cookies()).get(cookieNames.access)?.value;
  if (!access) return { error: "Your session has expired. Reload this page to continue." };

  if (!["services", "add-ons"].includes(resource) || (id !== null && (!Number.isSafeInteger(id) || id < 1))) {
    return { error: "Invalid catalog item." };
  }
  if (Buffer.byteLength(JSON.stringify(payload)) > 10_239) return { error: "The catalog update is too large." };

  try {
    const response = await djangoRequest(`/api/admin/${resource}/${id === null ? "" : id + "/"}`, {
      access, body: payload, method: id === null ? "POST" : "PATCH",
    });
    if (response.status === 401) return { error: "Your session has expired. Reload this page to continue." };
    if (response.status === 403) return { error: "Your role cannot edit the catalog." };
    if (response.status === 400) return { error: "Check the values, duration range and checklist entries. Each add-on can be attached once." };
    if (!response.ok) return { error: "The catalog item could not be saved. Try again." };
  } catch {
    return { error: "The catalog is temporarily unavailable. Try again." };
  }

  revalidatePath("/dashboard/services");
  return {};
}
