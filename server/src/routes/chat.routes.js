// docs/api/03-chat.md — conversations, messages, booking requests, proposals and the customer's answer (G3–G6).
import express from 'express';
import { config } from '../config.js';
import { findPackageById } from '../data/catalog.repo.js';
import {
  addTextMessage,
  answerProposal,
  createConversation,
  createProposal,
  findConversationOwner,
  getConversationDetail,
  listConversations,
} from '../data/chat.repo.js';
import { loadResources } from '../data/schedule.repo.js';
import { query } from '../db/pool.js';
import { conflict, forbidden, notFound, validationError } from '../lib/http-error.js';
import {
  ID_RE,
  displayDate,
  isValidDate,
  isValidTime,
  readDateAndSegments,
  studioDate,
} from '../lib/schedule-input.js';
import { requireAuth } from '../middleware/auth.js';
import { segmentLabel } from '../services/clash.js';

export const chatRouter = express.Router();

const bodyOf = (req) =>
  req.body && typeof req.body === 'object' && !Array.isArray(req.body) ? req.body : {};

function readText(value, { min, max }) {
  if (typeof value !== 'string') return null;
  const text = value.trim();
  return text.length >= min && text.length <= max ? text : null;
}

async function readExtraIds(value, fields) {
  if (value === undefined || value === null) return [];
  if (
    !Array.isArray(value) ||
    value.length > 10 ||
    !value.every((id) => typeof id === 'string' && ID_RE.test(id))
  ) {
    fields.extraIds = 'Dịch vụ kèm theo phải là danh sách tối đa 10 mã hợp lệ';
    return null;
  }
  const unique = [...new Set(value)];
  if (unique.length === 0) return [];
  const { rows } = await query('SELECT id FROM extras WHERE id = ANY($1::text[])', [unique]);
  if (rows.length !== unique.length) {
    fields.extraIds = 'Có dịch vụ kèm theo không tồn tại';
    return null;
  }
  return unique;
}

function readNote(value, fields, field = 'note') {
  if (value === undefined || value === null) return null;
  if (typeof value !== 'string' || value.trim().length > 500) {
    fields[field] = 'Ghi chú tối đa 500 ký tự';
    return null;
  }
  return value.trim() || null;
}

// S4: the customer who owns the conversation, or an Admin.
async function loadConversationFor(req, conversationId) {
  if (!ID_RE.test(conversationId)) throw notFound('Không tìm thấy hội thoại');
  const conv = await findConversationOwner(conversationId);
  if (!conv) throw notFound('Không tìm thấy hội thoại');
  if (req.user.role === 'customer' && conv.customer_id !== req.user.id) {
    throw forbidden('Bạn không có quyền xem hội thoại này');
  }
  return conv;
}

const CONVERSATION_STATUSES = new Set(['UNANSWERED', 'CONSULTING', 'AGREED', 'DONE']);

chatRouter.get('/', requireAuth, async (req, res, next) => {
  try {
    if (req.user.role !== 'customer' && req.user.role !== 'admin') {
      throw forbidden('Bạn không có quyền xem danh sách hội thoại');
    }
    const { status } = req.query;
    if (status !== undefined && !CONVERSATION_STATUSES.has(status)) {
      throw validationError(
        { status: 'Trạng thái chỉ nhận UNANSWERED, CONSULTING, AGREED hoặc DONE' },
        'Bộ lọc hội thoại chưa hợp lệ',
      );
    }
    const conversations = await listConversations({
      // S4: a customer only ever sees their own conversations.
      customerId: req.user.role === 'customer' ? req.user.id : undefined,
      status,
    });
    return res.status(200).json({ conversations });
  } catch (err) {
    return next(err);
  }
});

chatRouter.post('/', requireAuth, async (req, res, next) => {
  try {
    if (req.user.role !== 'customer') {
      throw forbidden('Chỉ khách hàng mới có thể gửi yêu cầu đặt lịch');
    }
    const body = bodyOf(req);
    const fields = {};

    let serviceId = null;
    if (typeof body.serviceId !== 'string' || !ID_RE.test(body.serviceId)) {
      fields.serviceId = 'Vui lòng chọn dịch vụ chụp';
    } else {
      const { rows } = await query('SELECT id FROM services WHERE id = $1', [body.serviceId]);
      if (rows[0]) serviceId = rows[0].id;
      else fields.serviceId = 'Dịch vụ chụp không tồn tại';
    }

    const shootType = readText(body.shootType, { min: 2, max: 100 });
    if (!shootType) fields.shootType = 'Vui lòng nhập loại chụp (2–100 ký tự)';
    if (!isValidDate(body.preferredDate)) {
      fields.preferredDate = 'Ngày chụp phải theo định dạng YYYY-MM-DD';
    } else if (body.preferredDate < studioDate(config.appNow)) {
      fields.preferredDate = 'Ngày chụp đã qua, vui lòng chọn từ hôm nay trở đi';
    }
    if (!isValidTime(body.preferredTime)) {
      fields.preferredTime = 'Vui lòng chọn khung giờ mong muốn (HH:MM)';
    }
    const extraIds = await readExtraIds(body.extraIds, fields);
    const message = readText(body.message, { min: 1, max: 1000 });
    if (!message)
      fields.message = 'Vui lòng nhập nội dung câu hỏi hoặc ghi chú (tối đa 1000 ký tự)';

    if (Object.keys(fields).length > 0) {
      throw validationError(fields, 'Thông tin yêu cầu đặt lịch chưa hợp lệ');
    }

    const conversation = await createConversation({
      customerId: req.user.id,
      serviceId,
      shootType,
      preferredDate: body.preferredDate,
      preferredTime: body.preferredTime,
      extraIds,
      message,
    });
    return res.status(201).json({ conversation });
  } catch (err) {
    return next(err);
  }
});

