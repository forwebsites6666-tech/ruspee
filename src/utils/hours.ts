import { UI_TRANSLATIONS } from '../i18n/translations.ts';
import type { DayHours, Language, ProductPriceOption } from '../types.ts';

export interface OpenStatus {
  isOpenNow: boolean;
  headline: string;
  detail: string;
}

function parseTimeToMinutes(hhmm: string): number {
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return 0;
  return h * 60 + m;
}

export function formatTime12h(hhmm: string): string {
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return hhmm;
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${suffix}`;
}

export function computeOpenStatus(openingHours: DayHours[], lang: Language = 'en'): OpenStatus {
  const t = UI_TRANSLATIONS[lang];
  if (!openingHours || openingHours.length === 0) {
    return { isOpenNow: false, headline: t.hours.unavailable, detail: '' };
  }

  const now = new Date();
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Africa/Algiers',
    weekday: 'long',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  const parts = formatter.formatToParts(now);
  const weekday = parts.find((p) => p.type === 'weekday')?.value ?? 'Monday';
  const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? '0') % 24;
  const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? '0');
  const nowMinutes = hour * 60 + minute;

  const dayIndex = openingHours.findIndex((d) => d.day.toLowerCase() === weekday.toLowerCase());
  const today = dayIndex >= 0 ? openingHours[dayIndex] : openingHours[0];
  const localizedToday = t.days[today.day] || today.day;

  if (today.isOpen) {
    const openMin = parseTimeToMinutes(today.openTime);
    const closeMin = parseTimeToMinutes(today.closeTime);
    if (nowMinutes >= openMin && nowMinutes < closeMin) {
      return {
        isOpenNow: true,
        headline: t.hours.openNow,
        detail: `${t.hours.closesAt} ${formatTime12h(today.closeTime)} · ${t.hours.algiersTime}`,
      };
    }
    if (nowMinutes < openMin) {
      return {
        isOpenNow: false,
        headline: t.hours.closedRightNow,
        detail: `${t.hours.opensTodayAt} ${formatTime12h(today.openTime)}`,
      };
    }
  }

  for (let offset = 1; offset <= 7; offset++) {
    const idx = ((dayIndex >= 0 ? dayIndex : 0) + offset) % openingHours.length;
    const candidate = openingHours[idx];
    if (candidate && candidate.isOpen) {
      const localizedCand = t.days[candidate.day] || candidate.day;
      return {
        isOpenNow: false,
        headline: today.isOpen ? t.hours.closedForNight : `${t.hours.closedOnDay} ${localizedToday}`,
        detail:
          offset === 1
            ? `${t.hours.opensTomorrowAt} ${formatTime12h(candidate.openTime)}`
            : `${t.hours.opensDayAt} ${localizedCand} ${formatTime12h(candidate.openTime)}`,
      };
    }
  }

  return {
    isOpenNow: false,
    headline: t.hours.currentlyClosed,
    detail: t.hours.checkSchedule,
  };
}

export function formatPriceOption(option: ProductPriceOption): string {
  if (option.note && (option.priceDzd === 0 || option.priceDzd === null)) {
    return option.note;
  }
  if (option.priceDzd === null) {
    return option.note ?? '';
  }
  return `${option.priceDzd.toLocaleString('en-US')} DA`;
}

export function sanitizeTelephoneHref(phone: string): string {
  const cleaned = phone.replace(/[^+\d]/g, '');
  return `tel:${cleaned}`;
}
