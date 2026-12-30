import { randomUUID } from 'node:crypto';
import { query, withTransaction } from '../db/pool.js';

const NOT_AGREED_REASON = 'Khách hàng chưa đồng ý khung giờ đề xuất';

const iso = (v) => (v instanceof Date ? v.toISOString() : v);
const newId = (prefix) => `${prefix}-${randomUUID()}`;

async function extraNames() {
  const { rows } = await query('SELECT id, name FROM extras');
  return new Map(rows.map((r) => [r.id, r.name]));
}

function withExtras(ids, names) {
  const extraIds = Array.isArray(ids) ? ids : [];
  return {
    extraIds,
    extras: extraIds.map((id) => ({ id, name: names.get(id) || id })),
  };
}

function toMessage(row) {
  return {
    id: row.id,
    senderId: row.sender_id,
    senderName: row.sender_name,
    senderRole: row.sender_role,
    type: row.type,
    content: row.content,
    proposalId: row.proposal_id,
    createdAt: iso(row.created_at),
  };
}

function toProposal(row, names) {
  return {
    id: row.id,
    conversationId: row.conversation_id,
    packageId: row.package_id,
    packageName: row.package_name,
    shootType: row.shoot_type,
    ...withExtras(row.extra_ids, names),
    date: row.date,
    segments: Array.isArray(row.segments) ? row.segments : [],
    totalPrice: row.total_price,
    depositAmount: row.deposit_amount,
    remainingAmount: row.remaining_amount,
    note: row.note,
    status: row.status,
    respondedAt: iso(row.responded_at),
    createdAt: iso(row.created_at),
  };
}

export function bookingGate(status, bookingId) {
  if (bookingId) {
    return {
      canCreateBooking: false,
      createBookingBlockedReason: `Hội thoại đã có booking ${bookingId}`,
    };
  }
  if (status !== 'AGREED') {
    return { canCreateBooking: false, createBookingBlockedReason: NOT_AGREED_REASON };
  }
  return { canCreateBooking: true, createBookingBlockedReason: null };
}

// docs/api/03-chat.md: conv-linh-01 → prop-linh-01, then prop-linh-01-2… Not a secret: every
// request that uses the id checks the owner. The caller holds the conversation's row lock.
async function nextProposalId(client, conversationId) {
  const { rows } = await client.query(
    'SELECT COUNT(*)::int AS made FROM proposals WHERE conversation_id = $1',
    [conversationId],
  );
  const first = `prop-${conversationId.replace(/^conv-/, '')}`;
  return rows[0].made === 0 ? first : `${first}-${rows[0].made + 1}`;
}

const PROPOSAL_SELECT = `
  SELECT p.*, pkg.name AS package_name
  FROM proposals p
  JOIN packages pkg ON pkg.id = p.package_id`;

const MESSAGE_SELECT = `
  SELECT m.*, u.name AS sender_name
  FROM messages m
  JOIN users u ON u.id = m.sender_id`;

// Owner and status only, for access checks.
export async function findConversationOwner(id) {
  const { rows } = await query(
    'SELECT id, customer_id, status, booking_id FROM conversations WHERE id = $1',
    [id],
  );
  return rows[0] || null;
}

/**
 * Conversations with their latest message, most recently active first.
 * The route checks `status` against an allow-list (S1); customerId limits the list to one
 * customer (S4).
 */
export async function listConversations({ customerId, status } = {}) {
  const where = [];
  const params = [];
  if (customerId) {
    params.push(customerId);
    where.push(`c.customer_id = $${params.length}`);
  }
  if (status) {
    params.push(status);
    where.push(`c.status = $${params.length}`);
  }
  const whereSql = where.length > 0 ? `WHERE ${where.join(' AND ')}` : '';
  const { rows } = await query(
    `SELECT c.*, u.name AS customer_name, last.content AS last_message
     FROM conversations c
     JOIN users u ON u.id = c.customer_id
     LEFT JOIN LATERAL (
       SELECT m.content FROM messages m
       WHERE m.conversation_id = c.id
       ORDER BY m.created_at DESC, m.id DESC
       LIMIT 1
     ) last ON TRUE
     ${whereSql}
     ORDER BY c.updated_at DESC, c.id DESC`,
    params,
  );
  const names = await extraNames();
  return rows.map((c) => ({
    id: c.id,
    customerId: c.customer_id,
    customerName: c.customer_name,
    serviceId: c.service_id,
    shootType: c.shoot_type,
    preferredDate: c.preferred_date,
    preferredTime: c.preferred_time,
    ...withExtras(c.extra_ids, names),
    status: c.status,
    lastMessagePreview: c.last_message || '',
    bookingId: c.booking_id,
    updatedAt: iso(c.updated_at),
  }));
}

