/**
 * Shared schedule overlap checker and booked-slot builder on `busy_blocks`.
 *
 * Handoff note for Sang (R1 / R7 / R4):
 * - Both proposal/booking checks (R1), reschedule checks (R7), and deposit confirmation
 *   re-checks (R4) use the same half-open interval overlap rule (`a.start < b.end && b.start < a.end`)
 *   against `busy_blocks`.
 * - `findSegmentConflicts(db, { date, segments, excludeBookingId })` accepts either the shared
 *   pool (`query`) or a `pg` transaction `client`, and skips existing blocks belonging to
 *   `excludeBookingId` so rescheduling a booking does not collide with itself.
 * - Feel free to import directly in `04-schedule` / `05-bookings` or extend if R1/R7 needs
 *   additional opening-hours or metadata checks.
 */

export function toMinutes(hhmm) {
  if (typeof hhmm !== 'string') return NaN;
  const match = /^(\d{2}):(\d{2})$/.exec(hhmm.trim());
  if (!match) return NaN;
  return Number(match[1]) * 60 + Number(match[2]);
}

export function intervalsOverlap(startA, endA, startB, endB) {
  const a0 = toMinutes(startA);
  const a1 = toMinutes(endA);
  const b0 = toMinutes(startB);
  const b1 = toMinutes(endB);
  if ([a0, a1, b0, b1].some(Number.isNaN)) return false;
  return a0 < b1 && b0 < a1;
}

export async function findSegmentConflicts(db, { date, segments, excludeBookingId = null }) {
  const list = Array.isArray(segments) ? segments : [];
  if (!date || list.length === 0) return [];

  const params = [date];
  let excludeSql = '';
  if (excludeBookingId) {
    params.push(excludeBookingId);
    excludeSql = `AND (booking_id IS NULL OR booking_id <> $2)`;
  }

  const { rows: existingBlocks } = await db.query(
    `SELECT id, resource_type, resource_id, start_time, end_time, kind, booking_id, label
     FROM busy_blocks
     WHERE date = $1
       ${excludeSql}`,
    params,
  );

  const conflicts = [];

  for (const seg of list) {
    if (!seg || !seg.startTime || !seg.endTime) continue;

    if (seg.staffId) {
      for (const blk of existingBlocks) {
        if (
          blk.resource_type === 'staff' &&
          blk.resource_id === seg.staffId &&
          intervalsOverlap(seg.startTime, seg.endTime, blk.start_time, blk.end_time)
        ) {
          const staffLabel = seg.staffName || seg.staffId;
          conflicts.push({
            resourceType: 'staff',
            resourceId: seg.staffId,
            resourceName: staffLabel,
            startTime: seg.startTime,
            endTime: seg.endTime,
            existingStart: blk.start_time,
            existingEnd: blk.end_time,
            label: blk.label,
            message: `Nhân viên ${staffLabel} đã có lịch trùng khung giờ ${blk.start_time}–${blk.end_time} ngày ${date}`,
          });
        }
      }
    }

    if (seg.roomId) {
      for (const blk of existingBlocks) {
        if (
          blk.resource_type === 'room' &&
          blk.resource_id === seg.roomId &&
          intervalsOverlap(seg.startTime, seg.endTime, blk.start_time, blk.end_time)
        ) {
          const roomLabel = seg.roomName || seg.roomId;
          conflicts.push({
            resourceType: 'room',
            resourceId: seg.roomId,
            resourceName: roomLabel,
            startTime: seg.startTime,
            endTime: seg.endTime,
            existingStart: blk.start_time,
            existingEnd: blk.end_time,
            label: blk.label,
            message: `${roomLabel} đã có lịch trùng khung giờ ${blk.start_time}–${blk.end_time} ngày ${date}`,
          });
        }
      }
    }
  }

  return conflicts;
}

export function buildBookedBlocksForBooking(booking) {
  const segments = Array.isArray(booking.segments) ? booking.segments : [];
  const blocks = [];

  segments.forEach((seg, idx) => {
    if (!seg) return;
    const taskLabel = seg.type === 'MAKEUP' ? 'Makeup' : 'Chụp ảnh';
    const label = `${booking.id} — ${taskLabel}`;

    if (seg.staffId) {
      blocks.push({
        id: `blk-${booking.id}-staff-${idx + 1}`,
        resourceType: 'staff',
        resourceId: seg.staffId,
        date: booking.date,
        startTime: seg.startTime,
        endTime: seg.endTime,
        kind: 'BOOKED',
        bookingId: booking.id,
        label,
      });
    }

    if (seg.roomId) {
      blocks.push({
        id: `blk-${booking.id}-room-${idx + 1}`,
        resourceType: 'room',
        resourceId: seg.roomId,
        date: booking.date,
        startTime: seg.startTime,
        endTime: seg.endTime,
        kind: 'BOOKED',
        bookingId: booking.id,
        label,
      });
    }
  });

  return blocks;
}
