
import { NextRequest, NextResponse } from "next/server";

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
    // 1. OPEN-METEO API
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

    weatherUrl.searchParams.set(
      "hourly",
      "uv_index"
    );

    weatherUrl.searchParams.set(
      "daily",
      "uv_index_max,sunrise,sunset"
    );

    weatherUrl.searchParams.set("forecast_days", "1");
    weatherUrl.searchParams.set("timezone", "auto");

    // ==========================================
    // 2. FETCH DATA
    // ==========================================

    const response = await fetch(weatherUrl.toString(), {
      next: {
        revalidate: 1800
      }
    });

    if (!response.ok) {
      throw new Error("Không lấy được dữ liệu thời tiết");
    }

    const result = await response.json();

    const current = result.current;

    if (!current) {
      throw new Error("API không trả về dữ liệu hiện tại");
    }

    // ==========================================
    // 3. XÁC ĐỊNH NGÀY / ĐÊM
    // ==========================================

    const currentTime: string | undefined = current.time;

    const sunrise: string | undefined =
      result.daily?.sunrise?.[0];

    const sunset: string | undefined =
      result.daily?.sunset?.[0];

    let isDay: number;

    if (current.is_day === 1 || current.is_day === 0) {
      isDay = current.is_day;
    } else if (currentTime && sunrise && sunset) {
      isDay =
        currentTime >= sunrise && currentTime < sunset
          ? 1
          : 0;
    } else {
      // Giá trị dự phòng, không để null.
      isDay = 0;
    }

    // ==========================================
    // 4. LẤY UV HIỆN TẠI
    // ==========================================

    const hourlyTimes: string[] =
      result.hourly?.time ?? [];

    const hourlyUV: number[] =
      result.hourly?.uv_index ?? [];

    let closestIndex = -1;
    let closestDifference = Infinity;

    const toComparableTime = (time: string): number => {
      const normalized =
        /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(time)
          ? `${time}:00Z`
          : time;

      return Date.parse(normalized);
    };

    if (currentTime) {
      const currentTimestamp =
        toComparableTime(currentTime);

      hourlyTimes.forEach((time, index) => {
        const timestamp = toComparableTime(time);

        const difference = Math.abs(
          timestamp - currentTimestamp
        );

        if (
          Number.isFinite(difference) &&
          difference < closestDifference
        ) {
          closestDifference = difference;
          closestIndex = index;
        }
      });
    }

    const currentUV =
      closestIndex >= 0
        ? Number(hourlyUV[closestIndex] ?? 0)
        : 0;

    const uvTime =
      closestIndex >= 0
        ? hourlyTimes[closestIndex]
        : null;

    const maxUV = Number(
      result.daily?.uv_index_max?.[0] ?? 0
    );

    // ==========================================
    // 5. RESPONSE ĐỒNG BỘ
    // ==========================================

    return NextResponse.json({
      weather: {
        temperature: Number(current.temperature_2m ?? 0),

        weatherCode: Number(current.weather_code ?? -1),

        apparentTemperature: Number(
          current.apparent_temperature ?? 0
        ),

        humidity: Number(
          current.relative_humidity_2m ?? 0
        ),

        cloudCover: Number(
          current.cloud_cover ?? 0
        ),

        windSpeed: Number(
          current.wind_speed_10m ?? 0
        ),

        windDirection: Number(
          current.wind_direction_10m ?? 0
        ),

        isDay
      },

      uv: {
        value: currentUV,
        max: maxUV,
        level: getUVLevel(currentUV),
        time: uvTime
      },

      timezone: result.timezone ?? "auto",

      updatedAt: new Date().toISOString()
    });

  } catch (error) {
    console.error("Ocean API error:", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Không thể lấy dữ liệu thời tiết"
      },
      { status: 500 }
    );
  }
}

// ==========================================
// UV LEVEL
// ==========================================

function getUVLevel(uv: number) {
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
