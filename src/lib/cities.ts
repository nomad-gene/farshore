// Representative city per IANA time zone. We never store precise coordinates or IPs:
// the browser's time zone picks a city, and the user can choose another one.
export type City = {
  tz: string;
  ko: string;
  en: string;
  country: string; // Korean name
  countryEn: string;
  lat: number;
  lng: number;
};

export const CITIES: City[] = [
  { tz: "Asia/Seoul", ko: "서울", en: "Seoul", country: "대한민국", countryEn: "South Korea", lat: 37.57, lng: 126.98 },
  { tz: "Asia/Tokyo", ko: "도쿄", en: "Tokyo", country: "일본", countryEn: "Japan", lat: 35.68, lng: 139.69 },
  { tz: "Asia/Shanghai", ko: "상하이", en: "Shanghai", country: "중국", countryEn: "China", lat: 31.23, lng: 121.47 },
  { tz: "Asia/Hong_Kong", ko: "홍콩", en: "Hong Kong", country: "홍콩", countryEn: "Hong Kong", lat: 22.32, lng: 114.17 },
  { tz: "Asia/Taipei", ko: "타이베이", en: "Taipei", country: "대만", countryEn: "Taiwan", lat: 25.03, lng: 121.57 },
  { tz: "Asia/Manila", ko: "마닐라", en: "Manila", country: "필리핀", countryEn: "Philippines", lat: 14.6, lng: 120.98 },
  { tz: "Asia/Bangkok", ko: "방콕", en: "Bangkok", country: "태국", countryEn: "Thailand", lat: 13.76, lng: 100.5 },
  { tz: "Asia/Ho_Chi_Minh", ko: "호찌민", en: "Ho Chi Minh City", country: "베트남", countryEn: "Vietnam", lat: 10.82, lng: 106.63 },
  { tz: "Asia/Singapore", ko: "싱가포르", en: "Singapore", country: "싱가포르", countryEn: "Singapore", lat: 1.35, lng: 103.82 },
  { tz: "Asia/Jakarta", ko: "자카르타", en: "Jakarta", country: "인도네시아", countryEn: "Indonesia", lat: -6.2, lng: 106.85 },
  { tz: "Asia/Kolkata", ko: "뭄바이", en: "Mumbai", country: "인도", countryEn: "India", lat: 19.08, lng: 72.88 },
  { tz: "Asia/Dhaka", ko: "다카", en: "Dhaka", country: "방글라데시", countryEn: "Bangladesh", lat: 23.81, lng: 90.41 },
  { tz: "Asia/Kathmandu", ko: "카트만두", en: "Kathmandu", country: "네팔", countryEn: "Nepal", lat: 27.72, lng: 85.32 },
  { tz: "Asia/Karachi", ko: "카라치", en: "Karachi", country: "파키스탄", countryEn: "Pakistan", lat: 24.86, lng: 67.0 },
  { tz: "Asia/Dubai", ko: "두바이", en: "Dubai", country: "아랍에미리트", countryEn: "UAE", lat: 25.2, lng: 55.27 },
  { tz: "Asia/Tehran", ko: "테헤란", en: "Tehran", country: "이란", countryEn: "Iran", lat: 35.69, lng: 51.39 },
  { tz: "Europe/Istanbul", ko: "이스탄불", en: "Istanbul", country: "튀르키예", countryEn: "Türkiye", lat: 41.01, lng: 28.98 },
  { tz: "Europe/Moscow", ko: "모스크바", en: "Moscow", country: "러시아", countryEn: "Russia", lat: 55.76, lng: 37.62 },
  { tz: "Europe/Kyiv", ko: "키이우", en: "Kyiv", country: "우크라이나", countryEn: "Ukraine", lat: 50.45, lng: 30.52 },
  { tz: "Europe/Athens", ko: "아테네", en: "Athens", country: "그리스", countryEn: "Greece", lat: 37.98, lng: 23.73 },
  { tz: "Europe/Warsaw", ko: "바르샤바", en: "Warsaw", country: "폴란드", countryEn: "Poland", lat: 52.23, lng: 21.01 },
  { tz: "Europe/Berlin", ko: "베를린", en: "Berlin", country: "독일", countryEn: "Germany", lat: 52.52, lng: 13.4 },
  { tz: "Europe/Stockholm", ko: "스톡홀름", en: "Stockholm", country: "스웨덴", countryEn: "Sweden", lat: 59.33, lng: 18.07 },
  { tz: "Europe/Amsterdam", ko: "암스테르담", en: "Amsterdam", country: "네덜란드", countryEn: "Netherlands", lat: 52.37, lng: 4.9 },
  { tz: "Europe/Paris", ko: "파리", en: "Paris", country: "프랑스", countryEn: "France", lat: 48.86, lng: 2.35 },
  { tz: "Europe/Rome", ko: "로마", en: "Rome", country: "이탈리아", countryEn: "Italy", lat: 41.9, lng: 12.5 },
  { tz: "Europe/Madrid", ko: "마드리드", en: "Madrid", country: "스페인", countryEn: "Spain", lat: 40.42, lng: -3.7 },
  { tz: "Europe/Lisbon", ko: "리스본", en: "Lisbon", country: "포르투갈", countryEn: "Portugal", lat: 38.72, lng: -9.14 },
  { tz: "Europe/London", ko: "런던", en: "London", country: "영국", countryEn: "United Kingdom", lat: 51.51, lng: -0.13 },
  { tz: "Europe/Dublin", ko: "더블린", en: "Dublin", country: "아일랜드", countryEn: "Ireland", lat: 53.35, lng: -6.26 },
  { tz: "Atlantic/Reykjavik", ko: "레이캬비크", en: "Reykjavik", country: "아이슬란드", countryEn: "Iceland", lat: 64.15, lng: -21.94 },
  { tz: "Africa/Cairo", ko: "카이로", en: "Cairo", country: "이집트", countryEn: "Egypt", lat: 30.04, lng: 31.24 },
  { tz: "Africa/Lagos", ko: "라고스", en: "Lagos", country: "나이지리아", countryEn: "Nigeria", lat: 6.52, lng: 3.38 },
  { tz: "Africa/Nairobi", ko: "나이로비", en: "Nairobi", country: "케냐", countryEn: "Kenya", lat: -1.29, lng: 36.82 },
  { tz: "Africa/Casablanca", ko: "카사블랑카", en: "Casablanca", country: "모로코", countryEn: "Morocco", lat: 33.57, lng: -7.59 },
  { tz: "Africa/Johannesburg", ko: "요하네스버그", en: "Johannesburg", country: "남아프리카공화국", countryEn: "South Africa", lat: -26.2, lng: 28.05 },
  { tz: "America/New_York", ko: "뉴욕", en: "New York", country: "미국", countryEn: "United States", lat: 40.71, lng: -74.01 },
  { tz: "America/Toronto", ko: "토론토", en: "Toronto", country: "캐나다", countryEn: "Canada", lat: 43.65, lng: -79.38 },
  { tz: "America/Chicago", ko: "시카고", en: "Chicago", country: "미국", countryEn: "United States", lat: 41.88, lng: -87.63 },
  { tz: "America/Denver", ko: "덴버", en: "Denver", country: "미국", countryEn: "United States", lat: 39.74, lng: -104.99 },
  { tz: "America/Los_Angeles", ko: "로스앤젤레스", en: "Los Angeles", country: "미국", countryEn: "United States", lat: 34.05, lng: -118.24 },
  { tz: "America/Vancouver", ko: "밴쿠버", en: "Vancouver", country: "캐나다", countryEn: "Canada", lat: 49.28, lng: -123.12 },
  { tz: "America/Anchorage", ko: "앵커리지", en: "Anchorage", country: "미국", countryEn: "United States", lat: 61.22, lng: -149.9 },
  { tz: "Pacific/Honolulu", ko: "호놀룰루", en: "Honolulu", country: "미국", countryEn: "United States", lat: 21.31, lng: -157.86 },
  { tz: "America/Mexico_City", ko: "멕시코시티", en: "Mexico City", country: "멕시코", countryEn: "Mexico", lat: 19.43, lng: -99.13 },
  { tz: "America/Bogota", ko: "보고타", en: "Bogotá", country: "콜롬비아", countryEn: "Colombia", lat: 4.71, lng: -74.07 },
  { tz: "America/Lima", ko: "리마", en: "Lima", country: "페루", countryEn: "Peru", lat: -12.05, lng: -77.04 },
  { tz: "America/Santiago", ko: "산티아고", en: "Santiago", country: "칠레", countryEn: "Chile", lat: -33.45, lng: -70.67 },
  { tz: "America/Sao_Paulo", ko: "상파울루", en: "São Paulo", country: "브라질", countryEn: "Brazil", lat: -23.55, lng: -46.63 },
  { tz: "America/Argentina/Buenos_Aires", ko: "부에노스아이레스", en: "Buenos Aires", country: "아르헨티나", countryEn: "Argentina", lat: -34.6, lng: -58.38 },
  { tz: "Australia/Sydney", ko: "시드니", en: "Sydney", country: "호주", countryEn: "Australia", lat: -33.87, lng: 151.21 },
  { tz: "Australia/Melbourne", ko: "멜버른", en: "Melbourne", country: "호주", countryEn: "Australia", lat: -37.81, lng: 144.96 },
  { tz: "Australia/Perth", ko: "퍼스", en: "Perth", country: "호주", countryEn: "Australia", lat: -31.95, lng: 115.86 },
  { tz: "Pacific/Auckland", ko: "오클랜드", en: "Auckland", country: "뉴질랜드", countryEn: "New Zealand", lat: -36.85, lng: 174.76 },
];

