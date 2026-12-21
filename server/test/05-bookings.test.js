import request from 'supertest';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { closePool } from '../src/db/pool.js';
import { seedDatabase } from '../src/db/seed.js';
import { loginAs, upsertBusyBlockFixture } from './helpers/fixtures.js';
import {
  answerProposal,
  createBooking,
  proposeTime,
  startConversation,
} from './helpers/chat-flow.js';

const app = createApp();

let thao;
let linh;
let customer2;

function getConversation(token, id) {
  return request(app).get(`/api/conversations/${id}`).set('Authorization', `Bearer ${token}`);
}

function listBookings(token) {
  return request(app).get('/api/bookings').set('Authorization', `Bearer ${token}`);
}

async function bookingsFor(conversationId) {
  const res = await listBookings(thao);
  expect(res.status).toBe(200);
  return res.body.bookings.filter((b) => b.conversationId === conversationId);
}

beforeEach(async () => {
  if (!process.env.JWT_SECRET) {
    process.env.JWT_SECRET = 'test-only-jwt-secret-for-bookings-suite';
  }
  await seedDatabase();
  await upsertBusyBlockFixture({ id: 'blk-mai-morning' });
  thao = await loginAs(app, 'thao@gradstudio.test', 'thao-demo');
  linh = await loginAs(app, 'linh@gradstudio.test', 'linh-demo');
  customer2 = await loginAs(app, 'customer2@gradstudio.test', 'customer2-demo');
});

afterAll(async () => {
  await closePool();
});