/** A text message. The Admin's first reply moves Chưa trả lời to Đang tư vấn (G4). */
export async function addTextMessage({ conversationId, senderId, senderRole, content }) {
  const messageId = newId('msg');
  const status = await withTransaction(async (client) => {
    const { rows } = await client.query(
      `UPDATE conversations
       SET status = CASE WHEN status = 'UNANSWERED' AND $2 = 'admin' THEN 'CONSULTING' ELSE status END,
           updated_at = NOW()
       WHERE id = $1
       RETURNING status`,
      [conversationId, senderRole],
    );
    await client.query(
      `INSERT INTO messages (id, conversation_id, sender_id, sender_role, type, content)
       VALUES ($1, $2, $3, $4, 'TEXT', $5)`,
      [messageId, conversationId, senderId, senderRole, content],
    );
    return rows[0].status;
  });
  const { rows } = await query(`${MESSAGE_SELECT} WHERE m.id = $1`, [messageId]);
  return { message: toMessage(rows[0]), conversationStatus: status };
}

export async function getConversationDetail(id) {
  const { rows } = await query(
    `SELECT c.*, u.name AS customer_name
     FROM conversations c
     JOIN users u ON u.id = c.customer_id
     WHERE c.id = $1`,
    [id],
  );
  const c = rows[0];
  if (!c) return null;

  const names = await extraNames();
  const [messages, proposals] = await Promise.all([
    query(`${MESSAGE_SELECT} WHERE m.conversation_id = $1 ORDER BY m.created_at ASC, m.id ASC`, [
      id,
    ]),
    query(
      `${PROPOSAL_SELECT} WHERE p.conversation_id = $1 ORDER BY p.created_at DESC, p.id DESC LIMIT 1`,
      [id],
    ),
  ]);

  return {
    id: c.id,
    customerId: c.customer_id,
    customerName: c.customer_name,
    serviceId: c.service_id,
    shootType: c.shoot_type,
    preferredDate: c.preferred_date,
    preferredTime: c.preferred_time,
    ...withExtras(c.extra_ids, names),
    status: c.status,
    ...bookingGate(c.status, c.booking_id),
    bookingId: c.booking_id,
    latestProposal: proposals.rows[0] ? toProposal(proposals.rows[0], names) : null,
    messages: messages.rows.map(toMessage),
    createdAt: iso(c.created_at),
    updatedAt: iso(c.updated_at),
  };
}

export async function createConversation({
  customerId,
  serviceId,
  shootType,
  preferredDate,
  preferredTime,
  extraIds,
  message,
}) {
  const id = newId('conv');
  await withTransaction(async (client) => {
    await client.query(
      `INSERT INTO conversations (id, customer_id, service_id, shoot_type, preferred_date, preferred_time, extra_ids, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, 'UNANSWERED')`,
      [
        id,
        customerId,
        serviceId,
        shootType,
        preferredDate,
        preferredTime,
        JSON.stringify(extraIds),
      ],
    );
    await client.query(
      `INSERT INTO messages (id, conversation_id, sender_id, sender_role, type, content)
       VALUES ($1, $2, $3, 'customer', 'TEXT', $4)`,
      [newId('msg'), id, customerId, message],
    );
  });
  return getConversationDetail(id);
}

/**
 * Admin proposes a time (G5). Returns { conflict } when the conversation already has a booking.
 * Prices come from the package (R3), never from the request.
 */
