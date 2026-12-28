import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";

// Better Auth runs inside the Next.js application.
export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_APP_URL || undefined,
  plugins: [jwtClient()],
});

// Get JWT access token for the Express backend.
export async function getAccessToken(): Promise<string | null> {
  try {
    const result = await authClient.token();
    return result.data?.token ?? null;
  } catch (error) {
    console.error("Failed to retrieve access token:", error);
    return null;
  }
}

// Centralized API request handler.
export async function apiFetch(path: string, init: RequestInit = {}) {
  const token = await getAccessToken();

  const base = process.env.NEXT_PUBLIC_API_URL;

  if (!base) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured.");
  }

  const headers = new Headers(init.headers);

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const normalizedBase = base.replace(/\/$/, "");

  return fetch(`${normalizedBase}${path.startsWith("/") ? path : `/${path}`}`, {
    ...init,
    headers,
    credentials: "include",
    cache: "no-store",
  });
}
