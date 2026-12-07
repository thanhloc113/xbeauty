
"use client";

import { useEffect, useState } from "react";

// ==========================================
// 1. DANH SÁCH ĐỊA ĐIỂM
// ==========================================

const CITIES = [
  // QUẢNG NINH
  { id: "tra-co", name: "Trà Cổ", latitude: 21.5, longitude: 108.0 },
  { id: "bai-chay", name: "Bãi Cháy", latitude: 20.956, longitude: 107.045 },
  { id: "tuan-chau", name: "Tuần Châu", latitude: 20.92, longitude: 106.99 },
  { id: "co-to", name: "Cô Tô", latitude: 20.9833, longitude: 107.7667 },
  { id: "quan-lan", name: "Quan Lạn", latitude: 21.08, longitude: 107.56 },
  { id: "minh-chau", name: "Minh Châu", latitude: 21.1, longitude: 107.57 },

  // HẢI PHÒNG
  { id: "cat-ba", name: "Cát Bà", latitude: 20.7278, longitude: 107.0482 },
  { id: "do-son", name: "Đồ Sơn", latitude: 20.71, longitude: 106.79 },

  // THÁI BÌNH - NAM ĐỊNH CŨ
  { id: "con-den", name: "Cồn Đen", latitude: 20.48, longitude: 106.6 },
  { id: "thinh-long", name: "Thịnh Long", latitude: 20.03, longitude: 106.25 },
  { id: "quat-lam", name: "Quất Lâm", latitude: 20.1, longitude: 106.35 },

  // THANH HÓA
  { id: "sam-son", name: "Sầm Sơn", latitude: 19.7333, longitude: 105.9 },
  { id: "hai-tien", name: "Hải Tiến", latitude: 19.9, longitude: 105.9 },
  { id: "hai-hoa", name: "Hải Hòa", latitude: 19.39, longitude: 105.92 },
  { id: "bai-dong", name: "Bãi Đông", latitude: 19.37, longitude: 105.91 },

  // NGHỆ AN - HÀ TĨNH
  { id: "cua-lo", name: "Cửa Lò", latitude: 18.8, longitude: 105.7167 },
  { id: "bai-lu", name: "Bãi Lữ", latitude: 18.82, longitude: 105.68 },
  { id: "thien-cam", name: "Thiên Cầm", latitude: 18.27, longitude: 106.05 },
  { id: "xuan-thanh", name: "Xuân Thành", latitude: 18.61, longitude: 106.0 },

  // QUẢNG TRỊ - QUẢNG BÌNH CŨ
  { id: "cua-tung", name: "Cửa Tùng", latitude: 17.0, longitude: 107.1 },
  { id: "cua-viet", name: "Cửa Việt", latitude: 16.9, longitude: 107.2 },
  { id: "nhat-le", name: "Nhật Lệ", latitude: 17.4833, longitude: 106.6 },
  { id: "bao-ninh", name: "Bảo Ninh", latitude: 17.46, longitude: 106.63 },
  { id: "da-nhay", name: "Đá Nhảy", latitude: 17.61, longitude: 106.51 },

  // HUẾ
  { id: "lang-co", name: "Lăng Cô", latitude: 16.3, longitude: 108.0 },
  { id: "thuan-an", name: "Thuận An", latitude: 16.548, longitude: 107.65 },
  { id: "vinh-thanh", name: "Vinh Thanh", latitude: 16.39, longitude: 107.76 },

  // ĐÀ NẴNG - HỘI AN
  { id: "da-nang", name: "Đà Nẵng", latitude: 16.0544, longitude: 108.2022 },
  { id: "my-khe-da-nang", name: "Biển Mỹ Khê", latitude: 16.059, longitude: 108.246 },
  { id: "non-nuoc", name: "Non Nước", latitude: 15.99, longitude: 108.27 },
  { id: "nam-o", name: "Nam Ô", latitude: 16.12, longitude: 108.13 },
  { id: "hoi-an", name: "Hội An", latitude: 15.8801, longitude: 108.338 },
  { id: "an-bang", name: "An Bàng", latitude: 15.915, longitude: 108.34 },
  { id: "cua-dai", name: "Cửa Đại", latitude: 15.875, longitude: 108.37 },

  // QUẢNG NGÃI
  { id: "ly-son", name: "Lý Sơn", latitude: 15.382, longitude: 109.118 },
  { id: "sa-huynh", name: "Sa Huỳnh", latitude: 14.765, longitude: 109.04 },
  { id: "my-khe-quang-ngai", name: "Biển Mỹ Khê Quảng Ngãi", latitude: 15.16, longitude: 108.92 },

  // GIA LAI - QUY NHƠN
  { id: "quy-nhon", name: "Quy Nhơn", latitude: 13.7765, longitude: 109.2237 },
  { id: "ky-co", name: "Kỳ Co", latitude: 13.886, longitude: 109.307 },
  { id: "eo-gio", name: "Eo Gió", latitude: 13.903, longitude: 109.29 },
  { id: "bai-xep-quy-nhon", name: "Bãi Xép Quy Nhơn", latitude: 13.7, longitude: 109.22 },
  { id: "hoai-nhon", name: "Biển Hoài Nhơn", latitude: 14.45, longitude: 109.02 },

  // ĐẮK LẮK - PHÚ YÊN CŨ
  { id: "tuy-hoa", name: "Tuy Hòa", latitude: 13.0955, longitude: 109.32 },
  { id: "bai-xep-phu-yen", name: "Bãi Xép Phú Yên", latitude: 13.11, longitude: 109.32 },
  { id: "ganh-da-dia", name: "Gành Đá Đĩa", latitude: 13.366, longitude: 109.279 },
  { id: "vung-ro", name: "Vũng Rô", latitude: 12.88, longitude: 109.42 },
  { id: "mui-dien", name: "Mũi Điện – Đại Lãnh", latitude: 12.8464, longitude: 109.4651 },

  // KHÁNH HÒA
  { id: "nha-trang", name: "Nha Trang", latitude: 12.2388, longitude: 109.1967 },
  { id: "cam-ranh", name: "Cam Ranh", latitude: 11.9214, longitude: 109.1591 },
  { id: "doc-let", name: "Dốc Lết", latitude: 12.63, longitude: 109.21 },
  { id: "binh-ba", name: "Đảo Bình Ba", latitude: 11.81, longitude: 109.23 },
  { id: "binh-hung", name: "Đảo Bình Hưng", latitude: 11.78, longitude: 109.19 },
  { id: "binh-lap", name: "Bình Lập", latitude: 11.775, longitude: 109.19 },

  // NINH THUẬN CŨ
  { id: "vinh-hy", name: "Vĩnh Hy", latitude: 11.7139, longitude: 109.1917 },
  { id: "ninh-chu", name: "Ninh Chữ", latitude: 11.565, longitude: 108.978 },
  { id: "binh-tien", name: "Bình Tiên", latitude: 11.76, longitude: 109.18 },

  // LÂM ĐỒNG - BÌNH THUẬN CŨ
  { id: "phan-thiet", name: "Phan Thiết", latitude: 10.9289, longitude: 108.1021 },
  { id: "mui-ne", name: "Mũi Né", latitude: 10.9333, longitude: 108.2833 },
  { id: "ke-ga", name: "Kê Gà", latitude: 10.7, longitude: 108.37 },
  { id: "la-gi", name: "La Gi", latitude: 10.66, longitude: 107.77 },
  { id: "co-thach", name: "Cổ Thạch", latitude: 11.22, longitude: 108.56 },

  // TP. HỒ CHÍ MINH - BÀ RỊA VŨNG TÀU CŨ
  { id: "vung-tau", name: "Vũng Tàu", latitude: 10.346, longitude: 107.0843 },
  { id: "ho-tram", name: "Hồ Tràm", latitude: 10.469, longitude: 107.4408 },
  { id: "long-hai", name: "Long Hải", latitude: 10.39, longitude: 107.21 },
  { id: "binh-chau", name: "Biển Bình Châu", latitude: 10.57, longitude: 107.55 },
  { id: "can-gio", name: "Cần Giờ", latitude: 10.41, longitude: 106.96 },

  // KIÊN GIANG CŨ
  { id: "phu-quoc", name: "Phú Quốc", latitude: 10.2899, longitude: 103.984 },
  { id: "ha-tien", name: "Hà Tiên", latitude: 10.3833, longitude: 104.4833 },
  { id: "nam-du", name: "Quần đảo Nam Du", latitude: 9.685, longitude: 104.37 },
  { id: "hon-son", name: "Hòn Sơn", latitude: 9.8, longitude: 104.35 },

  // CÀ MAU - BẠC LIÊU CŨ
  { id: "mui-ca-mau", name: "Mũi Cà Mau", latitude: 8.65, longitude: 104.72 },
  { id: "khai-long", name: "Bãi biển Khai Long", latitude: 8.65, longitude: 104.78 },
  { id: "bac-lieu", name: "Biển Bạc Liêu", latitude: 9.28, longitude: 105.73 },
  { id: "ba-dong", name: "Biển Ba Động", latitude: 9.58, longitude: 106.56 },
  { id: "ho-be", name: "Biển Hồ Bể", latitude: 9.45, longitude: 106.2 },

  // CÁC ĐIỂM BỔ SUNG
  { id: "con-dao", name: "Côn Đảo", latitude: 8.6833, longitude: 106.6 },
] as const;

