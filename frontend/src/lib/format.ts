const dateFormatter = new Intl.DateTimeFormat("es-VE", { day: "2-digit", month: "2-digit", year: "numeric" });
const kilometreFormatter = new Intl.NumberFormat("es-VE", { maximumFractionDigits: 1 });
const timeFormatter = new Intl.DateTimeFormat("es-VE", { hour: "2-digit", minute: "2-digit", hour12: false });
const numberFormatter = new Intl.NumberFormat("es-VE", { maximumFractionDigits: 0 });

export function formatDate(value: string): string {
  return dateFormatter.format(new Date(value));
}

export function formatTime(value: string): string {
  return timeFormatter.format(new Date(value));
}

export function formatDateTime(value: string): string {
  return formatDate(value) + " " + formatTime(value);
}

export function formatNumber(value: number): string {
  return numberFormatter.format(value);
}

export function formatCoordinate(value: number): string {
  return value.toLocaleString("es-VE", { minimumFractionDigits: 3, maximumFractionDigits: 3 });
}

export function formatRouteDistance(meters: number): string {
  if (meters < 1000) return `${Math.round(meters)} m`;
  return `${kilometreFormatter.format(meters / 1000)} km`;
}

export function formatRouteDuration(seconds: number): string {
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return remainingMinutes === 0 ? `${hours} h` : `${hours} h ${remainingMinutes} min`;
}
