import request from 'supertest';
import { expect } from 'vitest';
import { query } from '../../src/db/pool.js';
import { buildBookedBlocksForBooking } from '../../src/lib/schedule.js';
import { upsertBookingFixture } from './fixtures.js';

// The G5 story: make-up 13:00–14:00 with Mai, shoot 14:00–16:00 with Tuấn in Phòng B.
export const STORY_SEGMENTS = [
  { type: 'MAKEUP', startTime: '13:00', endTime: '14:00', staffId: 'u-mai', roomId: null },
  { type: 'SHOOT', startTime: '14:00', endTime: '16:00', staffId: 'u-tuan', roomId: 'room-b' },
];

export const STORY_PROPOSAL = {
  packageId: 'pkg-tot-nghiep-premium',
  shootType: 'Tốt nghiệp cá nhân',
  extraIds: ['ext-makeup'],
  date: '2026-10-24',
  segments: STORY_SEGMENTS,
  note: '09:00 bị trùng vì Mai bận 08:00–12:00. Studio đề xuất trang điểm 13:00–14:00 với Mai và chụp 14:00–16:00 với Tuấn tại Phòng B.',
};

export const STORY_BOOKING_BODY = {
  packageId: 'pkg-tot-nghiep-premium',
  shootType: 'Tốt nghiệp cá nhân',
  extraIds: ['ext-makeup'],
  date: '2026-10-24',
  segments: STORY_SEGMENTS,
  notes: 'Khách chọn trang điểm nhẹ tông tự nhiên.',
};

// G3: the customer sends a booking request through the API.
export async function startConversation(app, customerToken, overrides = {}) {
  const res = await request(app)
    .post('/api/conversations')
    .set('Authorization', `Bearer ${customerToken}`)
    .send({
      serviceId: 'srv-tot-nghiep',
      shootType: 'Tốt nghiệp cá nhân',
      preferredDate: '2026-10-24',
      preferredTime: '09:00',
      extraIds: ['ext-makeup'],
      message: 'Gói tốt nghiệp có makeup còn lịch 24/10 lúc 09:00 không?',
      ...overrides,
    });
  expect(res.status).toBe(201);
  return res.body.conversation;
}

// G5: the Admin proposes a time in the conversation.
export async function proposeTime(app, adminToken, conversationId, overrides = {}) {
  const res = await request(app)
    .post(`/api/conversations/${conversationId}/proposals`)
    .set('Authorization', `Bearer ${adminToken}`)
    .send({ ...STORY_PROPOSAL, ...overrides });
  expect(res.status).toBe(201);
  return res.body.proposal;
}

// G6: the customer answers the proposal.
export function answerProposal(app, token, conversationId, proposalId, decision) {
  return request(app)
    .patch(`/api/conversations/${conversationId}/proposals/${proposalId}`)
    .set('Authorization', `Bearer ${token}`)
    .send({ decision });
}

export function createBooking(app, token, conversationId, overrides = {}) {
  return request(app)
    .post('/api/bookings')
    .set('Authorization', `Bearer ${token}`)
    .send({ conversationId, ...STORY_BOOKING_BODY, ...overrides });
}

// A booking whose deposit succeeded: the row plus the BOOKED blocks R4 writes for it.
export async function insertDepositPaidBooking(overrides = {}) {
  const booking = await upsertBookingFixture({
    status: 'BOOKED',
    paymentStatus: 'DEPOSIT_PAID',
    ...overrides,
  });
  for (const blk of buildBookedBlocksForBooking(booking)) {
    await query(
      `INSERT INTO busy_blocks (id, resource_type, resource_id, date, start_time, end_time, kind, booking_id, label)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [
        blk.id,
        blk.resourceType,
        blk.resourceId,
        blk.date,
        blk.startTime,
        blk.endTime,
        blk.kind,
        blk.bookingId,
        blk.label,
      ],
    );
  }
  return booking;
}