// ==========================================
// 2. TYPES
// ==========================================

type WeatherInfo = {
  icon: string;
  title: string;
};

type WeatherData = {
  temperature: number;
  weatherCode: number;
  apparentTemperature: number;
  humidity: number;
  cloudCover: number;
  windSpeed: number;
  windDirection: number;
  isDay: number;
  time?: string;
};

type UVData = {
  value: number;
  max: number;
  level: {
    label: string;
    description: string;
  };
  time: string | null;
};

type MarineData = {
  waveHeight: number | null;
  waveDirection: number | null;
  wavePeriod: number | null;
  swellWaveHeight: number | null;
  swellWaveDirection: number | null;
  swellWavePeriod: number | null;
  windWaveHeight: number | null;
  currentVelocity: number | null;
  currentDirection: number | null;
  seaLevel: number | null;
  seaTemperature: number | null;
  waveHeightMax: number | null;
  wavePeriodMax: number | null;
  swellWaveHeightMax: number | null;
  level: {
    label: string;
    description: string;
  };
  time: string | null;
  latitude: number | null;
  longitude: number | null;
};

type OceanData = {
  success: boolean;
  availability?: {
    weather: boolean;
    marine: boolean;
  };
  weather: WeatherData | null;
  uv: UVData | null;
  marine: MarineData | null;
  timezone: string;
  updatedAt: string;
  notice?: string | null;
};

