import { describe, expect, it } from "vitest";
import { editablePages, expandContent, flattenContent, isEditableContent } from "@/lib/pageContent";

describe("page content boundaries", () => {
  it("excludes internal programs from editable public pages", () => {
    expect(editablePages.some(page => page.path.includes("programmes"))).toBe(false);
    expect(isEditableContent("fr", "programs.title")).toBe(false);
  });
  it("allows seven configured languages only", () => {
    for (const language of ["en", "fr", "sw", "de", "es", "it", "ja"]) expect(isEditableContent(language, "services.title")).toBe(true);
    expect(isEditableContent("pt", "services.title")).toBe(false);
  });
  it("does not accept privileged dashboard or authentication keys", () => {
    expect(isEditableContent("fr", "dashboard.adminRole")).toBe(false);
    expect(isEditableContent("fr", "login.title")).toBe(false);
  });
  it("roundtrips nested values and preserves interpolation", () => {
    const content = { resources: { desc: "{{count}} sites", cat: { design: "Design" } } };
    expect(expandContent(flattenContent(content))).toEqual(content);
  });
});