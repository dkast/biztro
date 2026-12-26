import { describe, expect, it, vi } from "vitest"

const mocks = vi.hoisted(() => ({ init: vi.fn() }))

vi.mock("@sentry/nextjs", () => ({
  init: mocks.init,
  replayIntegration: vi.fn(),
  feedbackIntegration: vi.fn(),
  thirdPartyErrorFilterIntegration: vi.fn(),
  captureRouterTransitionStart: vi.fn()
}))

describe("Sentry data collection", () => {
  it("preserves the restrictive v10 defaults in all runtimes", async () => {
    await import("../../../sentry.server.config")
    await import("../../../sentry.edge.config")
    await import("../../instrumentation-client")

    expect(mocks.init).toHaveBeenCalledTimes(3)
    for (const [options] of mocks.init.mock.calls) {
      expect(options.dataCollection).toEqual({
        userInfo: false,
        cookies: false,
        httpHeaders: {
          request: { deny: ["forwarded", "-ip", "remote-", "via", "-user"] },
          response: { deny: ["forwarded", "-ip", "remote-", "via", "-user"] }
        },
        httpBodies: [],
        urlQueryParams: {
          deny: ["forwarded", "-ip", "remote-", "via", "-user"]
        },
        genAI: { inputs: false, outputs: false },
        databaseQueryData: false,
        graphQL: { document: false, variables: false },
        frameContextLines: 7
      })
    }
  })
})
