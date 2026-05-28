import { useState, useEffect } from "react";
import {
  Sun, Cloud, CloudRain, CloudSnow, CloudLightning,
  Wind, Thermometer, CheckCircle, XCircle, MapPin, Loader2
} from "lucide-react";

type WeatherState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ok"; data: WeatherData };

type WeatherData = {
  tempC: number;
  tempF: number;
  windKph: number;
  code: number;
  condition: string;
  safe: boolean;
  reason: string;
};

function wmoCondition(code: number): string {
  if (code === 0) return "Clear skies";
  if (code <= 3) return "Partly cloudy";
  if (code <= 48) return "Foggy";
  if (code <= 55) return "Light drizzle";
  if (code <= 65) return "Rainy";
  if (code <= 67) return "Freezing rain";
  if (code <= 75) return "Snowy";
  if (code === 77) return "Snow grains";
  if (code <= 82) return "Rain showers";
  if (code <= 86) return "Snow showers";
  if (code <= 99) return "Thunderstorm";
  return "Unknown";
}

function wmoIcon(code: number, className: string) {
  if (code === 0 || code === 1) return <Sun className={className} />;
  if (code <= 3) return <Cloud className={className} />;
  if (code <= 55) return <CloudRain className={className} />;
  if (code <= 77) return <CloudSnow className={className} />;
  if (code <= 82) return <CloudRain className={className} />;
  if (code <= 86) return <CloudSnow className={className} />;
  return <CloudLightning className={className} />;
}

function assessSafety(data: { tempC: number; windKph: number; code: number }): { safe: boolean; reason: string } {
  const { tempC, windKph, code } = data;
  const dangerous = [65, 66, 67, 73, 75, 77, 82, 85, 86, 95, 96, 99];
  const moderate = [61, 63, 71, 80, 81];

  if (tempC <= 0)   return { safe: false, reason: "Temperature is freezing — risk of falls on ice." };
  if (tempC >= 32)  return { safe: false, reason: "Extreme heat — risk of heat stroke outside." };
  if (tempC <= 5)   return { safe: false, reason: "Very cold — please dress very warmly or stay in." };
  if (tempC >= 28)  return { safe: false, reason: "Very hot — avoid prolonged time outside." };
  if (windKph >= 50) return { safe: false, reason: "High winds — difficult and unsafe outdoors." };
  if (dangerous.some(c => c === code)) return { safe: false, reason: "Severe weather — stay indoors today." };
  if (moderate.some(c => c === code)) return { safe: false, reason: "Rain or snow — better to stay in if possible." };
  if (windKph >= 35) return { safe: false, reason: "Strong winds — take care if going outside." };
  return { safe: true, reason: "Conditions look good for a short walk outside." };
}

export function WeatherCard() {
  const [weather, setWeather] = useState<WeatherState>({ status: "idle" });

  useEffect(() => {
    if (!navigator.geolocation) {
      setWeather({ status: "error", message: "Location not available on this device." });
      return;
    }

    setWeather({ status: "loading" });

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords;
          const url =
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}` +
            `&current_weather=true&wind_speed_unit=kmh`;

          const res = await fetch(url);
          if (!res.ok) throw new Error("Weather fetch failed");
          const json = await res.json();

          const cw = json.current_weather;
          const tempC = Math.round(cw.temperature);
          const tempF = Math.round(tempC * 9 / 5 + 32);
          const windKph = Math.round(cw.windspeed);
          const code = cw.weathercode;

          const { safe, reason } = assessSafety({ tempC, windKph, code });

          setWeather({
            status: "ok",
            data: {
              tempC, tempF, windKph, code,
              condition: wmoCondition(code),
              safe, reason,
            },
          });
        } catch {
          setWeather({ status: "error", message: "Could not load weather. Check your connection." });
        }
      },
      () => {
        setWeather({ status: "error", message: "Location access denied. Enable location to see weather." });
      },
      { timeout: 10000 }
    );
  }, []);

  if (weather.status === "idle" || weather.status === "loading") {
    return (
      <div className="mt-6 bg-white rounded-3xl p-5 border-2 border-border/60 shadow-sm flex items-center gap-4">
        <Loader2 size={36} className="text-primary animate-spin shrink-0" />
        <div>
          <p className="text-[20px] font-bold text-primary">Loading weather…</p>
          <p className="text-[17px] text-muted-foreground font-medium">Checking if it's safe to go outside.</p>
        </div>
      </div>
    );
  }

  if (weather.status === "error") {
    return (
      <div className="mt-6 bg-muted/40 rounded-3xl p-5 border-2 border-border/60 shadow-sm flex items-center gap-4">
        <MapPin size={36} className="text-muted-foreground shrink-0" />
        <p className="text-[19px] font-medium text-muted-foreground">{weather.message}</p>
      </div>
    );
  }

  const { data } = weather;

  return (
    <div
      data-testid="card-weather"
      className={`mt-6 rounded-3xl border-2 shadow-sm overflow-hidden ${data.safe ? "bg-gradient-to-br from-emerald-50 to-teal-50 border-emerald-200" : "bg-gradient-to-br from-amber-50 to-orange-50 border-amber-200"}`}
    >
      {/* Safety Banner */}
      <div className={`flex items-center gap-3 px-5 py-4 ${data.safe ? "bg-emerald-500" : "bg-amber-500"}`}>
        {data.safe
          ? <CheckCircle size={28} className="text-white shrink-0" strokeWidth={2.5} />
          : <XCircle size={28} className="text-white shrink-0" strokeWidth={2.5} />}
        <span className="text-[20px] font-black text-white">
          {data.safe ? "Safe to go outside" : "Stay inside today"}
        </span>
      </div>

      {/* Details */}
      <div className="px-5 py-4 flex items-center gap-4">
        <div className={`shrink-0 ${data.safe ? "text-emerald-600" : "text-amber-600"}`}>
          {wmoIcon(data.code, "w-14 h-14")}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-baseline gap-2 flex-wrap">
            <span className="text-[32px] font-black text-primary">{data.tempF}&deg;F</span>
            <span className="text-[20px] font-medium text-muted-foreground">/ {data.tempC}&deg;C</span>
          </div>
          <p className="text-[19px] font-semibold text-primary/80">{data.condition}</p>
          <div className="flex items-center gap-1.5 mt-1 text-muted-foreground">
            <Wind size={16} />
            <span className="text-[17px] font-medium">{data.windKph} km/h wind</span>
          </div>
        </div>
      </div>

      {/* Reason */}
      <div className={`px-5 pb-4`}>
        <p className={`text-[18px] font-semibold leading-snug ${data.safe ? "text-emerald-800" : "text-amber-900"}`}>
          {data.reason}
        </p>
      </div>
    </div>
  );
}
