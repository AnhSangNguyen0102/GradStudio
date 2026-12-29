import request from 'supertest';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { closePool } from '../src/db/pool.js';
import { seedDatabase } from '../src/db/seed.js';
import { loginAs } from './helpers/fixtures.js';
import { answerProposal, proposeTime, startConversation } from './helpers/chat-flow.js';

const app = createApp();

let thao;
let linh;
let customer2;

const SQL_STRINGS = ["' OR '1'='1", "'; DROP TABLE conversations; --"];

function listConversations(token, params = {}) {
  return request(app)
    .get('/api/conversations')
    .query(params)
    .set('Authorization', `Bearer ${token}`);
}

function getConversation(token, id) {
  return request(app).get(`/api/conversations/${id}`).set('Authorization', `Bearer ${token}`);
}

function sendMessage(token, id, body) {
  return request(app)
    .post(`/api/conversations/${id}/messages`)
    .set('Authorization', `Bearer ${token}`)
    .send(body);
}

async function messagesOf(id) {
  const res = await getConversation(thao, id);
  expect(res.status).toBe(200);
  return res.body.conversation.messages;
}

const idsOf = (res) => res.body.conversations.map((c) => c.id);

// A request from the second customer, so lists have something to leave out.
function startCustomer2Conversation() {
  return startConversation(app, customer2, {
    serviceId: 'srv-chan-dung',
    shootType: 'Chân dung/CV',
    preferredDate: '2026-10-28',
    preferredTime: '10:00',
    extraIds: [],
    message: 'Mình muốn hỏi lịch chụp chân dung ngày 28/10.',
  });
}

beforeEach(async () => {
  if (!process.env.JWT_SECRET) {
    process.env.JWT_SECRET = 'test-only-jwt-secret-for-chat-suite';
  }
  await seedDatabase();
  thao = await loginAs(app, 'thao@gradstudio.test', 'thao-demo');
  linh = await loginAs(app, 'linh@gradstudio.test', 'linh-demo');
  customer2 = await loginAs(app, 'customer2@gradstudio.test', 'customer2-demo');
});

afterAll(async () => {
  await closePool();
});

describe('GET /api/conversations', () => {
  it('G4 the Admin sees every conversation with its status and latest message', async () => {
    const first = await startConversation(app, linh);
    const second = await startCustomer2Conversation();

    const res = await listConversations(thao);

    expect(res.status).toBe(200);
    expect(idsOf(res)).toEqual(expect.arrayContaining([first.id, second.id]));
    const summary = res.body.conversations.find((c) => c.id === first.id);
    expect(summary).toMatchObject({
      customerId: 'u-linh',
      customerName: 'Nguyễn Thùy Linh',
      serviceId: 'srv-tot-nghiep',
      shootType: 'Tốt nghiệp cá nhân',
      preferredDate: '2026-10-24',
      preferredTime: '09:00',
      extraIds: ['ext-makeup'],
      extras: [{ id: 'ext-makeup', name: 'Makeup & làm tóc' }],
      status: 'UNANSWERED',
      lastMessagePreview: 'Gói tốt nghiệp có makeup còn lịch 24/10 lúc 09:00 không?',
      bookingId: null,
    });
    expect(Number.isNaN(Date.parse(summary.updatedAt))).toBe(false);

    // The preview follows the conversation.
    const reply = await sendMessage(thao, first.id, { content: 'Studio đang kiểm tra lịch nhé.' });
    expect(reply.status).toBe(201);
    const after = await listConversations(thao);
    expect(after.body.conversations.find((c) => c.id === first.id)).toMatchObject({
      status: 'CONSULTING',
      lastMessagePreview: 'Studio đang kiểm tra lịch nhé.',
    });
  });

  it('G4 ?status= keeps only the conversations in that status and refuses an unknown one with 400', async () => {
    const waiting = await startCustomer2Conversation();
    const agreed = await startConversation(app, linh);
    const proposal = await proposeTime(app, thao, agreed.id);
    const accepted = await answerProposal(app, linh, agreed.id, proposal.id, 'ACCEPTED');
    expect(accepted.status).toBe(200);

    const unanswered = await listConversations(thao, { status: 'UNANSWERED' });
    expect(unanswered.status).toBe(200);
    expect(idsOf(unanswered)).toContain(waiting.id);
    expect(idsOf(unanswered)).not.toContain(agreed.id);
    expect(unanswered.body.conversations.every((c) => c.status === 'UNANSWERED')).toBe(true);

    const closed = await listConversations(thao, { status: 'AGREED' });
    expect(closed.status).toBe(200);
    expect(idsOf(closed)).toContain(agreed.id);
    expect(idsOf(closed)).not.toContain(waiting.id);

    const bad = await listConversations(thao, { status: 'CONFIRMED' });
    expect(bad.status).toBe(400);
    expect(bad.body.error.code).toBe('VALIDATION_ERROR');
    expect(bad.body.error.fields).toHaveProperty('status');
  });

  it('S4 a customer lists only their own conversations; staff and Superadmin get 403, no token 401', async () => {
    const linhs = await startConversation(app, linh);
    const others = await startCustomer2Conversation();

    const mine = await listConversations(linh);
    expect(mine.status).toBe(200);
    expect(idsOf(mine)).toContain(linhs.id);
    expect(mine.body.conversations.every((c) => c.customerId === 'u-linh')).toBe(true);

    // The caller comes from the token: asking for somebody else changes nothing.
    const asked = await listConversations(customer2, { customerId: 'u-linh' });
    expect(asked.status).toBe(200);
    expect(idsOf(asked)).toContain(others.id);
    expect(asked.body.conversations.every((c) => c.customerId === 'u-customer2')).toBe(true);

    const mai = await loginAs(app, 'mai@gradstudio.test', 'mai-demo');
    const superadmin = await loginAs(app, 'superadmin@gradstudio.test', 'superadmin-demo');
    for (const token of [mai, superadmin]) {
      const refused = await listConversations(token);
      expect(refused.status).toBe(403);
      expect(refused.body.error.code).toBe('FORBIDDEN');
    }
    const anon = await request(app).get('/api/conversations');
    expect(anon.status).toBe(401);
    expect(anon.body.error.code).toBe('UNAUTHENTICATED');
  });

  it('S1 ?status= rejects SQL injection strings and repeated values with 400, and the list still works', async () => {
    const linhs = await startConversation(app, linh);
    await startCustomer2Conversation();

    const repeated = `status=UNANSWERED&status=${encodeURIComponent("' OR '1'='1")}`;
    for (const params of [...SQL_STRINGS.map((status) => ({ status })), repeated]) {
      const res = await listConversations(linh, params);
      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
      expect(res.body.error.fields).toHaveProperty('status');
    }

    const ok = await listConversations(linh, { status: 'UNANSWERED' });
    expect(ok.status).toBe(200);
    expect(idsOf(ok)).toContain(linhs.id);
    expect(ok.body.conversations.every((c) => c.customerId === 'u-linh')).toBe(true);
  });
});