// ==========================================
// 3. WEATHER INFORMATION
// ==========================================

function getWeatherInfo(
  code: number,
  isDay: boolean
): WeatherInfo {
  const dayIcons: Record<number, WeatherInfo> = {
    0: { icon: "☀️", title: "Trời quang" },
    1: { icon: "🌤️", title: "Trời ít mây" },
    2: { icon: "⛅", title: "Mây rải rác" },
    3: { icon: "☁️", title: "Nhiều mây" },
    45: { icon: "🌫️", title: "Sương mù" },
    48: { icon: "🌫️", title: "Sương mù" },
    51: { icon: "🌦️", title: "Mưa phùn nhẹ" },
    53: { icon: "🌦️", title: "Mưa phùn" },
    55: { icon: "🌧️", title: "Mưa phùn dày" },
    61: { icon: "🌦️", title: "Mưa nhẹ" },
    63: { icon: "🌧️", title: "Mưa vừa" },
    65: { icon: "🌧️", title: "Mưa lớn" },
    71: { icon: "🌨️", title: "Tuyết nhẹ" },
    73: { icon: "🌨️", title: "Tuyết vừa" },
    75: { icon: "❄️", title: "Tuyết lớn" },
    80: { icon: "🌦️", title: "Mưa rào nhẹ" },
    81: { icon: "🌧️", title: "Mưa rào" },
    82: { icon: "⛈️", title: "Mưa rào lớn" },
    95: { icon: "⛈️", title: "Dông" },
    96: { icon: "⛈️", title: "Dông kèm mưa đá" },
    99: { icon: "⛈️", title: "Dông mạnh" },
  };

  const nightIcons: Record<number, WeatherInfo> = {
    0: { icon: "🌙", title: "Trời quang" },
    1: { icon: "🌙", title: "Trời ít mây" },
    2: { icon: "☁️", title: "Mây rải rác" },
    3: { icon: "☁️", title: "Nhiều mây" },
    45: { icon: "🌫️", title: "Sương mù" },
    48: { icon: "🌫️", title: "Sương mù" },
    51: { icon: "🌧️", title: "Mưa phùn nhẹ" },
    53: { icon: "🌧️", title: "Mưa phùn" },
    55: { icon: "🌧️", title: "Mưa phùn dày" },
    61: { icon: "🌧️", title: "Mưa nhẹ" },
    63: { icon: "🌧️", title: "Mưa vừa" },
    65: { icon: "🌧️", title: "Mưa lớn" },
    71: { icon: "🌨️", title: "Tuyết nhẹ" },
    73: { icon: "🌨️", title: "Tuyết vừa" },
    75: { icon: "❄️", title: "Tuyết lớn" },
    80: { icon: "🌧️", title: "Mưa rào nhẹ" },
    81: { icon: "🌧️", title: "Mưa rào" },
    82: { icon: "🌧️", title: "Mưa rào lớn" },
    95: { icon: "⛈️", title: "Dông" },
    96: { icon: "⛈️", title: "Dông kèm mưa đá" },
    99: { icon: "⛈️", title: "Dông mạnh" },
  };

  const icons = isDay ? dayIcons : nightIcons;

  return (
    icons[code] ?? {
      icon: isDay ? "🌤️" : "🌙",
      title: "Không xác định",
    }
  );
}

