export const CITIES = [
    "Berlin",
    "Munich",
    "Hamburg",
    "Frankfurt",
    "Cologne",
    "Stuttgart"
];

// Формат Mapbox / GeoJSON: [longitude (долгота), latitude (широта)]
export const CITY_COORDINATES: Record<string, [number, number]> = {
    Berlin: [13.405, 52.52],
    Munich: [11.582, 48.1351],
    Hamburg: [9.9937, 53.5511],
    Frankfurt: [8.6821, 50.1109],
    Cologne: [6.9603, 50.9375],
    Stuttgart: [9.1829, 48.7758],
};
