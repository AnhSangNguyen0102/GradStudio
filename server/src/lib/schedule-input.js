// Validation shared by 03-chat (proposals), 04-schedule (clash check) and 05-bookings:
// a date and 1–5 time segments, each with a staff member and (for a shoot) a room.

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]\d|2[0-3]):([0-5]\d)$/;
export const ID_RE = /^[A-Za-z0-9-]{2,64}$/;
const SEGMENT_TYPES = new Set(['MAKEUP', 'SHOOT']);

export function isValidDate(value) {
  if (typeof value !== 'string') return false;
  if (!DATE_RE.test(value)) return false;
  // Parsed as text: Date.UTC() would read the years 0-99 as 1900-1999.
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

// The day in the studio (UTC+7) at an instant, as YYYY-MM-DD.
export function studioDate(instant) {
  return new Date(instant.getTime() + 7 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

export function isValidTime(value) {
  return typeof value === 'string' && TIME_RE.test(value);
}

export function toMinutes(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

export function fromMinutes(total) {
  const h = String(Math.floor(total / 60)).padStart(2, '0');
  const m = String(total % 60).padStart(2, '0');
  return `${h}:${m}`;
}

// "2026-10-24" -> "24/10/2026"
export function displayDate(date) {
  const [y, m, d] = date.split('-');
  return `${d}/${m}/${y}`;
}

// ISO weekday of a YYYY-MM-DD date: 1 = Monday ... 7 = Sunday (settings.openingHours).
export function isoWeekday(date) {
  const day = new Date(`${date}T00:00:00Z`).getUTCDay();
  return day === 0 ? 7 : day;
}

export function addDays(date, days) {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/**
 * Checks `date` and `segments` from a request body against the staff and rooms that exist.
 * Adds messages to `fields` (one per field) and returns the segments with staff and room
 * names filled in, or null when something is invalid.
 *
 * @param {object} body request body
 * @param {Record<string,string>} fields collects Vietnamese messages per field
 * @param {{ staff: Map<string, object>, rooms: Map<string, object> }} resources
 */
export function readDateAndSegments(body, fields, resources) {
  if (!isValidDate(body.date)) {
    fields.date = 'Ngày phải theo định dạng YYYY-MM-DD';
  }

  const raw = body.segments;
  if (!Array.isArray(raw) || raw.length < 1 || raw.length > 5) {
    fields.segments = 'Cần từ 1 đến 5 khung giờ (trang điểm hoặc chụp)';
    return null;
  }

  const segments = [];
  for (const seg of raw) {
    const problem = segmentProblem(seg, resources);
    if (problem) {
      fields.segments = problem;
      return null;
    }
    const staff = resources.staff.get(seg.staffId);
    const room = seg.roomId ? resources.rooms.get(seg.roomId) : null;
    segments.push({
      type: seg.type,
      startTime: seg.startTime,
      endTime: seg.endTime,
      staffId: staff.id,
      staffName: staff.name,
      roomId: room ? room.id : null,
      roomName: room ? room.name : null,
    });
  }
  return fields.date ? null : segments;
}

function segmentProblem(seg, { staff, rooms }) {
  if (!seg || typeof seg !== 'object' || Array.isArray(seg)) {
    return 'Mỗi khung giờ phải có loại, giờ bắt đầu, giờ kết thúc và nhân viên';
  }
  if (!SEGMENT_TYPES.has(seg.type)) {
    return 'Loại khung giờ chỉ nhận MAKEUP hoặc SHOOT';
  }
  if (!isValidTime(seg.startTime) || !isValidTime(seg.endTime)) {
    return 'Giờ phải theo định dạng HH:MM (24 giờ)';
  }
  if (toMinutes(seg.endTime) <= toMinutes(seg.startTime)) {
    return 'Giờ kết thúc phải sau giờ bắt đầu';
  }
  if (typeof seg.staffId !== 'string' || !staff.has(seg.staffId)) {
    return 'Nhân viên được chọn không tồn tại';
  }
  if (seg.roomId !== undefined && seg.roomId !== null) {
    if (typeof seg.roomId !== 'string' || !rooms.has(seg.roomId)) {
      return 'Phòng chụp được chọn không tồn tại';
    }
  } else if (seg.type === 'SHOOT') {
    return 'Khung giờ chụp cần chọn phòng chụp';
  }
  return null;
}

// Same people, rooms and times: used to compare a booking with the proposal the customer accepted.
export function sameSegments(a, b) {
  if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
  return a.every(
    (seg, i) =>
      seg.type === b[i].type &&
      seg.startTime === b[i].startTime &&
      seg.endTime === b[i].endTime &&
      seg.staffId === b[i].staffId &&
      (seg.roomId || null) === (b[i].roomId || null),
  );
}
