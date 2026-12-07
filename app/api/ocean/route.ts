
import { NextRequest, NextResponse } from "next/server";

// ==========================================
// TYPES & HELPERS
// ==========================================

function getUVLevel(uv: number | null) {
  if (uv === null) {
    return {
      label: "Không có dữ liệu",
      description: "Chưa thể xác định chỉ số UV"
    };
  }

  if (uv < 3) {
    return {
      label: "Thấp",
      description: "Ít nguy cơ từ tia UV"
    };
  }

  if (uv < 6) {
    return {
      label: "Trung bình",
      description: "Nên bảo vệ da khi ở ngoài trời"
    };
  }

  if (uv < 8) {
    return {
      label: "Cao",
      description: "Nên hạn chế nắng trực tiếp"
    };
  }

  if (uv < 11) {
    return {
      label: "Rất cao",
      description: "Cần bảo vệ da nghiêm túc"
    };
  }

  return {
    label: "Cực cao",
    description: "Nên tránh nắng trực tiếp"
  };
}

function getWaveLevel(height: number | null) {
  if (height === null) {
    return {
      code: "unknown",
      label: "Chưa có dữ liệu",
      description: "Không thể đánh giá tình trạng sóng"
    };
  }

  if (height < 0.5) {
    return {
      code: "low",
      label: "Sóng thấp",
      description: "Độ cao sóng dự báo tương đối thấp"
    };
  }

  if (height < 1.25) {
    return {
      code: "moderate",
      label: "Sóng vừa",
      description: "Cần chú ý điều kiện sóng tại bãi biển"
    };
  }

  if (height < 2) {
    return {
      code: "high",
      label: "Sóng cao",
      description: "Cần thận trọng khi tham gia hoạt động dưới nước"
    };
  }

  return {
    code: "very_high",
    label: "Sóng rất cao",
    description: "Cần đặc biệt thận trọng, theo dõi cảnh báo địa phương"
  };
}

function getNumber(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value)
    ? value
    : null;
}

function getNearestIndex(
  times: string[],
  targetTime: string
): number {
  if (!times?.length || !targetTime) return -1;

  const target = Date.parse(targetTime);

  if (!Number.isFinite(target)) return -1;

  let closestIndex = -1;
  let closestDifference = Infinity;

  times.forEach((time, index) => {
    const timestamp = Date.parse(time);

    if (!Number.isFinite(timestamp)) return;

    const difference = Math.abs(timestamp - target);

    if (difference < closestDifference) {
      closestDifference = difference;
      closestIndex = index;
    }
  });

  return closestIndex;
}


type HourlyData = {
  [key: string]: (number | string | null)[] | undefined;
};

function getHourlyValue(
  hourly: HourlyData | undefined,
  key: string,
  index: number
): number | null {
  if (!hourly || index < 0) return null;

  const value = hourly[key]?.[index];

  return typeof value === "number" && Number.isFinite(value)
    ? value
    : null;
}


async function fetchApi(url: string) {
  const response = await fetch(url, {
    next: {
      revalidate: 1800
    }
  });

  if (!response.ok) {
    throw new Error(`API_ERROR_${response.status}`);
  }

  const data = await response.json();

  if (data.error) {
    throw new Error(data.reason || "API trả về lỗi");
  }

  return data;
}

