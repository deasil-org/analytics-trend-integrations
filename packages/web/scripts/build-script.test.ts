import { describe, expect, it } from "vitest";
import { buildAppBundle, buildScript } from "./build-script.mjs";

// Narrowly typed, as version.test.ts does, because this package carries no
// Node types: it ships inside customers' pages and stays dependency-light.
type Crypto = { createHash(algorithm: string): { update(data: Uint8Array): { digest(encoding: "base64"): string } } };
const NODE_CRYPTO = "node:crypto";
type Zlib = { gzipSync(data: Uint8Array, options: { level: number }): Uint8Array };
const NODE_ZLIB = "node:zlib";
const gzipped = async (bytes: Uint8Array) => ((await import(NODE_ZLIB)) as Zlib).gzipSync(bytes, { level: 9 }).length;

// The README, the docs and llms.txt say the script tag is about 4 KB gzipped
// and the package under 4 KB bundled. Past these, the wording changes too.
describe("the size the docs give", () => {
  it("keeps the script tag at about 4 KB gzipped", async () => {
    expect(await gzipped(await buildScript())).toBeLessThanOrEqual(4.5 * 1024);
  });

  it("keeps init and track under 4 KB gzipped when an app bundles them", async () => {
    expect(await gzipped(await buildAppBundle())).toBeLessThan(4 * 1024);
  });
});

describe("the script-tag build", () => {
  // The docs publish this file's integrity hash, so the same source has to
  // give the same bytes every time.
  it("gives the same bytes twice", async () => {
    const { createHash } = (await import(NODE_CRYPTO)) as Crypto;
    const [a, b] = await Promise.all([buildScript(), buildScript()]);
    expect(createHash("sha384").update(a).digest("base64")).toBe(createHash("sha384").update(b).digest("base64"));
  });

  it("is one self-contained file that names its version and starts itself", async () => {
    const text = new TextDecoder().decode(await buildScript());
    expect(text).toMatch(/^\/\*! @analyticstrend\/web \d+\.\d+\.\d+ \| MIT \*\//);
    expect(text).not.toMatch(/\bimport\s*\(|\brequire\(/);
    expect(text).toContain("currentScript");
  });
});
