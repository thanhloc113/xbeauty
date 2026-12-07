
"use client";

import { ListSeaUrl } from "@/data/products";
import { useEffect, useState } from "react";
import SeaVideoSlider from "./SeaVideoSlide";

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
];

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
  humidity: number;
  cloudCover: number;
  windSpeed: number;
  windDirection: number;
  apparentTemperature: number;
  isDay: number;
};

type OceanData = {
  weather: WeatherData;

  uv: {
    value: number;
    max: number;
    level: {
      label: string;
      description: string;
    };
    time: string | null;
  };

  timezone: string;
  updatedAt: string;
};

// ==========================================
// 3. WEATHER ICONS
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

function getWindDirection(degree: number) {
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

  const index = Math.round(degree / 45) % 8;

  return directions[index];
}

function getUVIcon(uv: number) {
  if (uv < 3) return "☀️";
  if (uv < 6) return "🌤️";
  if (uv < 8) return "☀️";
  if (uv < 11) return "🔥";

  return "☀️";
}

function formatDateTime(date: string) {
  if (!date) return "--:--";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return date;
  }

  return new Intl.DateTimeFormat("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(parsed);
}

// ==========================================
// 5. OCEAN CARD
// ==========================================

export default function OceanCard() {
  const [cityId, setCityId] = useState("");
  const [initialized, setInitialized] = useState(false);

  const [data, setData] = useState<OceanData | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // ==========================================
  // INITIALIZE CITY
  // ==========================================

  useEffect(() => {
    const randomCity =
      CITIES[Math.floor(Math.random() * CITIES.length)].id;

    setCityId(randomCity);
    setInitialized(true);
  }, []);

  const city =
    CITIES.find((item) => item.id === cityId) ?? CITIES[0];

  const seaUrl =
    ListSeaUrl.find((item) => item.id === city.id)?.url ?? [];

  // ==========================================
  // FETCH WEATHER + UV
  // ==========================================

  useEffect(() => {
    if (!initialized) return;

    let cancelled = false;

    async function loadOceanData() {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch(
          `/api/ocean?lat=${city.latitude}&lon=${city.longitude}`,
          {
            cache: "no-store",
          }
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.error || "Không thể tải dữ liệu thời tiết"
          );
        }

        if (!cancelled) {
          setData(result as OceanData);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Có lỗi xảy ra"
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadOceanData();

    return () => {
      cancelled = true;
    };
  }, [
    initialized,
    city.latitude,
    city.longitude,
  ]);

  // ==========================================
  // WEATHER INFO
  // ==========================================

  const weather = data?.weather;

  const weatherInfo: WeatherInfo | null = weather
    ? getWeatherInfo(
        weather.weatherCode,
        weather.isDay === 1
      )
    : null;

  // ==========================================
  // RENDER
  // ==========================================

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
        </div>
      )}

      {/* ERROR */}

      {error && !loading && (
        <div className="rounded-2xl border border-red-400/20 bg-red-500/10 p-5 text-sm text-red-200">

          <p className="font-semibold">
            Không thể cập nhật dữ liệu
          </p>

          <p className="mt-1 opacity-80">
            {error}
          </p>

          <button
            onClick={() => setCityId((current) => current)}
            className="mt-3 rounded-lg bg-white/10 px-3 py-2 text-xs hover:bg-white/20"
          >
            Thử lại
          </button>

        </div>
      )}

      {/* WEATHER CONTENT */}

      {data && !loading && !error && (
        <>

          {/* SEA VIDEO */}

          <div className="mx-auto my-5 flex w-full max-w-5xl justify-center">

            {/* <SeaVideoSlider
              cityId={city.id}
              cityName={city.name}
              url={seaUrl}
            /> */}

          </div>

          {/* MAIN WEATHER */}

          <div className="my-5 flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-white/[0.07] p-4 text-center backdrop-blur-xl">

            {/* ICON */}

            <div className="text-7xl drop-shadow-lg">
              {weatherInfo?.icon}
            </div>

            {/* TEMPERATURE */}

            <div className="mt-5 flex items-baseline justify-center">

              <span className="text-7xl font-semibold tracking-[-0.06em]">
                {Math.round(data.weather.temperature)}
              </span>

              <span className="ml-2 text-2xl font-light text-white/40">
                °C
              </span>

            </div>

            {/* DESCRIPTION */}

            <p className="mt-2 text-base font-medium text-white/70">
              {weatherInfo?.title}
            </p>

            {/* FEELS LIKE */}

            <p className="mt-1 text-sm text-white/40">
              Cảm giác như{" "}

              <span className="text-white/60">
                {Math.round(data.weather.apparentTemperature)}°C
              </span>
            </p>

            {/* DAY / NIGHT */}

            <p className="mt-2 text-xs text-white/40">
              {data.weather.isDay === 1
                ? "☀️ Ban ngày"
                : "🌙 Ban đêm"}
            </p>

          </div>

          {/* WEATHER DETAILS */}

          <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3">

            {/* HUMIDITY */}

            <div className="rounded-2xl border border-white/10 bg-white/[0.07] p-4 backdrop-blur-xl">

              <p className="text-xs text-white/50">
                💧 Độ ẩm
              </p>

              <p className="mt-2 text-2xl font-bold">
                {Math.round(data.weather.humidity)}%
              </p>

              <p className="mt-1 text-xs text-white/40">
                Độ ẩm không khí
              </p>

            </div>

            {/* CLOUD */}

            <div className="rounded-2xl border border-white/10 bg-white/[0.07] p-4 backdrop-blur-xl">

              <p className="text-xs text-white/50">
                ☁️ Mây
              </p>

              <p className="mt-2 text-2xl font-bold">
                {Math.round(data.weather.cloudCover)}%
              </p>

              <p className="mt-1 text-xs text-white/40">
                Độ che phủ
              </p>

            </div>

            {/* WIND */}

            <div className="rounded-2xl border border-white/10 bg-white/[0.07] p-4 backdrop-blur-xl">

              <p className="text-xs text-white/50">
                💨 Gió
              </p>

              <p className="mt-2 text-2xl font-bold">
                {data.weather.windSpeed.toFixed(1)}

                <span className="ml-1 text-sm font-normal text-white/50">
                  km/h
                </span>
              </p>

              <p className="mt-1 text-xs text-white/40">
                {getWindDirection(data.weather.windDirection)}
              </p>

            </div>

          </div>

          {/* UV SECTION */}

          <div className="grid gap-4 md:grid-cols-2">

            {/* CURRENT UV */}

            <div className="rounded-2xl border border-white/10 bg-white/[0.07] p-5 backdrop-blur-xl">

              <div className="flex items-start justify-between">

                <div>
                  <p className="text-sm text-white/60">
                    Tia UV hiện tại
                  </p>

                  <div className="mt-2 flex items-end gap-2">

                    <span className="text-5xl font-bold">
                      {data.uv.value.toFixed(1)}
                    </span>

                    <span className="pb-1 text-lg">
                      {getUVIcon(data.uv.value)}
                    </span>

                  </div>
                </div>

                <div className="rounded-xl bg-white/10 px-3 py-1.5 text-sm">
                  {data.uv.level.label}
                </div>

              </div>

              <p className="mt-4 text-sm leading-6 text-white/60">
                {data.uv.level.description}
              </p>

              {data.uv.time && (
                <p className="mt-2 text-xs text-white/30">
                  Cập nhật theo mốc giờ: {formatDateTime(data.uv.time)}
                </p>
              )}

            </div>

            {/* MAX UV */}

            <div className="rounded-2xl border border-white/10 bg-white/[0.07] p-5 backdrop-blur-xl">

              <div className="flex items-start justify-between">

                <div>
                  <p className="text-sm text-white/60">
                    UV cao nhất hôm nay
                  </p>

                  <div className="mt-2 flex items-end gap-2">

                    <span className="text-5xl font-bold">
                      {data.uv.max.toFixed(1)}
                    </span>

                    <span className="pb-1 text-lg">
                      {getUVIcon(data.uv.max)}
                    </span>

                  </div>
                </div>

                <div className="rounded-xl bg-white/10 px-3 py-1.5 text-sm">
                  Dự báo
                </div>

              </div>

              <p className="mt-4 text-sm leading-6 text-white/60">
                Chỉ số UV cực đại dự kiến trong ngày tại địa điểm này.
              </p>

            </div>

          </div>

          {/* FOOTER */}

          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-white/30">

            <span>
              🌤️ Dữ liệu thời tiết: Open-Meteo
            </span>

            <span>
              Múi giờ: {data.timezone}
            </span>

            <span>
              Cập nhật: {formatDateTime(data.updatedAt)}
            </span>

          </div>

        </>
      )}
  
    </section>
  );
}

// ==========================================
// 6. LOADING COMPONENT
// ==========================================

function LoadingBox() {
  return (
    <div className="h-44 animate-pulse rounded-2xl bg-white/[0.06]" />
  );
}
