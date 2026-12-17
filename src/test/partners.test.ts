import { describe, expect, it } from "vitest";
import { validatePartner } from "@/lib/partners";

describe("partners", () => {
  it("accepts a named partner with an uploaded logo and no website", () => {
    expect(validatePartner("Partenaire", "https://example.org/logo.png", "")).toBeNull();
  });
  it("accepts a Lovable asset logo and an HTTPS website", () => {
    expect(validatePartner("Partenaire", "/__l5e/assets-v1/logo.png", "https://example.org")).toBeNull();
  });
  it("requires a real name and logo", () => {
    expect(validatePartner("", "https://example.org/logo.png", "")).not.toBeNull();
    expect(validatePartner("Partenaire", "", "")).not.toBeNull();
  });
  it("rejects an unsafe partner website", () => {
    expect(validatePartner("Partenaire", "https://example.org/logo.png", "javascript:alert(1)")).not.toBeNull();
  });
});