// ==========================================
// 4. HELPER FUNCTIONS
// ==========================================

function getWindDirection(degree: number | null) {
  if (degree === null || !Number.isFinite(degree)) return "Không rõ";

  const directions = [
    "Bắc",
    "Đông Bắc",
    "Đông",
    "Đông Nam",
    "Nam",
    "Tây Nam",
    "Tây",
    "Tây Bắc",
  ];

  return directions[Math.round(degree / 45) % 8];
}

function formatDateTime(value?: string | null) {
  if (!value) return "--:--";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
    day: "2-digit",
    month: "2-digit",
    hour12: false,
  }).format(date);
}

function formatNumber(value: number | null | undefined, digits = 1) {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return "--";
  }

  return value.toFixed(digits);
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function getUVColor(value: number) {
  if (value < 3) return "bg-emerald-400";
  if (value < 6) return "bg-yellow-400";
  if (value < 8) return "bg-orange-400";
  if (value < 11) return "bg-rose-500";
  return "bg-purple-500";
}

function getUVTextColor(value: number) {
  if (value < 3) return "text-emerald-300";
  if (value < 6) return "text-yellow-300";
  if (value < 8) return "text-orange-300";
  if (value < 11) return "text-rose-300";
  return "text-purple-300";
}

function getWaveColor(height: number) {
  if (height < 0.5) return "bg-emerald-400";
  if (height < 1) return "bg-cyan-400";
  if (height < 1.5) return "bg-yellow-400";
  if (height < 2.5) return "bg-orange-400";
  return "bg-rose-500";
}

function getWaveStatus(height: number) {
  if (height < 0.5) return "Sóng thấp";
  if (height < 1) return "Sóng nhẹ";
  if (height < 1.5) return "Sóng vừa";
  if (height < 2.5) return "Sóng khá cao";
  return "Sóng cao";
}

// ==========================================
// 5. REUSABLE VISUAL COMPONENTS
// ==========================================

function ProgressBar({
  value,
  max,
  color,
}: {
  value: number;
  max: number;
  color: string;
}) {
  const percentage = clamp((value / max) * 100, 0, 100);

  return (
    <div className="h-2 overflow-hidden rounded-full bg-white/10">
      <div
        className={`h-full rounded-full transition-all duration-700 ${color}`}
        style={{ width: `${percentage}%` }}
      />
    </div>
  );
}

