"use server";

import { cookies, headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { appOrigin, cookieNames, djangoRequest } from "../../auth-session";
import type { Resource } from "./types";

export async function saveCatalogItem(resource: Resource, id: number | null, payload: Record<string, unknown>, image?: File) {
  if ((await headers()).get("origin") !== appOrigin) return { error: "Request origin is not allowed." };
  const access = (await cookies()).get(cookieNames.access)?.value;
  if (!access) return { error: "Your session has expired. Reload this page to continue." };

  if (!["services", "add-ons", "service-categories"].includes(resource) || (id !== null && (!Number.isSafeInteger(id) || id < 1))) {
    return { error: "Invalid catalog item." };
  }
  if (Buffer.byteLength(JSON.stringify(payload)) > 10_239) return { error: "The catalog update is too large." };

  if (image && (resource !== "services" || image.size > 4 * 1024 * 1024)) {
    return { error: "Choose a service image up to 4 MB." };
  }
  const form = image ? new FormData() : undefined;
  if (form && image) {
    form.set("payload", JSON.stringify(payload));
    form.set("image", image);
  }
  try {
    const response = await djangoRequest(`/api/admin/${resource}/${id === null ? "" : id + "/"}`, {
      access, body: form ? undefined : payload, form, method: id === null ? "POST" : "PATCH",
    });
    if (response.status === 401) return { error: "Your session has expired. Reload this page to continue." };
    if (response.status === 403) return { error: "Your role cannot edit the catalog." };
    if (response.status === 413) return { error: "The image or service details are too large." };
    if (response.status === 400) return { error: "Check the fields and use a valid JPEG, PNG or WebP image if uploading a cover." };
    if (!response.ok) return { error: "The catalog item could not be saved. Try again." };
  } catch {
    return { error: "The catalog is temporarily unavailable. Try again." };
  }

  revalidatePath("/dashboard/services");
  revalidatePath("/dashboard/services/categories");
  revalidatePath("/dashboard/services/add-ons");
  return {};
}
