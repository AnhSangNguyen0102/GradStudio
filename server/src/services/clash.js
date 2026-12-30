// R1: clash check by person and room, with plain Vietnamese reasons and free alternatives.
// Two ranges overlap when a.start < b.end && b.start < a.end (lib/schedule.js).
import { getSettings } from '../data/admin.repo.js';
import { listBlocksForDate } from '../data/schedule.repo.js';
import { query } from '../db/pool.js';
import { findSegmentConflicts, intervalsOverlap } from '../lib/schedule.js';
import { addDays, displayDate, fromMinutes, isoWeekday, toMinutes } from '../lib/schedule-input.js';

const MAX_SUGGESTIONS = 3;
const SEARCH_DAYS = 7;
const STEP_MINUTES = 60;
// Studio lunch break: suggestions never fall in it (docs/DECISIONS.md, 2026-12-18).
// It only shapes suggestions; a time the Admin sends over lunch is checked like any other.
const LUNCH_BREAK = { startTime: '12:00', endTime: '13:00' };

const overlapsLunch = (segments) =>
  segments.some((seg) =>
    intervalsOverlap(seg.startTime, seg.endTime, LUNCH_BREAK.startTime, LUNCH_BREAK.endTime),
  );

const ROLE_LABELS = {
  MAKEUP: 'Chuyên viên trang điểm',
  PHOTOGRAPHER: 'Nhiếp ảnh gia',
};

function staffRoleLabel(staff) {
  return (staff && ROLE_LABELS[staff.specialty]) || 'Nhân viên';
}

function describeConflict(raw, resources) {
  const isStaff = raw.resourceType === 'staff';
  const resource = isStaff
    ? resources.staff.get(raw.resourceId)
    : resources.rooms.get(raw.resourceId);
  const name = resource ? resource.name : raw.resourceId;
  const busy = `${raw.existingStart}–${raw.existingEnd}`;
  const reason = isStaff
    ? `${staffRoleLabel(resource)} ${name} bận từ ${raw.existingStart} đến ${raw.existingEnd}.`
    : `${name} đã có lịch từ ${raw.existingStart} đến ${raw.existingEnd}.`;
  const short = isStaff
    ? `${staffRoleLabel(resource).toLowerCase()} ${name} bận ${busy}`
    : `${name} đã có lịch ${busy}`;

  return {
    conflict: {
      resourceType: raw.resourceType,
      resourceId: raw.resourceId,
      resourceName: name,
      requestedStart: raw.startTime,
      requestedEnd: raw.endTime,
      busyStart: raw.existingStart,
      busyEnd: raw.existingEnd,
      reason,
    },
    short,
  };
}

// One line for a 409: "chuyên viên trang điểm Mai bận 08:00–12:00; Phòng B đã có lịch …".
export function conflictSummary(raw, resources) {
  return [...new Set(raw.map((c) => describeConflict(c, resources).short))].join('; ');
}

export function segmentLabel(segments) {
  return segments
    .map((seg) => {
      const what = seg.type === 'MAKEUP' ? 'Trang điểm' : 'Chụp';
      const who = seg.roomName ? `${seg.staffName} · ${seg.roomName}` : seg.staffName;
      return `${what} ${seg.startTime}–${seg.endTime} (${who})`;
    })
    .join(' · ');
}

function openingHoursFor(settings, date) {
  const list = settings && Array.isArray(settings.openingHours) ? settings.openingHours : [];
  const day = list.find((d) => d.weekday === isoWeekday(date));
  if (!day || day.isClosed) return null;
  return { open: day.open, close: day.close };
}

export async function getOpeningHours(date) {
  return openingHoursFor(await getSettings(), date);
}

function isFreeInMemory(segments, blocks, excludeBookingId) {
  return segments.every((seg) =>
    blocks.every((blk) => {
      if (excludeBookingId && blk.bookingId === excludeBookingId) return true;
      const sameResource =
        (blk.resourceType === 'staff' && blk.resourceId === seg.staffId) ||
        (blk.resourceType === 'room' && seg.roomId && blk.resourceId === seg.roomId);
      return (
        !sameResource || !intervalsOverlap(seg.startTime, seg.endTime, blk.startTime, blk.endTime)
      );
    }),
  );
}

// Same people, rooms and lengths, moved to other start times within opening hours:
// first on the requested day, then on the following days.
async function findSuggestions({ date, segments, excludeBookingId }) {
  const settings = await getSettings();
  const first = Math.min(...segments.map((s) => toMinutes(s.startTime)));
  const last = Math.max(...segments.map((s) => toMinutes(s.endTime)));
  const span = last - first;
  const suggestions = [];

  for (let d = 0; d < SEARCH_DAYS && suggestions.length < MAX_SUGGESTIONS; d += 1) {
    const day = addDays(date, d);
    const hours = openingHoursFor(settings, day);
    if (!hours) continue;
    const blocks = await listBlocksForDate(day);

    for (
      let start = toMinutes(hours.open);
      start + span <= toMinutes(hours.close) && suggestions.length < MAX_SUGGESTIONS;
      start += STEP_MINUTES
    ) {
      if (d === 0 && start === first) continue;
      const shift = start - first;
      const moved = segments.map((seg) => ({
        ...seg,
        startTime: fromMinutes(toMinutes(seg.startTime) + shift),
        endTime: fromMinutes(toMinutes(seg.endTime) + shift),
      }));
      if (overlapsLunch(moved)) continue;
      if (!isFreeInMemory(moved, blocks, excludeBookingId)) continue;
      const label = segmentLabel(moved);
      suggestions.push({
        label: d === 0 ? label : `${displayDate(day)}: ${label}`,
        date: day,
        segments: moved,
      });
    }
  }
  return suggestions;
}

/**
 * @param {{ date: string, segments: object[], excludeBookingId?: string|null }} input
 *   segments already validated and carrying staffName / roomName
 * @param {{ staff: Map, rooms: Map }} resources
 */
export async function checkClash({ date, segments, excludeBookingId = null }, resources) {
  const raw = await findSegmentConflicts({ query }, { date, segments, excludeBookingId });

  if (raw.length === 0) {
    return {
      hasClash: false,
      summary: 'Khung giờ trống, đủ nhân sự và phòng chụp.',
      conflicts: [],
      suggestions: [],
    };
  }

  const described = raw.map((c) => describeConflict(c, resources));
  const at = described[0].conflict.requestedStart;
  return {
    hasClash: true,
    summary: `Trùng lịch lúc ${at} ngày ${displayDate(date)}: ${described.map((d) => d.short).join('; ')}.`,
    conflicts: described.map((d) => d.conflict),
    suggestions: await findSuggestions({ date, segments, excludeBookingId }),
  };
}