// ==========================================
// MAIN API
// ==========================================

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const lat = Number(searchParams.get("lat"));
    const lon = Number(searchParams.get("lon"));

    if (
      !Number.isFinite(lat) ||
      !Number.isFinite(lon) ||
      lat < -90 || lat > 90 ||
      lon < -180 || lon > 180
    ) {
      return NextResponse.json(
        { error: "Tọa độ không hợp lệ" },
        { status: 400 }
      );
    }

    // ==========================================
    // 1. WEATHER API
    // ==========================================

    const weatherUrl = new URL(
      "https://api.open-meteo.com/v1/forecast"
    );

    weatherUrl.searchParams.set("latitude", String(lat));
    weatherUrl.searchParams.set("longitude", String(lon));

    weatherUrl.searchParams.set(
      "current",
      [
        "temperature_2m",
        "relative_humidity_2m",
        "cloud_cover",
        "apparent_temperature",
        "weather_code",
        "wind_speed_10m",
        "wind_direction_10m",
        "is_day"
      ].join(",")
    );

    weatherUrl.searchParams.set("hourly", "uv_index");

    weatherUrl.searchParams.set(
      "daily",
      "uv_index_max,sunrise,sunset"
    );

    weatherUrl.searchParams.set("forecast_days", "1");
    weatherUrl.searchParams.set("timezone", "auto");

    // ==========================================
    // 2. MARINE API
    // ==========================================

    const marineUrl = new URL(
      "https://marine-api.open-meteo.com/v1/marine"
    );

    marineUrl.searchParams.set("latitude", String(lat));
    marineUrl.searchParams.set("longitude", String(lon));

    marineUrl.searchParams.set(
      "hourly",
      [
        "wave_height",
        "wave_direction",
        "wave_period",

        "swell_wave_height",
        "swell_wave_direction",
        "swell_wave_period",

        "wind_wave_height",

        "ocean_current_velocity",
        "ocean_current_direction",

        "sea_level_height_msl",
        "sea_surface_temperature"
      ].join(",")
    );

    marineUrl.searchParams.set(
      "daily",
      [
        "wave_height_max",
        "wave_period_max",
        "swell_wave_height_max"
      ].join(",")
    );

    marineUrl.searchParams.set("forecast_days", "3");
    marineUrl.searchParams.set("timezone", "auto");

    // Ưu tiên ô dữ liệu trên biển gần tọa độ yêu cầu.
    marineUrl.searchParams.set("cell_selection", "sea");

    // ==========================================
    // 3. FETCH BOTH APIs INDEPENDENTLY
    // ==========================================

    const [weatherResult, marineResult] = await Promise.allSettled([
      fetchApi(weatherUrl.toString()),
      fetchApi(marineUrl.toString())
    ]);

    const weatherData =
      weatherResult.status === "fulfilled"
        ? weatherResult.value
        : null;

    const marineData =
      marineResult.status === "fulfilled"
        ? marineResult.value
        : null;

    // ==========================================
    // 4. WEATHER DATA
    // ==========================================

    let weather = null;
    let uv = null;

    if (weatherData?.current) {
      const current = weatherData.current;

      const currentTime: string | undefined = current.time;

      const sunrise: string | undefined =
        weatherData.daily?.sunrise?.[0];

      const sunset: string | undefined =
        weatherData.daily?.sunset?.[0];

      let isDay: number | null = null;

      if (current.is_day === 1 || current.is_day === 0) {
        isDay = current.is_day;
      } else if (currentTime && sunrise && sunset) {
        isDay =
          currentTime >= sunrise && currentTime < sunset
            ? 1
            : 0;
      }

      // UV hiện tại
      const hourlyTimes: string[] =
        weatherData.hourly?.time ?? [];

      const hourlyIndex = getNearestIndex(
        hourlyTimes,
        currentTime ?? ""
      );

      const currentUV = getHourlyValue(
        weatherData.hourly,
        "uv_index",
        hourlyIndex
      );

      const maxUV = getNumber(
        weatherData.daily?.uv_index_max?.[0]
      );

      weather = {
        temperature: getNumber(current.temperature_2m),

        weatherCode: getNumber(current.weather_code),

        apparentTemperature: getNumber(
          current.apparent_temperature
        ),

        humidity: getNumber(
          current.relative_humidity_2m
        ),

        cloudCover: getNumber(
          current.cloud_cover
        ),

        windSpeed: getNumber(
          current.wind_speed_10m
        ),

        windDirection: getNumber(
          current.wind_direction_10m
        ),

        isDay,

        time: currentTime ?? null
      };

      uv = {
        value: currentUV,
        max: maxUV,
        level: getUVLevel(currentUV),
        time:
          hourlyIndex >= 0
            ? hourlyTimes[hourlyIndex]
            : null
      };
    }

    // ==========================================
    // 5. MARINE DATA
    // ==========================================

    let marine = null;

    if (marineData?.hourly) {
      const hourly = marineData.hourly;
      const daily = marineData.daily;

      // Ưu tiên đồng bộ thời gian với API thời tiết.
      const targetTime =
        weatherData?.current?.time ??
        hourly.time?.[0] ??
        "";

      const marineIndex = getNearestIndex(
        hourly.time ?? [],
        targetTime
      );

      const waveHeight = getHourlyValue(
        hourly,
        "wave_height",
        marineIndex
      );

      marine = {
        // Sóng tổng hợp
        waveHeight,

        waveDirection: getHourlyValue(
          hourly,
          "wave_direction",
          marineIndex
        ),

        wavePeriod: getHourlyValue(
          hourly,
          "wave_period",
          marineIndex
        ),

        // Sóng lừng
        swellWaveHeight: getHourlyValue(
          hourly,
          "swell_wave_height",
          marineIndex
        ),

        swellWaveDirection: getHourlyValue(
          hourly,
          "swell_wave_direction",
          marineIndex
        ),

        swellWavePeriod: getHourlyValue(
          hourly,
          "swell_wave_period",
          marineIndex
        ),

        // Sóng do gió
        windWaveHeight: getHourlyValue(
          hourly,
          "wind_wave_height",
          marineIndex
        ),

        // Dòng chảy biển
        currentVelocity: getHourlyValue(
          hourly,
          "ocean_current_velocity",
          marineIndex
        ),

        currentDirection: getHourlyValue(
          hourly,
          "ocean_current_direction",
          marineIndex
        ),

        // Mực nước biển và nhiệt độ mặt nước
        seaLevel: getHourlyValue(
          hourly,
          "sea_level_height_msl",
          marineIndex
        ),

        seaTemperature: getHourlyValue(
          hourly,
          "sea_surface_temperature",
          marineIndex
        ),

        // Dữ liệu cực đại trong ngày
        waveHeightMax: getNumber(
          daily?.wave_height_max?.[0]
        ),

        wavePeriodMax: getNumber(
          daily?.wave_period_max?.[0]
        ),

        swellWaveHeightMax: getNumber(
          daily?.swell_wave_height_max?.[0]
        ),

        // Đánh giá độ cao sóng
        level: getWaveLevel(waveHeight),

        time:
          marineIndex >= 0
            ? hourly.time?.[marineIndex] ?? null
            : null,

        // Tọa độ ô lưới biển thực tế
        latitude: getNumber(marineData.latitude),

        longitude: getNumber(marineData.longitude)
      };
    }

    // ==========================================
    // 6. API AVAILABILITY
    // ==========================================

    const weatherAvailable = weather !== null;
    const marineAvailable = marine !== null;

    let notice = null;

    if (!weatherAvailable && !marineAvailable) {
      notice = {
        type: "unavailable",
        message:
          "Dữ liệu thời tiết và biển hiện chưa khả dụng. Hãy thử lại sau hoặc ủng hộ website để góp phần duy trì hoạt động."
      };
    } else if (!weatherAvailable) {
      notice = {
        type: "partial",
        message:
          "Dữ liệu thời tiết tạm thời không khả dụng. Dữ liệu biển vẫn được hiển thị."
      };
    } else if (!marineAvailable) {
      notice = {
        type: "partial",
        message:
          "Dữ liệu sóng biển tạm thời không khả dụng. Hãy ủng hộ website để góp phần duy trì dịch vụ."
      };
    }

    // ==========================================
    // 7. FINAL RESPONSE
    // ==========================================

    return NextResponse.json({
      success: weatherAvailable || marineAvailable,

      availability: {
        weather: weatherAvailable,
        marine: marineAvailable
      },

      weather,
      uv,
      marine,

      timezone:
        weatherData?.timezone ??
        marineData?.timezone ??
        null,

      updatedAt: new Date().toISOString(),

      notice
    });

  } catch (error) {
    console.error("Ocean API error:", error);

    return NextResponse.json(
      {
        success: false,

        availability: {
          weather: false,
          marine: false
        },

        weather: null,
        uv: null,
        marine: null,

        notice: {
          type: "unavailable",
          message:
            "Dữ liệu hiện chưa thể tải. Hãy thử lại sau hoặc ủng hộ website để góp phần duy trì hoạt động."
        }
      },
      { status: 200 }
    );
  }
}