export async function createProposal({
  conversationId,
  adminId,
  pkg,
  shootType,
  extraIds,
  date,
  segments,
  note,
  content,
}) {
  const total = pkg.price;
  const deposit = Math.round(total * 0.3);
  const messageId = newId('msg');

  const result = await withTransaction(async (client) => {
    const conv = await client.query(
      'SELECT booking_id FROM conversations WHERE id = $1 FOR UPDATE',
      [conversationId],
    );
    if (conv.rows[0].booking_id) return { conflict: true };
    const proposalId = await nextProposalId(client, conversationId);

    await client.query(
      `INSERT INTO proposals (id, conversation_id, package_id, shoot_type, extra_ids, date, segments,
                              total_price, deposit_amount, remaining_amount, note, status)
       VALUES ($1, $2, $3, $4, $5::jsonb, $6, $7::jsonb, $8, $9, $10, $11, 'PENDING')`,
      [
        proposalId,
        conversationId,
        pkg.id,
        shootType,
        JSON.stringify(extraIds),
        date,
        JSON.stringify(segments),
        total,
        deposit,
        total - deposit,
        note,
      ],
    );
    await client.query(
      `INSERT INTO messages (id, conversation_id, sender_id, sender_role, type, content, proposal_id)
       VALUES ($1, $2, $3, 'admin', 'PROPOSAL', $4, $5)`,
      [messageId, conversationId, adminId, content, proposalId],
    );
    // A new proposal waits for the customer again: booking stays locked (R2).
    await client.query(
      `UPDATE conversations SET status = 'CONSULTING', updated_at = NOW() WHERE id = $1`,
      [conversationId],
    );
    return { proposalId };
  });
  if (result.conflict) return result;

  const names = await extraNames();
  const [p, m] = await Promise.all([
    query(`${PROPOSAL_SELECT} WHERE p.id = $1`, [result.proposalId]),
    query(`${MESSAGE_SELECT} WHERE m.id = $1`, [messageId]),
  ]);
  return {
    proposal: toProposal(p.rows[0], names),
    message: toMessage(m.rows[0]),
    conversationStatus: 'CONSULTING',
  };
}

/**
 * The customer accepts or declines a proposal (G6, R2).
 * Returns { notFound } | { invalidStatus, message } | the contract's 200 body.
 */
export async function answerProposal({
  conversationId,
  proposalId,
  customerId,
  decision,
  content,
}) {
  const messageId = newId('msg');

  const result = await withTransaction(async (client) => {
    const convRes = await client.query(
      'SELECT id, booking_id FROM conversations WHERE id = $1 FOR UPDATE',
      [conversationId],
    );
    const conv = convRes.rows[0];

    const propRes = await client.query(
      'SELECT id, status FROM proposals WHERE id = $1 AND conversation_id = $2 FOR UPDATE',
      [proposalId, conversationId],
    );
    const proposal = propRes.rows[0];
    if (!proposal) return { notFound: true };

    if (proposal.status !== 'PENDING') {
      return { invalidStatus: true, message: 'Đề xuất này đã được phản hồi trước đó' };
    }
    if (conv.booking_id) {
      return { invalidStatus: true, message: `Hội thoại đã có booking ${conv.booking_id}` };
    }
    const latest = await client.query(
      `SELECT id FROM proposals WHERE conversation_id = $1 ORDER BY created_at DESC, id DESC LIMIT 1`,
      [conversationId],
    );
    if (latest.rows[0].id !== proposalId) {
      return { invalidStatus: true, message: 'Đề xuất này đã được thay bằng một đề xuất mới hơn' };
    }

    await client.query('UPDATE proposals SET status = $2, responded_at = NOW() WHERE id = $1', [
      proposalId,
      decision,
    ]);
    await client.query(
      `INSERT INTO messages (id, conversation_id, sender_id, sender_role, type, content, proposal_id)
       VALUES ($1, $2, $3, 'customer', 'PROPOSAL_RESPONSE', $4, $5)`,
      [messageId, conversationId, customerId, content, proposalId],
    );
    const status = decision === 'ACCEPTED' ? 'AGREED' : 'CONSULTING';
    await client.query('UPDATE conversations SET status = $2, updated_at = NOW() WHERE id = $1', [
      conversationId,
      status,
    ]);
    return { ok: true, status };
  });
  if (!result.ok) return result;

  const names = await extraNames();
  const [p, m] = await Promise.all([
    query(`${PROPOSAL_SELECT} WHERE p.id = $1`, [proposalId]),
    query(`${MESSAGE_SELECT} WHERE m.id = $1`, [messageId]),
  ]);
  return {
    proposal: toProposal(p.rows[0], names),
    message: toMessage(m.rows[0]),
    conversationStatus: result.status,
    ...bookingGate(result.status, null),
  };
}
