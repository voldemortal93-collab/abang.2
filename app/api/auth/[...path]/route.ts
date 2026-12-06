import { auth } from "@/lib/auth/server"

const handlers = auth.handler()

type RouteContext = Parameters<typeof handlers.POST>[1]

// The v0 preview is served from a proxy origin that Neon Auth does not trust,
// so in development present the trusted local origin upstream instead.
const DEV_ORIGIN = `http://localhost:${process.env.PORT ?? 3000}`

async function withTrustedDevOrigin(request: Request) {
  if (process.env.NODE_ENV !== "development") return request

  const headers = new Headers(request.headers)
  headers.set("origin", DEV_ORIGIN)
  headers.delete("referer")

  const hasBody = request.method !== "GET" && request.method !== "HEAD"
  return new Request(request.url, {
    method: request.method,
    headers,
    body: hasBody ? await request.arrayBuffer() : undefined,
  })
}

function wrap(handler: typeof handlers.POST) {
  return async (request: Request, context: RouteContext) =>
    handler((await withTrustedDevOrigin(request)) as Parameters<typeof handler>[0], context)
}

export const GET = wrap(handlers.GET)
export const POST = wrap(handlers.POST)
export const PUT = wrap(handlers.PUT)
export const DELETE = wrap(handlers.DELETE)
export const PATCH = wrap(handlers.PATCH)
