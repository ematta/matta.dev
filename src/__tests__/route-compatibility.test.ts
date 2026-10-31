import { describe, expect, it } from "vitest";
import { unstable_doesMiddlewareMatch } from "next/experimental/testing/server";
import { config } from "@/proxy";

describe("route compatibility", () => {
  it("does not intercept removed interview routes or other apps", () => {
    expect(unstable_doesMiddlewareMatch({ config, url: "/cv/interviews/example" })).toBe(false);
    for (const url of ["/", "/cv", "/talk", "/mindmap"]) {
      expect(unstable_doesMiddlewareMatch({ config, url })).toBe(false);
    }
  });
});
