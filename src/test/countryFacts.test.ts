import { describe, expect, it } from "vitest";
import snapshot from "@/data/countries.json";
import { filterCountries } from "@/lib/countryFacts";
describe("country facts", () => {
  it("finds Burundi and its documented area", () => {
    const result = filterCountries(snapshot.countries, "Burundi", "Africa", "name", "fr");
    expect(result).toHaveLength(1);
    expect(result[0].area).toBe(27834);
  });
  it("filters regions before sorting", () => {
    const result = filterCountries(snapshot.countries, "", "Africa", "area", "fr");
    expect(result.every(country => country.region === "Africa")).toBe(true);
    expect(result[0].code).toBe("DZA");
    expect(filterCountries(snapshot.countries, "Burundi", "Europe", "name", "fr")).toHaveLength(0);
  });
});