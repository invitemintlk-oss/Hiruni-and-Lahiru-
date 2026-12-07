// ---------------------------------------------------------------------------
// Central wedding configuration — every component reads from here.
// ---------------------------------------------------------------------------

export const WEDDING = {
  bride: {
    name: 'Hiruni',
    father: 'Mr. Upali Peiris',
    mother: 'Mrs. Rohini Dhamayanthi',
  },
  groom: {
    name: 'Lahiru',
    father: 'Mr. Jayarathna Kottage',
    mother: 'Mrs. Ramani Thusharika',
  },

  // 28/01/2027 (Thursday) — Poruwa ceremony at 10.00 AM (Sri Lanka time)
  dateISO: '2027-01-28T10:00:00+05:30',
  dayName: 'Thursday',
  dateLong: 'January 28, 2027',
  dateShort: '28 . 01 . 2027',
  dateWithDay: 'Thursday, January 28',
  yearInWords: 'The Year Two Thousand Twenty Seven',
  monthYear: 'January 2027',

  venue: {
    name: 'Hotel Grand Royal Pinnalanda',
    area: 'Near Elephant Orphanage',
    city: 'Rambukkana',
    mapQuery: 'Hotel Grand Royal Pinnalanda, Rambukkana, Sri Lanka',
  },

  schedule: {
    poruwa: '10:00 AM',
    buffet: '12:30 PM',
    sendOff: '04:00 PM',
  },
} as const;

export const COUPLE_TITLE = `${WEDDING.bride.name} & ${WEDDING.groom.name}`;

export const MAP_EMBED_URL = `https://maps.google.com/maps?q=${encodeURIComponent(
  WEDDING.venue.mapQuery,
)}&t=&z=15&ie=UTF8&iwloc=&output=embed`;

export const MAP_LINK_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  WEDDING.venue.mapQuery,
)}`;

// Google Apps Script web-app URL (Deploy → Web app → copy the /exec URL).
// Either set VITE_GOOGLE_APPS_SCRIPT_URL in a .env file / Vercel env vars,
// or paste the URL directly into the fallback string below.
export const GOOGLE_SCRIPT_URL: string =
  import.meta.env?.VITE_GOOGLE_APPS_SCRIPT_URL ||
  'https://script.google.com/macros/s/AKfycbzVZ1W57BzcXJ2_iP5TaZdlErPL5exVgpV32oQh6u-E077oNJNSwUAPWATS4CYDwFdJ_w/exec';

// ---------------------------------------------------------------------------
// Guest personalisation
// ---------------------------------------------------------------------------

export const PREFIXES = ['Mr.', 'Mrs.', 'Miss', 'Mr. & Mrs.', 'Family', 'Dear'] as const;
export type Prefix = (typeof PREFIXES)[number];

/**
 * Combine a prefix and a name into the name shown to the guest.
 * "Dear" is a message-style option, so it adds nothing to the name itself —
 * the greeting already starts with "Dear".
 */
export function buildDisplayName(prefix: Prefix, rawName: string): string {
  const name = rawName.trim().replace(/\s+/g, ' ');
  if (!name) return '';
  switch (prefix) {
    case 'Family':
      return `${name} and Family`;
    case 'Dear':
      return name;
    default:
      return `${prefix} ${name}`;
  }
}

/** The personalised link: {baseURL}/{displayName}, safely URL-encoded. */
export function buildInviteLink(baseUrl: string, displayName: string): string {
  return `${baseUrl.replace(/\/+$/, '')}/${encodeURIComponent(displayName)}`;
}

export function buildInviteMessage(displayName: string, link: string): string {
  return `Dear ${displayName}

Together, let us celebrate the beginning of forever 💍♥️

With the blessings of our beloved families, we joyfully invite you to be part of one of the most precious moments of our lives as we begin our journey together.

Your presence and blessings would make our special day even more memorable.

Please find our wedding invitation and celebration details through the link below:

🌸${link}

We look forward to sharing this beautiful occasion with you.

With love,
${WEDDING.groom.name} & ${WEDDING.bride.name} 🤍`;
}

/**
 * Read the guest's display name from the current URL.
 * Supports the new path format (/Mr.%20Sanjaya) and the legacy
 * query format (?prefix=Mr.&name=Sanjaya).
 */
export function getGuestDisplayName(): string | null {
  const params = new URLSearchParams(window.location.search);
  const legacyName = params.get('name');
  if (legacyName) {
    const legacyPrefix = params.get('prefix');
    return [legacyPrefix, legacyName].filter(Boolean).join(' ').trim() || null;
  }

  const segment = window.location.pathname.replace(/^\/+|\/+$/g, '');
  if (!segment || segment.toLowerCase() === 'admin') return null;
  try {
    const decoded = decodeURIComponent(segment).trim();
    return decoded || null;
  } catch {
    return null;
  }
}
