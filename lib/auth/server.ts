import { createHmac } from "node:crypto"
import { createNeonAuth } from "@neondatabase/auth/next/server"

const baseUrl = process.env.NEON_AUTH_BASE_URL
const configuredCookieSecret = process.env.NEON_AUTH_COOKIE_SECRET?.trim()
const databaseUrl = process.env.DATABASE_URL

// Keep cookies stable across instances while deriving a separate key from the database credential.
const cookieSecret =
  configuredCookieSecret && configuredCookieSecret.length >= 32
    ? configuredCookieSecret
    : databaseUrl
      ? createHmac("sha256", databaseUrl).update("neon-auth-cookie-secret-v1").digest("base64url")
      : undefined

if (!baseUrl) {
  throw new Error("Neon Auth requires NEON_AUTH_BASE_URL.")
}

if (!cookieSecret) {
  throw new Error("Neon Auth requires a valid NEON_AUTH_COOKIE_SECRET or DATABASE_URL.")
}

export const auth = createNeonAuth({
  baseUrl,
  cookies: {
    secret: cookieSecret,
    ...(process.env.NODE_ENV === "development" ? { sameSite: "none" as const } : {}),
  },
})