describe('POST /api/conversations/:id/messages', () => {
  it('G4 the Admin’s first reply is stored and moves Chưa trả lời to Đang tư vấn', async () => {
    const conversation = await startConversation(app, linh);
    expect(conversation.status).toBe('UNANSWERED');

    const res = await sendMessage(thao, conversation.id, {
      content: '  Chào Linh, studio đang kiểm tra lịch nhé.  ',
    });

    expect(res.status).toBe(201);
    expect(res.body.conversationStatus).toBe('CONSULTING');
    expect(res.body.message).toMatchObject({
      senderId: 'u-thao',
      senderName: 'Thảo',
      senderRole: 'admin',
      type: 'TEXT',
      content: 'Chào Linh, studio đang kiểm tra lịch nhé.',
      proposalId: null,
    });

    // The customer reads both messages, oldest first.
    const detail = await getConversation(linh, conversation.id);
    expect(detail.status).toBe(200);
    expect(detail.body.conversation.status).toBe('CONSULTING');
    expect(detail.body.conversation.messages.map((m) => m.content)).toEqual([
      'Gói tốt nghiệp có makeup còn lịch 24/10 lúc 09:00 không?',
      'Chào Linh, studio đang kiểm tra lịch nhé.',
    ]);
  });

  it('G3 a customer’s message does not count as a reply: the status stays Chưa trả lời', async () => {
    const conversation = await startConversation(app, linh);

    const res = await sendMessage(linh, conversation.id, { content: 'Mình đi một mình nhé.' });

    expect(res.status).toBe(201);
    expect(res.body.message).toMatchObject({ senderId: 'u-linh', senderRole: 'customer' });
    expect(res.body.conversationStatus).toBe('UNANSWERED');
  });

  it('R2 a message never undoes or fakes an agreement: Đã chốt lịch stays, Đang tư vấn stays', async () => {
    const conversation = await startConversation(app, linh);
    const proposal = await proposeTime(app, thao, conversation.id);

    // Saying yes in text, with extra fields, is not accepting the proposal.
    const words = await sendMessage(linh, conversation.id, {
      content: 'Mình đồng ý!',
      type: 'PROPOSAL_RESPONSE',
      proposalId: proposal.id,
      decision: 'ACCEPTED',
    });
    expect(words.status).toBe(201);
    expect(words.body.message).toMatchObject({ type: 'TEXT', proposalId: null });
    expect(words.body.conversationStatus).toBe('CONSULTING');
    const waiting = await getConversation(thao, conversation.id);
    expect(waiting.body.conversation.canCreateBooking).toBe(false);

    const accepted = await answerProposal(app, linh, conversation.id, proposal.id, 'ACCEPTED');
    expect(accepted.status).toBe(200);
    const reply = await sendMessage(thao, conversation.id, { content: 'Cảm ơn Linh!' });
    expect(reply.status).toBe(201);
    expect(reply.body.conversationStatus).toBe('AGREED');
    const after = await getConversation(thao, conversation.id);
    expect(after.body.conversation.canCreateBooking).toBe(true);
  });

  it('G4 blank, missing, non-text or over-long content is refused with 400 and nothing is stored', async () => {
    const conversation = await startConversation(app, linh);

    for (const body of [{ content: '   ' }, {}, { content: 123 }, { content: 'a'.repeat(1001) }]) {
      const res = await sendMessage(thao, conversation.id, body);
      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
      expect(res.body.error.fields).toHaveProperty('content');
    }
    expect(await messagesOf(conversation.id)).toHaveLength(1);

    const longest = await sendMessage(thao, conversation.id, { content: 'a'.repeat(1000) });
    expect(longest.status).toBe(201);
    expect(await messagesOf(conversation.id)).toHaveLength(2);
  });

  it('S4 only the owner and the Admin can write: 401 without a token, 403 for others, nothing stored', async () => {
    const conversation = await startConversation(app, linh);
    const mai = await loginAs(app, 'mai@gradstudio.test', 'mai-demo');
    const superadmin = await loginAs(app, 'superadmin@gradstudio.test', 'superadmin-demo');

    const anon = await request(app)
      .post(`/api/conversations/${conversation.id}/messages`)
      .send({ content: 'Xin chào' });
    expect(anon.status).toBe(401);

    for (const token of [customer2, mai, superadmin]) {
      const refused = await sendMessage(token, conversation.id, { content: 'Xin chào' });
      expect(refused.status).toBe(403);
      expect(refused.body.error.code).toBe('FORBIDDEN');
    }
    const peek = await getConversation(customer2, conversation.id);
    expect(peek.status).toBe(403);
    expect(await messagesOf(conversation.id)).toHaveLength(1);

    // The sender comes from the token, not from the body.
    const own = await sendMessage(linh, conversation.id, {
      content: 'Xin chào',
      senderId: 'u-thao',
      senderRole: 'admin',
    });
    expect(own.status).toBe(201);
    expect(own.body.message).toMatchObject({ senderId: 'u-linh', senderRole: 'customer' });
  });

  it('S1 SQL strings in a message are kept as plain text; an unknown conversation is 404', async () => {
    const conversation = await startConversation(app, linh);

    for (const content of SQL_STRINGS) {
      const res = await sendMessage(linh, conversation.id, { content });
      expect(res.status).toBe(201);
      expect(res.body.message.content).toBe(content);
    }
    expect((await messagesOf(conversation.id)).slice(1).map((m) => m.content)).toEqual(SQL_STRINGS);

    for (const id of ['conv-khong-ton-tai', encodeURIComponent("' OR '1'='1")]) {
      const missing = await sendMessage(thao, id, { content: 'Xin chào' });
      expect(missing.status).toBe(404);
      expect(missing.body.error.code).toBe('NOT_FOUND');
    }
  });
});