function MetricCard({
  icon,
  label,
  value,
  unit,
  description,
  progress,
  max,
  color = "bg-cyan-400",
}: {
  icon: string;
  label: string;
  value: string;
  unit?: string;
  description?: string;
  progress?: number;
  max?: number;
  color?: string;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.07] p-4 backdrop-blur-xl">
      <div className="flex items-center justify-between">
        <p className="text-xs text-white/50">{label}</p>
        <span className="text-lg">{icon}</span>
      </div>

      <div className="mt-3 flex items-baseline gap-1">
        <span className="text-2xl font-bold tracking-tight">{value}</span>
        {unit && <span className="text-xs text-white/40">{unit}</span>}
      </div>

      {progress !== undefined && max !== undefined && (
        <div className="mt-3">
          <ProgressBar value={progress} max={max} color={color} />
        </div>
      )}

      {description && (
        <p className="mt-2 text-[11px] text-white/40">{description}</p>
      )}
    </div>
  );
}

function Compass({
  direction,
  label,
}: {
  direction: number | null;
  label: string;
}) {
  const valid = direction !== null && Number.isFinite(direction);

  return (
    <div className="flex flex-col items-center">
      <div className="relative flex h-24 w-24 items-center justify-center rounded-full border border-white/15 bg-white/[0.05]">
        <span className="absolute top-1 text-[9px] text-white/40">N</span>
        <span className="absolute bottom-1 text-[9px] text-white/40">S</span>
        <span className="absolute left-2 text-[9px] text-white/40">W</span>
        <span className="absolute right-2 text-[9px] text-white/40">E</span>

        <div
          className="absolute flex h-14 w-1 items-start justify-center transition-transform duration-700"
          style={{
            transform: `rotate(${valid ? direction : 0}deg)`,
          }}
        >
          <div className="h-7 w-1 rounded-full bg-cyan-300 shadow-[0_0_12px_rgba(103,232,249,0.8)]" />
        </div>

        <div className="z-10 h-2.5 w-2.5 rounded-full border-2 border-white bg-cyan-300" />
      </div>

      <p className="mt-2 text-sm font-semibold">
        {valid ? `${Math.round(direction)}°` : "--"}
      </p>
      <p className="text-xs text-white/50">{label}</p>
    </div>
  );
}

function LoadingBox() {
  return (
    <div className="h-36 animate-pulse rounded-2xl bg-white/[0.06]" />
  );
}

// ==========================================
// 6. OCEAN CARD
// ==========================================

