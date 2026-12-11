"use server";

import { cookies, headers } from "next/headers";
import { appOrigin, cookieNames, djangoRequest } from "../auth-session";
import type { AvailabilitySchedule, Booking, BookingHistory, BookingMessage, BookingQueue, Package, Quote } from "./types";

type Result<T> = { data: T; error?: never } | { error: string; data?: never };

async function request<T>(path: string, body?: Record<string, unknown>, method?: "POST" | "PATCH"): Promise<Result<T>> {
  if (body && (await headers()).get("origin") !== appOrigin) return { error: "Request origin is not allowed." };
  if (body && Buffer.byteLength(JSON.stringify(body)) > 10_239) return { error: "This request is too large." };
  const access = (await cookies()).get(cookieNames.access)?.value;
  if (!access) return { error: "Your session expired. Reload the page to continue." };
  try {
    const response = await djangoRequest(path, { body, access, method });
    if (response.ok) return { data: await response.json() as T };
    if (response.status === 401) return { error: "Your session expired. Reload the page to continue." };
    if (response.status === 403) return { error: "Your role cannot perform this action." };
    if (response.status === 409) return { error: "The booking or provider has changed. Refresh and try again." };
    if (response.status === 400) return { error: "Check the booking details, dates, required fields or pricing and try again." };
    if (response.status === 404) return { error: "This record is no longer available." };
  } catch {
    return { error: "The booking service is temporarily unavailable." };
  }
  return { error: "This request could not be completed." };
}

export async function quoteBooking(body: Record<string, unknown>) {
  return request<Quote>("/api/bookings/quote/", body);
}
export async function submitBooking(body: Record<string, unknown>) {
  return request<Booking>("/api/bookings/", body);
}
export async function refreshBookings() {
  return request<Booking[]>("/api/bookings/");
}
export async function refreshBookingQueue(filters: Record<string, string>) {
  return request<BookingQueue>(`/api/admin/bookings/?${new URLSearchParams(filters)}`);
}
export async function bookingHistory(id: string) {
  if (typeof id !== "string" || !/^[a-f0-9-]{36}$/i.test(id)) return { error: "Invalid booking." };
  return request<BookingHistory>(`/api/admin/bookings/${id}/history/`);
}
export async function refreshBookingDetails(id: string) {
  if (typeof id !== "string" || !/^[a-f0-9-]{36}$/i.test(id)) return { error: "Invalid booking." };
  return request<Booking>(`/api/admin/bookings/${id}/`);
}
export async function bookingPackages() {
  return request<Package[]>("/api/booking-catalog/");
}
export async function bookingMessages(id: string) {
  if (typeof id !== "string" || !/^[a-f0-9-]{36}$/i.test(id)) return { error: "Invalid booking." };
  return request<BookingMessage[]>(`/api/admin/bookings/${id}/messages/`);
}
export async function bookingInbox(markRead = false) {
  return request<BookingMessage[]>("/api/bookings/inbox/", markRead ? { read_all: true } : undefined);
}
export async function replyToBookingMessage(id: number, body: string) {
  return request<BookingMessage[]>("/api/bookings/inbox/", { reply_to: id, body });
}
export async function saveAvailabilityWindows(windows: AvailabilitySchedule["windows"]) {
  return request<AvailabilitySchedule>("/api/provider/availability/windows/", { windows });
}
export async function setAvailability(online: boolean) {
  return request<{ online: boolean; notifications: boolean }>("/api/provider/availability/", { online });
}
export async function updateBooking(id: string, body: Record<string, unknown>) {
  if (typeof id !== "string" || !/^[a-f0-9-]{36}$/i.test(id)) return { error: "Invalid booking." };
  return request<Booking>(`/api/bookings/${id}/action/`, body);
}
export async function saveVariant(id: number | null, body: Record<string, unknown>) {
  if (id !== null && (!Number.isSafeInteger(id) || id < 1)) return { error: "Invalid package." };
  return request(`/api/admin/variants/${id === null ? "" : id + "/"}`, body, id === null ? "POST" : "PATCH");
}
export async function saveProvider(id: number, body: Record<string, unknown>) {
  if (!Number.isSafeInteger(id) || id < 1) return { error: "Invalid provider." };
  return request(`/api/admin/providers/${id}/`, body);
}
