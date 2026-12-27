const WEEK = ["일", "월", "화", "수", "목", "금", "토"] as const;
const WEEK_EN = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"] as const;

export function parseWedding(date: string, time: string) {
  const [year, month, day] = date.split("-").map(Number);
  const [hour, minute] = time.split(":").map(Number);
  return new Date(year, month - 1, day, hour, minute, 0, 0);
}

export function formatDot(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}. ${month}. ${day}`;
}

export function formatKoreanDate(date: Date) {
  return `${date.getFullYear()}년 ${date.getMonth() + 1}월 ${date.getDate()}일 ${WEEK[date.getDay()]}요일`;
}

export function formatTime(date: Date) {
  const hour = date.getHours();
  const minute = date.getMinutes();
  const period = hour < 12 ? "오전" : "오후";
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  if (minute === 0) return `${period} ${hour12}시`;
  return `${period} ${hour12}시 ${minute}분`;
}

export function weekdayEn(date: Date) {
  return WEEK_EN[date.getDay()];
}

export function calendarCells(date: Date) {
  const year = date.getFullYear();
  const monthIndex = date.getMonth();
  const firstDow = new Date(year, monthIndex, 1).getDay();
  const count = new Date(year, monthIndex + 1, 0).getDate();
  const cells: (number | null)[] = [
    ...Array.from({ length: firstDow }, () => null),
    ...Array.from({ length: count }, (_, index) => index + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);
  return { year, month: monthIndex + 1, cells };
}

export function ddayLabel(target: Date, now: Date) {
  const startTarget = new Date(target.getFullYear(), target.getMonth(), target.getDate());
  const startNow = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diff = Math.round((startTarget.getTime() - startNow.getTime()) / 86400000);
  if (diff > 0) return `결혼식이 ${diff}일 남았습니다`;
  if (diff === 0) return "오늘, 저희가 결혼합니다";
  return `함께한 지 ${Math.abs(diff)}일이 되었습니다`;
}

function stamp(date: Date) {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}T${pad(date.getHours())}${pad(date.getMinutes())}00`;
}

export function googleCalendarUrl(title: string, start: Date, location: string, details: string) {
  const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: title,
    dates: `${stamp(start)}/${stamp(end)}`,
    location,
    details,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