const BY_TZ = new Map(CITIES.map((c) => [c.tz, c]));

// Time zones that should map onto a listed city rather than the default.
const ALIASES: Record<string, string> = {
  "Asia/Calcutta": "Asia/Kolkata",
  "Asia/Saigon": "Asia/Ho_Chi_Minh",
  "Europe/Kiev": "Europe/Kyiv",
  "Asia/Chongqing": "Asia/Shanghai",
  "Asia/Pyongyang": "Asia/Seoul",
  "Asia/Osaka": "Asia/Tokyo",
  "Europe/Brussels": "Europe/Amsterdam",
  "Europe/Vienna": "Europe/Berlin",
  "Europe/Zurich": "Europe/Berlin",
  "Europe/Prague": "Europe/Warsaw",
  "Europe/Oslo": "Europe/Stockholm",
  "Europe/Copenhagen": "Europe/Stockholm",
  "Europe/Helsinki": "Europe/Stockholm",
  "America/Montreal": "America/Toronto",
  "America/Phoenix": "America/Denver",
  "Australia/Brisbane": "Australia/Sydney",
  "US/Eastern": "America/New_York",
  "US/Pacific": "America/Los_Angeles",
};

export const DEFAULT_TZ = "Asia/Seoul";

export function resolveCity(tz: string | null | undefined): City {
  if (!tz) return BY_TZ.get(DEFAULT_TZ)!;
  const direct = BY_TZ.get(tz) ?? BY_TZ.get(ALIASES[tz] ?? "");
  if (direct) return direct;
  // Same region prefix: pick the first city in that region, else the default.
  const region = tz.split("/")[0];
  return CITIES.find((c) => c.tz.startsWith(region + "/")) ?? BY_TZ.get(DEFAULT_TZ)!;
}
