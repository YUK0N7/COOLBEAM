// Live conditions for places in Nepal from Open-Meteo (no key). Separate from the demo district model.
import { queryOptions } from "@tanstack/react-query";
import { z } from "zod";

export const NEPAL_PLACES = [
  { name: "Kathmandu", region: "Bagmati", lat: 27.7172, lon: 85.324 },
  { name: "Lalitpur", region: "Bagmati", lat: 27.6644, lon: 85.3188 },
  { name: "Pokhara", region: "Gandaki", lat: 28.2096, lon: 83.9856 },
  { name: "Bharatpur", region: "Bagmati", lat: 27.6833, lon: 84.4333 },
  { name: "Biratnagar", region: "Koshi", lat: 26.4525, lon: 87.2718 },
  { name: "Birgunj", region: "Madhesh", lat: 27.0104, lon: 84.8821 },
  { name: "Butwal", region: "Lumbini", lat: 27.7006, lon: 83.4484 },
  { name: "Nepalgunj", region: "Lumbini", lat: 28.05, lon: 81.6167 },
  { name: "Dharan", region: "Koshi", lat: 26.8125, lon: 87.2833 },
  { name: "Janakpur", region: "Madhesh", lat: 26.7288, lon: 85.9263 },
  { name: "Birendranagar", region: "Karnali", lat: 28.6019, lon: 81.6339 },
  { name: "Dhangadhi", region: "Sudurpashchim", lat: 28.6833, lon: 80.6 },
] as const;

export interface PlaceReading {
  name: string;
  region: string;
  /** Air temperature now, °C. */
  temp: number | null;
  /** Today's mean, high and low air temperature, °C. */
  tempAvg: number | null;
  tempMax: number | null;
  tempMin: number | null;
  aqi: number | null;
  pm25: number | null;
  pm10: number | null;
  uv: number | null;
  humidity: number | null;
  wind: number | null;
  rain: number | null;
  observedAt: string | null;
}

export interface NepalLive {
  ok: boolean;
  places: PlaceReading[];
}

const num = z.number().nullable().optional();
const airSchema = z.array(
  z.object({ current: z.object({ time: z.string(), us_aqi: num, pm2_5: num, pm10: num, uv_index: num }) }),
);
const dayValues = z.array(z.number().nullable()).optional();
const weatherSchema = z.array(
  z.object({
    current: z.object({ temperature_2m: num, relative_humidity_2m: num, wind_speed_10m: num, precipitation: num }),
    daily: z
      .object({ temperature_2m_mean: dayValues, temperature_2m_max: dayValues, temperature_2m_min: dayValues })
      .optional(),
  }),
);

async function fetchNepalLive(): Promise<NepalLive> {
  const lat = NEPAL_PLACES.map((p) => p.lat).join(",");
  const lon = NEPAL_PLACES.map((p) => p.lon).join(",");
  const tz = "timezone=Asia%2FKathmandu";
  try {
    const [airRes, weatherRes] = await Promise.all([
      fetch(`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=us_aqi,pm2_5,pm10,uv_index&${tz}`),
      fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,precipitation&daily=temperature_2m_mean,temperature_2m_max,temperature_2m_min&forecast_days=1&${tz}`),
    ]);
    if (!airRes.ok || !weatherRes.ok) return { ok: false, places: [] };
    const air = airSchema.parse(await airRes.json());
    const weather = weatherSchema.parse(await weatherRes.json());
    const places = NEPAL_PLACES.map((place, index) => {
      const a = air[index]?.current;
      const w = weather[index]?.current;
      const d = weather[index]?.daily;
      return {
        name: place.name,
        region: place.region,
        temp: w?.temperature_2m ?? null,
        tempAvg: d?.temperature_2m_mean?.[0] ?? null,
        tempMax: d?.temperature_2m_max?.[0] ?? null,
        tempMin: d?.temperature_2m_min?.[0] ?? null,
        aqi: a?.us_aqi ?? null,
        pm25: a?.pm2_5 ?? null,
        pm10: a?.pm10 ?? null,
        uv: a?.uv_index ?? null,
        humidity: w?.relative_humidity_2m ?? null,
        wind: w?.wind_speed_10m ?? null,
        rain: w?.precipitation ?? null,
        observedAt: a?.time ?? null,
      };
    });
    return { ok: true, places };
  } catch {
    return { ok: false, places: [] };
  }
}

export const nepalLiveQuery = queryOptions({
  queryKey: ["nepal-live"],
  queryFn: fetchNepalLive,
  staleTime: 60_000,
  refetchInterval: 5 * 60_000,
});

export type AqiBand = "lower" | "moderate" | "higher";

export function aqiBand(aqi: number): { band: AqiBand; label: string } {
  if (aqi <= 50) return { band: "lower", label: "Good" };
  if (aqi <= 100) return { band: "moderate", label: "Moderate" };
  if (aqi <= 150) return { band: "higher", label: "Unhealthy for sensitive groups" };
  if (aqi <= 200) return { band: "higher", label: "Unhealthy" };
  if (aqi <= 300) return { band: "higher", label: "Very unhealthy" };
  return { band: "higher", label: "Hazardous" };
}
