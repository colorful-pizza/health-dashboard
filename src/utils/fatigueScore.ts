// ====================== 疲劳评分模型 ======================
export interface HealthData {
  Date: string;
  steps?: number;
  calories?: number;
  min_hr?: number;
  max_hr?: number;
  avg_hr?: number;
  avg_stress?: number;
  sleep_score?: number;
  sleep_total_duration?: number;     // 分钟
  sleep_deep_duration?: number;
  sleep_light_duration?: number;
  sleep_awake_duration?: number;
  max_stress?: number;
  min_stress?: number;
}

export interface ScreenData {
  date: string;
  total_time_minutes?: number;
}

export interface WeatherData {
  date: string;
  temp: number;        // ℃
  humidity: number;    // %
  condition?: string;
}

export interface FatigueResult {
  fatigue_score: number;     // 0-100
  sleep_fs: number;
  stress_fs: number;
  hr_fs: number;
  activity_fs: number;
  screen_fs: number;
  weather_fs: number;
  confidence: number;        // 0-1
  remark?: string;
}

/** 计算单日疲劳评分 */
export function calculateFatigueScore(
  health: HealthData | null,
  screen: ScreenData | null,
  weather: WeatherData | null
): FatigueResult {

  if (!health && !screen) {
    return { fatigue_score: 50, sleep_fs: 50, stress_fs: 50, hr_fs: 50, activity_fs: 50, screen_fs: 50, weather_fs: 30, confidence: 0.3, remark: "数据严重缺失" };
  }

  // ==================== 子分数计算（0-100，越高越累） ====================
  let sleep_fs = 40;
  let stress_fs = 40;
  let hr_fs = 40;
  let activity_fs = 40;
  let screen_fs = 30;
  let weather_fs = 20;

  let confidence = 1.0;

  // 1. 睡眠（权重最高）
  if (health?.sleep_total_duration) {
    const hours = health.sleep_total_duration / 60;
    const deepRatio = (health.sleep_deep_duration || 0) / Math.max(health.sleep_total_duration, 1);
    
    sleep_fs = Math.max(0, Math.min(100, 135 - hours * 14 - deepRatio * 35));
    if (hours < 5) sleep_fs += 25;
  } else {
    confidence *= 0.75;
    sleep_fs = 65; 
  }

  // 2. 压力
  if (health?.avg_stress !== undefined) {
    stress_fs = health.avg_stress;
  } else if (health?.max_stress) {
    stress_fs = health.max_stress * 0.85;
  } else {
    confidence *= 0.8;
  }

  // 3. 心率
  if (health?.avg_hr) {
    hr_fs = Math.max(0, (health.avg_hr - 62) * 2.8);
  } else if (health?.max_hr) {
    hr_fs = (health.max_hr - 110) * 1.2;
  }

  // 4. 活动量
  if (health?.calories) {
    const cal = health.calories;
    activity_fs = cal > 2800 ? 65 : cal < 1400 ? 55 : 35;
  } else if (health?.steps) {
    activity_fs = health.steps > 18000 ? 70 : health.steps < 4000 ? 60 : 35;
  }

  // 5. 屏幕使用时间
  if (screen?.total_time_minutes) {
    const hours = screen.total_time_minutes / 60;
    screen_fs = Math.min(100, hours * 9.5);
    if (hours > 10) screen_fs += 15;
  } else {
    confidence *= 0.85;
  }

  // 6. 天气
  if (weather) {
    if (weather.temp >= 32 || weather.humidity >= 85) weather_fs = 60;
    else if (weather.temp >= 30 || weather.humidity >= 80) weather_fs = 45;
    else if (weather.temp >= 28 || weather.humidity >= 70) weather_fs = 30;
  }

  // ==================== 加权求和 ====================
  let score = 
    0.32 * sleep_fs +
    0.22 * stress_fs +
    0.15 * hr_fs +
    0.13 * activity_fs +
    0.10 * screen_fs +
    0.08 * weather_fs;

  // 非线性惩罚
  if ((health?.sleep_total_duration || 0) / 60 < 5.5) score += 12;
  if (stress_fs > 82) score += 10;
  if (screen?.total_time_minutes && screen.total_time_minutes / 60 > 11) score += 8;

  const finalScore = Math.max(0, Math.min(100, Math.round(score)));

  return {
    fatigue_score: finalScore,
    sleep_fs: Math.round(sleep_fs),
    stress_fs: Math.round(stress_fs),
    hr_fs: Math.round(hr_fs),
    activity_fs: Math.round(activity_fs),
    screen_fs: Math.round(screen_fs),
    weather_fs: Math.round(weather_fs),
    confidence: Math.max(0.3, Math.round(confidence * 100) / 100),
    remark: finalScore > 75 ? "高度疲劳，建议优先恢复" : finalScore > 55 ? "中度疲劳" : "恢复良好"
  };
}