export default function OceanCard() {
  const [cityId, setCityId] = useState("");
  const [initialized, setInitialized] = useState(false);
  const [data, setData] = useState<OceanData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  // Chọn ngẫu nhiên địa điểm khi mở component
  useEffect(() => {
    const randomCity = CITIES[Math.floor(Math.random() * CITIES.length)];

    setCityId(randomCity.id);
    setInitialized(true);
  }, []);

  const city = CITIES.find((item) => item.id === cityId) ?? CITIES[0];

  // const seaUrl =
  //   ListSeaUrl.find((item) => item.id === city.id)?.url ?? [];

  // Lấy dữ liệu API
  useEffect(() => {
    if (!initialized) return;

    const controller = new AbortController();

    async function loadOceanData() {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch(
          `/api/ocean?lat=${city.latitude}&lon=${city.longitude}`,
          {
            cache: "no-store",
            signal: controller.signal,
          }
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.error || "Không thể tải dữ liệu thời tiết"
          );
        }

        setData(result as OceanData);
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") return;

        setError(
          err instanceof Error ? err.message : "Có lỗi xảy ra"
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadOceanData();

    return () => controller.abort();
  }, [initialized, city.latitude, city.longitude, reloadKey]);

  const weather = data?.weather ?? null;
  const uv = data?.uv ?? null;
  const marine = data?.marine ?? null;

  const weatherInfo = weather
    ? getWeatherInfo(weather.weatherCode, weather.isDay === 1)
    : null;

  const waveHeight = marine?.waveHeight ?? null;
  const uvValue = uv?.value ?? null;

  return (
    <section className="w-full overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-violet-950 via-fuchsia-950/70 to-pink-950 p-5 text-white shadow-2xl">

      {/* HEADER */}
      <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-cyan-200/70">
            🌊 Tình trạng biển
          </p>

          <h2 className="mt-1 text-2xl font-bold">
            {city.name}
          </h2>

          <p className="mt-1 text-xs text-white/40">
            Thông tin thời tiết và điều kiện mặt biển
          </p>
        </div>

        <select
          value={cityId}
          onChange={(e) => setCityId(e.target.value)}
          className="rounded-xl border border-white/10 bg-white/10 px-4 py-2 text-sm text-white outline-none backdrop-blur-md"
        >
          {CITIES.map((item) => (
            <option
              key={item.id}
              value={item.id}
              className="bg-slate-900"
            >
              {item.name}
            </option>
          ))}
        </select>
      </div>

      {/* LOADING */}
      {loading && (
        <div className="grid gap-4 md:grid-cols-2">
          <LoadingBox />
          <LoadingBox />
          <LoadingBox />
          <LoadingBox />
        </div>
      )}

      {/* ERROR */}
      {error && !loading && (
        <div className="rounded-2xl border border-red-400/20 bg-red-500/10 p-5 text-sm text-red-200">
          <p className="font-semibold">
            Không thể cập nhật dữ liệu
          </p>

          <p className="mt-1 opacity-80">{error}</p>

          <button
            onClick={() => setReloadKey((value) => value + 1)}
            className="mt-3 rounded-lg bg-white/10 px-3 py-2 text-xs hover:bg-white/20"
          >
            Thử lại
          </button>
        </div>
      )}

      {/* CONTENT */}
      {!loading && !error && data && (
        <>
          {/* VIDEO */}
          <div className="mx-auto my-5 flex w-full max-w-5xl justify-center">
            {/* Có thể bật lại slider khi cần:
            <SeaVideoSlider
              cityId={city.id}
              cityName={city.name}
              url={seaUrl}
            />
            */}
          </div>

          {/* MAIN WEATHER */}
          {weather && (
            <>
              <div className="relative my-5 overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-cyan-400/10 via-white/[0.07] to-violet-400/10 p-6 text-center backdrop-blur-xl">
                <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-cyan-300/10 blur-3xl" />

                <div className="relative">
                  {/* <p className="text-sm text-white/50">
                    {weather.isDay === 1 ? "☀️ Ban ngày" : "🌙 Ban đêm"}
                  </p> */}

                  <div className="mt-3 text-7xl drop-shadow-lg">
                    {weatherInfo?.icon}
                  </div>

                  <div className="mt-3 flex items-baseline justify-center">
                    <span className="text-7xl font-semibold tracking-[-0.06em]">
                      {Math.round(weather.temperature)}
                    </span>

                    <span className="ml-2 text-2xl font-light text-white/40">
                      °C
                    </span>
                  </div>

                  <p className="mt-2 text-base font-medium text-white/80">
                    {weatherInfo?.title}
                  </p>

                  <p className="mt-1 text-sm text-white/40">
                    Cảm giác như {Math.round(weather.apparentTemperature)}°C
                  </p>
                </div>
              </div>

              {/* WEATHER METRICS */}
              <div className="mb-6">
                <h3 className="mb-3 text-sm font-semibold text-white/80">
                  🌤️ Không khí tại khu vực
                </h3>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  <MetricCard
                    icon="💧"
                    label="Độ ẩm"
                    value={formatNumber(weather.humidity, 0)}
                    unit="%"
                    progress={weather.humidity}
                    max={100}
                    color="bg-cyan-400"
                    description="Độ ẩm không khí"
                  />

                  <MetricCard
                    icon="☁️"
                    label="Mây che phủ"
                    value={formatNumber(weather.cloudCover, 0)}
                    unit="%"
                    progress={weather.cloudCover}
                    max={100}
                    color="bg-slate-300"
                    description="Tỷ lệ bầu trời có mây"
                  />

                  <MetricCard
                    icon="💨"
                    label="Tốc độ gió"
                    value={formatNumber(weather.windSpeed)}
                    unit="km/h"
                    progress={weather.windSpeed}
                    max={60}
                    color="bg-sky-400"
                    description={getWindDirection(weather.windDirection)}
                  />
                </div>
              </div>
            </>
          )}

          {/* MARINE DATA */}
          <div className="mb-6">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white/80">
                🌊 Điều kiện mặt biển
              </h3>

              {marine && (
                <span className="rounded-full bg-cyan-300/10 px-3 py-1 text-[10px] text-cyan-200">
                  Dữ liệu biển
                </span>
              )}
            </div>

            {!marine ? (
              <div className="rounded-2xl border border-yellow-300/20 bg-yellow-400/5 p-4 text-sm text-yellow-100/80">
                Chưa có dữ liệu biển tại tọa độ này. Dữ liệu thời tiết vẫn có thể được hiển thị bình thường.
              </div>
            ) : (
              <>
                {/* WAVE HEIGHT */}
                <div className="rounded-3xl border border-cyan-300/20 bg-gradient-to-br from-cyan-400/10 to-blue-500/10 p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-sm text-cyan-100/60">
                        Độ cao sóng hiện tại
                      </p>

                      <div className="mt-2 flex items-baseline gap-2">
                        <span className="text-5xl font-bold tracking-tight">
                          {formatNumber(waveHeight)}
                        </span>

                        <span className="text-sm text-white/50">mét</span>
                      </div>
                    </div>

                    {waveHeight !== null && (
                      <span className="rounded-full border border-white/10 bg-white/10 px-3 py-1.5 text-xs font-medium">
                        {getWaveStatus(waveHeight)}
                      </span>
                    )}
                  </div>

                  {waveHeight !== null && (
                    <div className="mt-5">
                      <div className="mb-2 flex justify-between text-[10px] text-white/40">
                        <span>0 m</span>
                        <span>1 m</span>
                        <span>2 m</span>
                        <span>3 m+</span>
                      </div>

                      <div className="h-3 overflow-hidden rounded-full bg-white/10">
                        <div
                          className={`h-full rounded-full transition-all duration-700 ${getWaveColor(waveHeight)}`}
                          style={{
                            width: `${clamp((waveHeight / 3) * 100, 2, 100)}%`,
                          }}
                        />
                      </div>

                      <p className="mt-3 text-xs leading-5 text-white/50">
                        {marine.level?.description ??
                          "Thông tin mô tả tình trạng sóng hiện tại."}
                      </p>
                    </div>
                  )}
                </div>

                {/* WAVE DETAILS */}
                <div className="mt-3 grid grid-cols-2 gap-3">
                  <MetricCard
                    icon="〰️"
                    label="Chu kỳ sóng"
                    value={formatNumber(marine.wavePeriod)}
                    unit="giây"
                    description="Thời gian giữa các đỉnh sóng"
                  />

                  <MetricCard
                    icon="🌊"
                    label="Sóng lừng"
                    value={formatNumber(marine.swellWaveHeight)}
                    unit="m"
                    progress={marine.swellWaveHeight ?? undefined}
                    max={3}
                    color="bg-blue-400"
                    description={`Chu kỳ ${formatNumber(marine.swellWavePeriod)} giây`}
                  />

                  <MetricCard
                    icon="💨"
                    label="Sóng do gió"
                    value={formatNumber(marine.windWaveHeight)}
                    unit="m"
                    progress={marine.windWaveHeight ?? undefined}
                    max={3}
                    color="bg-sky-400"
                    description="Độ cao thành phần sóng gió"
                  />

                  <MetricCard
                    icon="🌡️"
                    label="Nhiệt độ nước biển"
                    value={formatNumber(marine.seaTemperature)}
                    unit="°C"
                    description="Nhiệt độ bề mặt nước biển"
                  />
                </div>

                {/* COMPASS */}
                <div className="mt-3 rounded-2xl border border-white/10 bg-white/[0.06] p-5">
                  <h4 className="mb-5 text-sm font-semibold text-white/70">
                    🧭 Hướng chuyển động
                  </h4>

                  <div className="grid grid-cols-3 gap-2">
                    <Compass
                      direction={marine.waveDirection}
                      label="Hướng sóng"
                    />

                    <Compass
                      direction={marine.swellWaveDirection}
                      label="Hướng sóng lừng"
                    />

                    <Compass
                      direction={marine.currentDirection}
                      label="Hướng dòng chảy"
                    />
                  </div>
                </div>

                {/* CURRENT */}
                <div className="mt-3 grid grid-cols-2 gap-3">
                  <MetricCard
                    icon="🌀"
                    label="Tốc độ dòng chảy"
                    value={formatNumber(marine.currentVelocity)}
                    unit="m/s"
                    progress={marine.currentVelocity ?? undefined}
                    max={2}
                    color="bg-indigo-400"
                    description="Vận tốc dòng nước biển"
                  />

                  <MetricCard
                    icon="📈"
                    label="Sóng cao nhất dự báo"
                    value={formatNumber(marine.waveHeightMax)}
                    unit="m"
                    progress={marine.waveHeightMax ?? undefined}
                    max={3}
                    color="bg-orange-400"
                    description={`Chu kỳ cực đại ${formatNumber(marine.wavePeriodMax)} giây`}
                  />
                </div>
              </>
            )}
          </div>

          {/* UV SECTION */}
          <div className="mb-5">
            <h3 className="mb-3 text-sm font-semibold text-white/80">
              ☀️ Cường độ tia cực tím
            </h3>

            {!uv ? (
              <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-4 text-sm text-white/50">
                Chưa có dữ liệu chỉ số UV.
              </div>
            ) : (
              <div className="rounded-3xl border border-white/10 bg-white/[0.07] p-5 backdrop-blur-xl">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs text-white/50">
                      Tia UV hiện tại
                    </p>

                    <div className="mt-2 flex items-baseline gap-2">
                      <span className="text-5xl font-bold">
                        {uv.value.toFixed(1)}
                      </span>

                      <span className="text-2xl">☀️</span>
                    </div>

                    <p className={`mt-2 text-sm font-semibold ${getUVTextColor(uv.value)}`}>
                      {uv.level.label}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-xs text-white/40">
                      Cao nhất hôm nay
                    </p>

                    <p className="mt-2 text-3xl font-bold">
                      {uv.max.toFixed(1)}
                    </p>
                  </div>
                </div>

                {/* UV SCALE */}
                <div className="mt-6">
                  <div className="mb-2 flex justify-between text-[10px] text-white/40">
                    <span>Thấp</span>
                    <span>Trung bình</span>
                    <span>Cao</span>
                    <span>Rất cao</span>
                    <span>Cực cao</span>
                  </div>

                  <div className="relative h-3 overflow-hidden rounded-full bg-white/10">
                    <div className="flex h-full w-full">
                      <div className="w-[18.18%] bg-emerald-400" />
                      <div className="w-[27.27%] bg-yellow-400" />
                      <div className="w-[18.18%] bg-orange-400" />
                      <div className="w-[18.18%] bg-rose-500" />
                      <div className="w-[18.19%] bg-purple-500" />
                    </div>

                    <div
                      className="absolute top-[-2px] h-4 w-1 rounded-full border border-white bg-white shadow-lg transition-all duration-700"
                      style={{
                        left: `${clamp((uv.value / 11) * 100, 0, 100)}%`,
                      }}
                    />
                  </div>

                  <div className="mt-3 flex justify-between text-[10px] text-white/30">
                    <span>0</span>
                    <span>3</span>
                    <span>6</span>
                    <span>8</span>
                    <span>11+</span>
                  </div>
                </div>

                <p className="mt-4 text-sm leading-6 text-white/60">
                  {uv.level.description}
                </p>

                <p className="mt-2 text-[11px] text-white/30">
                  Cập nhật theo mốc giờ: {formatDateTime(uv.time)}
                </p>
              </div>
            )}
          </div>

          {/* DATA NOTICE */}
          {data.notice && (
            <div className="mb-4 rounded-xl border border-yellow-300/10 bg-yellow-300/5 p-3 text-xs leading-5 text-yellow-100/60">
              {data.notice}
            </div>
          )}

          {/* FOOTER */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-4 text-[11px] text-white/30">
            <span>🌤️ Thời tiết: Open-Meteo</span>
            <span>🌊 Dữ liệu biển: Open-Meteo Marine</span>
            <span>Múi giờ: {data.timezone}</span>
            <span>Cập nhật: {formatDateTime(data.updatedAt)}</span>
          </div>

          {/* REFRESH */}
          <div className="mt-4 flex justify-center">
            <button
              onClick={() => setReloadKey((value) => value + 1)}
              className="rounded-full border border-white/10 bg-white/[0.07] px-5 py-2 text-xs text-white/60 transition hover:bg-white/15 hover:text-white"
            >
              ↻ Làm mới dữ liệu
            </button>
          </div>
        </>
      )}
    </section>
  );
}
