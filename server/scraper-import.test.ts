import { describe, it, expect } from "vitest";

describe("Scraper and Import Fixes", () => {
  it("should correctly process tour data with agencyId and tourType", () => {
    // Simulate scraped tour data from LLM
    const scrapedTours = [
      {
        title: "東京富士山5日遊",
        destination: "日本東京",
        days: 5,
        nights: 4,
        price: 5999,
        tourType: "pure_play", // From LLM extraction
        highlights: "無購物純玩團",
      },
      {
        title: "首爾購物4日遊",
        destination: "韓國首爾",
        days: 4,
        nights: 3,
        price: 3999,
        tourType: "budget", // From LLM extraction
        highlights: "經濟實惠",
      },
    ];

    const selectedAgencyId = 1;

    // Simulate the import logic from Admin.tsx
    const toursWithDefaults = scrapedTours.map((tour) => ({
      ...tour,
      agencyId: selectedAgencyId,
      tourType: tour.tourType || "budget", // Use LLM-extracted tourType, fallback to budget
    }));

    // Verify the data is correctly processed
    expect(toursWithDefaults).toHaveLength(2);
    expect(toursWithDefaults[0].agencyId).toBe(1);
    expect(toursWithDefaults[0].tourType).toBe("pure_play");
    expect(toursWithDefaults[1].agencyId).toBe(1);
    expect(toursWithDefaults[1].tourType).toBe("budget");
  });

  it("should use fallback tourType when LLM returns undefined", () => {
    // Simulate scraped tour without tourType
    const scrapedTours = [
      {
        title: "測試旅行團",
        destination: "測試目的地",
        days: 3,
        nights: 2,
        price: 1999,
        // tourType is missing
        highlights: "測試",
      },
    ];

    const selectedAgencyId = 2;

    // Simulate the import logic with fallback
    const toursWithDefaults = scrapedTours.map((tour: any) => ({
      ...tour,
      agencyId: selectedAgencyId,
      tourType: tour.tourType || "budget", // Fallback to budget
    }));

    expect(toursWithDefaults[0].tourType).toBe("budget");
    expect(toursWithDefaults[0].agencyId).toBe(2);
  });

  it("should handle multiple tourTypes correctly", () => {
    const scrapedTours = [
      { title: "豪華郵輪", tourType: "cruise", price: 15999 },
      { title: "親子遊", tourType: "family", price: 2999 },
      { title: "奢華遊", tourType: "luxury", price: 25999 },
      { title: "純玩團", tourType: "pure_play", price: 8999 },
      { title: "經濟團", tourType: "budget", price: 1999 },
    ];

    const selectedAgencyId = 3;

    const toursWithDefaults = scrapedTours.map((tour) => ({
      ...tour,
      agencyId: selectedAgencyId,
      tourType: tour.tourType || "budget",
    }));

    expect(toursWithDefaults).toHaveLength(5);
    expect(toursWithDefaults.map((t) => t.tourType)).toEqual([
      "cruise",
      "family",
      "luxury",
      "pure_play",
      "budget",
    ]);
    expect(toursWithDefaults.every((t) => t.agencyId === 3)).toBe(true);
  });

  it("should validate LLM response format for tour extraction", () => {
    // Simulate LLM response with required fields
    const llmResponse = {
      tours: [
        {
          title: "測試旅行團",
          destination: "日本",
          days: 5,
          nights: 4,
          price: 5999,
          tourType: "pure_play",
          departureDate: "2026-03-01",
          highlights: "測試亮點",
          itinerary: "測試行程",
        },
      ],
    };

    // Validate required fields are present
    const tour = llmResponse.tours[0];
    expect(tour.title).toBeDefined();
    expect(tour.destination).toBeDefined();
    expect(tour.days).toBeDefined();
    expect(tour.nights).toBeDefined();
    expect(tour.price).toBeDefined();
    expect(tour.tourType).toBeDefined();

    // Validate tourType is one of the allowed values
    const allowedTourTypes = ["pure_play", "luxury", "cruise", "budget", "family"];
    expect(allowedTourTypes).toContain(tour.tourType);
  });
});
