import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe("SITE_URL", () => {
  it("uses NEXT_PUBLIC_SITE_URL when set", async () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://hone-three.vercel.app/");
    vi.stubEnv("VERCEL_ENV", "production");
    vi.stubEnv("VERCEL_PROJECT_PRODUCTION_URL", "ignored.example");
    const { SITE_URL } = await import("@/lib/site");
    expect(SITE_URL).toBe("https://hone-three.vercel.app");
  });

  it("uses the Vercel production host when the public env is missing", async () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");
    vi.stubEnv("VERCEL_ENV", "production");
    vi.stubEnv("VERCEL_PROJECT_PRODUCTION_URL", "hone-three.vercel.app");
    const { SITE_URL } = await import("@/lib/site");
    expect(SITE_URL).toBe("https://hone-three.vercel.app");
  });

  it("uses VERCEL_URL on preview deploys", async () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");
    vi.stubEnv("VERCEL_ENV", "preview");
    vi.stubEnv("VERCEL_URL", "hone-git-fix-site-url.vercel.app");
    const { SITE_URL } = await import("@/lib/site");
    expect(SITE_URL).toBe("https://hone-git-fix-site-url.vercel.app");
  });
});