describe('POST /api/conversations: preferredDate', () => {
  const PAST = 'Ngày chụp đã qua, vui lòng chọn từ hôm nay trở đi';
  const FORMAT = 'Ngày chụp phải theo định dạng YYYY-MM-DD';

  function askFor(preferredDate) {
    return request(app).post('/api/conversations').set('Authorization', `Bearer ${linh}`).send({
      serviceId: 'srv-chan-dung',
      shootType: 'Chân dung/CV',
      preferredDate,
      preferredTime: '10:00',
      message: 'Mình muốn hỏi lịch chụp.',
    });
  }

  async function expectRefused(date, message) {
    const res = await askFor(date);
    expect(res.status, date).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(res.body.error.fields, date).toEqual({ preferredDate: message });
  }

  it('G3 a preferred date in the past is refused with its own message; today is accepted', async () => {
    const before = idsOf(await listConversations(linh)).length;

    for (const date of ['0004-03-21', '0099-03-21', '2025-10-24', '2026-10-22']) {
      await expectRefused(date, PAST);
    }
    expect(idsOf(await listConversations(linh))).toHaveLength(before);

    const today = await askFor('2026-10-23');
    expect(today.status).toBe(201);
    expect(today.body.conversation.preferredDate).toBe('2026-10-23');
  });

  it('G3 a preferred date that is not a real YYYY-MM-DD date keeps the format message', async () => {
    for (const date of ['24-10-2026', '2026-02-30', '0004-02-30', '2026-13-01', '', 20261024]) {
      await expectRefused(date, FORMAT);
    }
    expect((await askFor('2028-02-29')).status).toBe(201);
  });

  it('G3 "today" for the preferred date is the day in Vietnam, not in UTC', async () => {
    const saved = process.env.APP_NOW;
    try {
      // 01:00 on 24 October in Vietnam, still 23 October in UTC.
      process.env.APP_NOW = '2026-10-23T18:00:00Z';
      await expectRefused('2026-10-23', PAST);
      expect((await askFor('2026-10-24')).status).toBe(201);
    } finally {
      process.env.APP_NOW = saved;
    }
  });
});
