"use client";

import { copy } from "./copy";

const ID_KEY = "farshore.sailor";
const TZ_KEY = "farshore.tz";

export function sailorId(): string {
  let id = localStorage.getItem(ID_KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(ID_KEY, id);
  }
  return id;
}

export function sailorTz(): string {
  return localStorage.getItem(TZ_KEY) ?? Intl.DateTimeFormat().resolvedOptions().timeZone;
}

export function setSailorTz(tz: string) {
  localStorage.setItem(TZ_KEY, tz);
}

export class ApiError extends Error {
  constructor(public status: number, public code: string, message: string) {
    super(message);
  }
}

export async function api<T>(path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  const res = await fetch(path, {
    method: init.method ?? "GET",
    headers: {
      "content-type": "application/json",
      "x-sailor-id": sailorId(),
      "x-sailor-tz": sailorTz(),
    },
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
    cache: "no-store",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, data.error ?? "error", data.message ?? copy.errors.generic);
  return data as T;
}

export type City = { tz: string; ko: string; en: string; country: string; lat: number; lng: number };

export type Hop = { city: string; country: string; lat: number; lng: number; action: string | null; note: string | null; read_at: string };
export type Reply = { id: string; author_kind: "human" | "lighthouse"; city: string | null; body: string; arrives_at: string; seen: boolean };
export type MyBottle = {
  id: string;
  body: string;
  origin_city: string;
  origin_lat: number;
  origin_lng: number;
  status: "drifting" | "held" | "retired";
  retired_reason: string | null;
  hop_count: number;
  created_at: string;
  hops: Hop[];
  replies: Reply[];
};
export type FoundBottle = {
  id: string;
  body: string;
  origin_city: string;
  origin_country: string;
  created_at: string;
  hop_count: number;
  trail: { city: string; note: string | null; action: string | null }[];
};
export type Arc = { from_lat: number; from_lng: number; to_lat: number; to_lng: number; from_city: string; to_city: string };

export function timeAgo(iso: string): string {
  const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return copy.ago.now;
  if (s < 3600) return copy.ago.min(Math.floor(s / 60));
  if (s < 86400) return copy.ago.hour(Math.floor(s / 3600));
  return copy.ago.day(Math.floor(s / 86400));
}

export function errorText(e: unknown) {
  return e instanceof ApiError ? e.message : copy.errors.generic;
}
