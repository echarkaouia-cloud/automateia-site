import { describe, it, expect } from "vitest";
import { parseSearchCriteria } from "../src/core/parsing/parseSearchCriteria.js";

describe("parseSearchCriteria", () => {
  it("extracts make, model, year range, price ceiling, mileage cap", () => {
    const { criteria } = parseSearchCriteria(
      "Audi Q5 diesel 2020-2022 moins de 28 000 €, moins de 120 000 km, France + Allemagne + Suisse",
    );
    expect(criteria.make).toBe("audi");
    expect(criteria.model?.toLowerCase()).toContain("q5");
    expect(criteria.fuelType).toBe("diesel");
    expect(criteria.minYear).toBe(2020);
    expect(criteria.maxYear).toBe(2022);
    expect(criteria.maxPrice).toBe(28_000);
    expect(criteria.maxMileageKm).toBe(120_000);
    expect(criteria.countries).toEqual(expect.arrayContaining(["FR", "DE", "CH"]));
  });

  it("detects automatic gearbox and pro seller", () => {
    const { criteria } = parseSearchCriteria(
      "BMW X3 essence automatique, vendeur pro uniquement, max 35k, 2019+",
    );
    expect(criteria.transmission).toBe("automatic");
    expect(criteria.fuelType).toBe("petrol");
    expect(criteria.sellerType).toBe("professional");
    expect(criteria.maxPrice).toBe(35_000);
    expect(criteria.minYear).toBe(2019);
  });

  it("validates a structured criteria input directly", () => {
    const { criteria } = parseSearchCriteria({
      make: "Peugeot",
      model: "308 SW",
      maxPrice: 18_000,
      currency: "EUR",
      fuelType: "any",
      transmission: "any",
      sellerType: "any",
      countries: ["FR"],
      sortPreference: "best_match",
    });
    expect(criteria.make).toBe("Peugeot");
    expect(criteria.maxPrice).toBe(18_000);
  });

  it("throws on empty input", () => {
    expect(() => parseSearchCriteria("")).toThrow();
  });
});
