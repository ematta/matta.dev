import { describe, expect, it } from "vitest";
import { unstable_doesMiddlewareMatch } from "next/experimental/testing/server";
import nextConfig from "../../next.config";
import { config } from "@/proxy";

describe("route compatibility", () => {
  it("keeps the static applications available at their public routes", async () => {
    const rewrites = await nextConfig.rewrites!();
    expect(rewrites).toEqual(expect.arrayContaining([
      expect.objectContaining({ source: "/mgt6705", destination: "/mgt6705/index.html" }),
    ]));
    expect(rewrites).not.toEqual(expect.arrayContaining([expect.objectContaining({ source: "/mindmap" })]));
  });

  it("protects interview routes without intercepting the other apps", () => {
    expect(unstable_doesMiddlewareMatch({ config, url: "/cv/interviews/example" })).toBe(true);
    for (const url of ["/", "/cv", "/talk", "/mindmap", "/mgt6705"]) {
      expect(unstable_doesMiddlewareMatch({ config, url })).toBe(false);
    }
  });
});