chatRouter.get('/:id', requireAuth, async (req, res, next) => {
  try {
    if (req.user.role !== 'customer' && req.user.role !== 'admin') {
      throw forbidden('Bạn không có quyền xem hội thoại này');
    }
    await loadConversationFor(req, req.params.id);
    const conversation = await getConversationDetail(req.params.id);
    return res.status(200).json({ conversation });
  } catch (err) {
    return next(err);
  }
});

chatRouter.post('/:id/messages', requireAuth, async (req, res, next) => {
  try {
    if (req.user.role !== 'customer' && req.user.role !== 'admin') {
      throw forbidden('Bạn không có quyền nhắn tin trong hội thoại này');
    }
    const { content: raw } = bodyOf(req);
    const content = readText(raw, { min: 1, max: 1000 });
    if (!content) {
      const tooLong = typeof raw === 'string' && raw.trim().length > 1000;
      throw validationError(
        {
          content: tooLong
            ? 'Nội dung tin nhắn tối đa 1000 ký tự'
            : 'Nội dung tin nhắn không được để trống',
        },
        'Nội dung tin nhắn chưa hợp lệ',
      );
    }
    const conv = await loadConversationFor(req, req.params.id);
    const result = await addTextMessage({
      conversationId: conv.id,
      senderId: req.user.id,
      senderRole: req.user.role,
      content,
    });
    return res.status(201).json(result);
  } catch (err) {
    return next(err);
  }
});

chatRouter.post('/:id/proposals', requireAuth, async (req, res, next) => {
  try {
    if (req.user.role !== 'admin') {
      throw forbidden('Chỉ quản lý studio mới có quyền đề xuất khung giờ');
    }
    const body = bodyOf(req);
    const fields = {};

    if (typeof body.packageId !== 'string' || !ID_RE.test(body.packageId)) {
      fields.packageId = 'Vui lòng chọn gói chụp';
    }
    const shootType = readText(body.shootType, { min: 2, max: 100 });
    if (!shootType) fields.shootType = 'Loại chụp cần từ 2 đến 100 ký tự';
    const extraIds = await readExtraIds(body.extraIds, fields);
    const resources = await loadResources();
    const segments = readDateAndSegments(body, fields, resources);
    const note = readNote(body.note, fields);

    if (Object.keys(fields).length > 0 || !segments) {
      throw validationError(fields, 'Thông tin đề xuất khung giờ chưa hợp lệ');
    }

    await loadConversationFor(req, req.params.id);
    const pkg = await findPackageById(body.packageId);
    if (!pkg) throw notFound('Không tìm thấy gói chụp');

    const result = await createProposal({
      conversationId: req.params.id,
      adminId: req.user.id,
      pkg,
      shootType,
      extraIds,
      date: body.date,
      segments,
      note,
      content: note || `Studio đề xuất ngày ${displayDate(body.date)}: ${segmentLabel(segments)}.`,
    });
    if (result.conflict) {
      throw conflict('Hội thoại này đã có booking, không thể đề xuất khung giờ mới');
    }
    return res.status(201).json(result);
  } catch (err) {
    return next(err);
  }
});

const DECISIONS = new Set(['ACCEPTED', 'DECLINED']);

chatRouter.patch('/:id/proposals/:proposalId', requireAuth, async (req, res, next) => {
  try {
    if (req.user.role !== 'customer') {
      throw forbidden('Chỉ khách hàng của hội thoại mới có thể đồng ý hoặc từ chối khung giờ');
    }
    const body = bodyOf(req);
    const fields = {};
    if (!DECISIONS.has(body.decision)) {
      fields.decision = 'Giá trị chỉ chấp nhận ACCEPTED hoặc DECLINED';
    }
    const note = readNote(body.note, fields);
    if (Object.keys(fields).length > 0) {
      throw validationError(fields, 'Lựa chọn phản hồi chưa hợp lệ');
    }

    const conv = await loadConversationFor(req, req.params.id);
    if (conv.customer_id !== req.user.id) {
      throw forbidden('Chỉ khách hàng của hội thoại mới có thể đồng ý hoặc từ chối khung giờ');
    }
    if (!ID_RE.test(req.params.proposalId)) throw notFound('Không tìm thấy đề xuất khung giờ');

    const result = await answerProposal({
      conversationId: conv.id,
      proposalId: req.params.proposalId,
      customerId: req.user.id,
      decision: body.decision,
      content:
        note ||
        (body.decision === 'ACCEPTED'
          ? 'Mình đồng ý khung giờ studio đề xuất.'
          : 'Mình chưa đồng ý khung giờ này.'),
    });
    if (result.notFound) throw notFound('Không tìm thấy đề xuất khung giờ');
    if (result.invalidStatus) throw conflict(result.message, 'INVALID_STATUS');
    return res.status(200).json(result);
  } catch (err) {
    return next(err);
  }
});