describe('POST /api/bookings (R2)', () => {
  it('R2 a booking before any proposal is refused with 409 and nothing is created', async () => {
    const conversation = await startConversation(app, linh);
    expect(conversation.status).toBe('UNANSWERED');
    expect(conversation.canCreateBooking).toBe(false);

    const res = await createBooking(app, thao, conversation.id);

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('PROPOSAL_NOT_ACCEPTED');
    expect(typeof res.body.error.message).toBe('string');
    expect(await bookingsFor(conversation.id)).toEqual([]);
  });

  it('R2 a booking while the proposal is still waiting for the customer is refused with 409', async () => {
    const conversation = await startConversation(app, linh);
    await proposeTime(app, thao, conversation.id);

    const detail = await getConversation(thao, conversation.id);
    expect(detail.status).toBe(200);
    expect(detail.body.conversation.status).toBe('CONSULTING');
    expect(detail.body.conversation.canCreateBooking).toBe(false);

    const res = await createBooking(app, thao, conversation.id);

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('PROPOSAL_NOT_ACCEPTED');
    expect(await bookingsFor(conversation.id)).toEqual([]);
  });

  it('R2 a booking after the customer declined is refused with 409', async () => {
    const conversation = await startConversation(app, linh);
    const proposal = await proposeTime(app, thao, conversation.id);

    const declined = await answerProposal(app, linh, conversation.id, proposal.id, 'DECLINED');
    expect(declined.status).toBe(200);
    expect(declined.body.conversationStatus).toBe('CONSULTING');
    expect(declined.body.canCreateBooking).toBe(false);

    const res = await createBooking(app, thao, conversation.id);

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('PROPOSAL_NOT_ACCEPTED');
    expect(await bookingsFor(conversation.id)).toEqual([]);
  });

  it('R2 after the customer agrees, the booking is created in Chờ cọc 30% and linked to the conversation', async () => {
    const conversation = await startConversation(app, linh);
    const proposal = await proposeTime(app, thao, conversation.id);

    const accepted = await answerProposal(app, linh, conversation.id, proposal.id, 'ACCEPTED');
    expect(accepted.status).toBe(200);
    expect(accepted.body.proposal.status).toBe('ACCEPTED');
    expect(accepted.body.conversationStatus).toBe('AGREED');
    expect(accepted.body.canCreateBooking).toBe(true);
    expect(accepted.body.createBookingBlockedReason).toBeNull();

    const res = await createBooking(app, thao, conversation.id);

    expect(res.status).toBe(201);
    const booking = res.body.booking;
    expect(booking).toMatchObject({
      conversationId: conversation.id,
      customerId: 'u-linh',
      packageId: 'pkg-tot-nghiep-premium',
      date: '2026-10-24',
      status: 'PENDING_DEPOSIT',
      paymentStatus: 'UNPAID',
    });
    expect(booking.id).toMatch(/^GS-\d+$/);

    // The conversation now points at the booking.
    const detail = await getConversation(thao, conversation.id);
    expect(detail.status).toBe(200);
    expect(detail.body.conversation.bookingId).toBe(booking.id);

    // The customer sees it in their own list and can open it.
    const mine = await listBookings(linh);
    expect(mine.status).toBe(200);
    expect(mine.body.bookings.map((b) => b.id)).toContain(booking.id);
    const opened = await request(app)
      .get(`/api/bookings/${booking.id}`)
      .set('Authorization', `Bearer ${linh}`);
    expect(opened.status).toBe(200);
    expect(opened.body.booking.status).toBe('PENDING_DEPOSIT');
  });

  it('R2 a second booking for the same conversation is refused with 409 and only one exists', async () => {
    const conversation = await startConversation(app, linh);
    const proposal = await proposeTime(app, thao, conversation.id);
    await answerProposal(app, linh, conversation.id, proposal.id, 'ACCEPTED');

    const first = await createBooking(app, thao, conversation.id);
    expect(first.status).toBe(201);

    const second = await createBooking(app, thao, conversation.id);
    expect(second.status).toBe(409);
    expect(second.body.error.code).toBe('CONFLICT');

    expect(await bookingsFor(conversation.id)).toHaveLength(1);
  });

  it('R2 only the conversation’s customer can agree: the Admin and another customer are refused and nothing changes', async () => {
    const conversation = await startConversation(app, linh);
    const proposal = await proposeTime(app, thao, conversation.id);

    const byAdmin = await answerProposal(app, thao, conversation.id, proposal.id, 'ACCEPTED');
    expect(byAdmin.status).toBe(403);

    const byOther = await answerProposal(app, customer2, conversation.id, proposal.id, 'ACCEPTED');
    expect([403, 404]).toContain(byOther.status);

    // Still waiting for Linh: no booking can be created.
    const detail = await getConversation(thao, conversation.id);
    expect(detail.body.conversation.status).toBe('CONSULTING');
    expect(detail.body.conversation.canCreateBooking).toBe(false);
    const refused = await createBooking(app, thao, conversation.id);
    expect(refused.status).toBe(409);

    // Linh herself can agree, and then the booking goes through.
    const byOwner = await answerProposal(app, linh, conversation.id, proposal.id, 'ACCEPTED');
    expect(byOwner.status).toBe(200);
    const created = await createBooking(app, thao, conversation.id);
    expect(created.status).toBe(201);
  });

  it('R2 a proposal already answered cannot be answered again (409)', async () => {
    const conversation = await startConversation(app, linh);
    const proposal = await proposeTime(app, thao, conversation.id);

    const declined = await answerProposal(app, linh, conversation.id, proposal.id, 'DECLINED');
    expect(declined.status).toBe(200);

    const again = await answerProposal(app, linh, conversation.id, proposal.id, 'ACCEPTED');
    expect(again.status).toBe(409);
    expect(again.body.error.code).toBe('INVALID_STATUS');

    const refused = await createBooking(app, thao, conversation.id);
    expect(refused.status).toBe(409);
  });

  it('R2 a new proposal after a decline can be accepted and then booked', async () => {
    const conversation = await startConversation(app, linh);
    const first = await proposeTime(app, thao, conversation.id);
    await answerProposal(app, linh, conversation.id, first.id, 'DECLINED');

    const second = await proposeTime(app, thao, conversation.id);
    const accepted = await answerProposal(app, linh, conversation.id, second.id, 'ACCEPTED');
    expect(accepted.status).toBe(200);

    const res = await createBooking(app, thao, conversation.id);
    expect(res.status).toBe(201);
    expect(res.body.booking.status).toBe('PENDING_DEPOSIT');
  });

  it('R2 S4 only the Admin creates bookings: 401 without a token, 403 for the customer, nothing created', async () => {
    const conversation = await startConversation(app, linh);
    const proposal = await proposeTime(app, thao, conversation.id);
    await answerProposal(app, linh, conversation.id, proposal.id, 'ACCEPTED');

    const anon = await request(app).post('/api/bookings').send({ conversationId: conversation.id });
    expect(anon.status).toBe(401);

    const byCustomer = await createBooking(app, linh, conversation.id);
    expect(byCustomer.status).toBe(403);
    expect(await bookingsFor(conversation.id)).toEqual([]);

    const byAdmin = await createBooking(app, thao, conversation.id);
    expect(byAdmin.status).toBe(201);
  });

  it('R2 404 for a conversation that does not exist, 400 for a missing conversationId', async () => {
    const missing = await createBooking(app, thao, 'conv-khong-ton-tai');
    expect(missing.status).toBe(404);
    expect(missing.body.error.code).toBe('NOT_FOUND');

    const noId = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${thao}`)
      .send({ packageId: 'pkg-tot-nghiep-premium' });
    expect(noId.status).toBe(400);
    expect(noId.body.error.code).toBe('VALIDATION_ERROR');
    expect(noId.body.error.fields).toHaveProperty('conversationId');
  });
});
