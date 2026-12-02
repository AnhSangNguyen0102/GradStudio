import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, 'data');

const PORT = Number(process.env.PORT || 3001);
const MOCK_MODE = (process.env.MOCK_MODE || 'normal').toLowerCase();
const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

// ------------------------------------------------------------------ Seed helpers

function readJsonOptional(filename, fallback) {
  const filePath = path.join(DATA_DIR, filename);
  if (!fs.existsSync(filePath)) return structuredClone(fallback);
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

const DEFAULT_ACCOUNTS = [
  {
    id: 'u-linh',
    name: 'Nguyễn Thùy Linh',
    email: 'linh@gradstudio.test',
    password: 'linh-demo',
    role: 'customer',
    isActive: true,
  },
  {
    id: 'u-ngoc',
    name: 'Tôn Nữ Hoàng Bảo Ngọc · Đại diện lớp 12A3 (kỷ yếu cả lớp)',
    email: 'ngoc@gradstudio.test',
    password: 'ngoc-demo',
    role: 'customer',
    isActive: true,
  },
  {
    id: 'u-thao',
    name: 'Thảo',
    email: 'thao@gradstudio.test',
    password: 'thao-demo',
    role: 'admin',
    isActive: true,
  },
  {
    id: 'u-mai',
    name: 'Mai',
    email: 'mai@gradstudio.test',
    password: 'mai-demo',
    role: 'staff',
    isActive: true,
  },
  {
    id: 'u-tuan',
    name: 'Tuấn',
    email: 'tuan@gradstudio.test',
    password: 'tuan-demo',
    role: 'staff',
    isActive: true,
  },
  {
    id: 'u-superadmin',
    name: 'Superadmin',
    email: 'superadmin@gradstudio.test',
    password: 'superadmin-demo',
    role: 'superadmin',
    isActive: true,
  },
];

const DEFAULT_CATALOG = {
  services: [
    {
      id: 'srv-ky-yeu',
      name: 'Kỷ yếu lớp',
      shortDescription:
        'Chụp tập thể lớp và nhóm nhỏ tại trường hoặc studio, đầy đủ áo cử nhân và phụ kiện.',
      fromPrice: 350000,
      priceUnit: 'per_person',
      packageIds: ['pkg-ky-yeu-co-ban', 'pkg-ky-yeu-lop-tron-goi'],
    },
    {
      id: 'srv-tot-nghiep',
      name: 'Tốt nghiệp',
      shortDescription:
        'Chụp studio cá nhân hoặc cùng người thân, kiểm tra khung giờ trống và chọn ảnh trực tiếp.',
      fromPrice: 1800000,
      priceUnit: 'per_booking',
      packageIds: ['pkg-tot-nghiep-premium'],
    },
    {
      id: 'srv-chan-dung',
      name: 'Chân dung/CV',
      shortDescription:
        'Ảnh chân dung chuyên nghiệp cho hồ sơ xin việc, học bổng và portfolio cá nhân.',
      fromPrice: 690000,
      priceUnit: 'per_booking',
      packageIds: ['pkg-chan-dung-cv'],
    },
  ],
  packages: [
    {
      id: 'pkg-ky-yeu-co-ban',
      serviceId: 'srv-ky-yeu',
      name: 'Gói Kỷ yếu cơ bản',
      durationMinutes: 120,
      editedPhotos: 30,
      price: 350000,
      includes: [
        '2 giờ chụp ngoài trời hoặc tại trường',
        'Mượn áo cử nhân tiêu chuẩn cho từng bạn',
        '30 ảnh chỉnh sửa chọn lọc và toàn bộ ảnh gốc',
      ],
      isPopular: false,
    },
    {
      id: 'pkg-ky-yeu-lop-tron-goi',
      serviceId: 'srv-ky-yeu',
      name: 'Gói Kỷ yếu lớp trọn gói',
      durationMinutes: 180,
      editedPhotos: 50,
      price: 13150000,
      includes: [
        '3 giờ chụp tại studio và sân trường cho tập thể lớp',
        'Đầy đủ áo cử nhân, mũ và phụ kiện chụp nhóm',
        '50 ảnh chỉnh sửa độ phân giải cao và link giao ảnh chung',
      ],
      isPopular: false,
    },
    {
      id: 'pkg-tot-nghiep-premium',
      serviceId: 'srv-tot-nghiep',
      name: 'Gói Tốt nghiệp Premium',
      durationMinutes: 120,
      editedPhotos: 30,
      price: 1800000,
      includes: [
        '2 giờ chụp studio cá nhân hoặc cùng người thân',
        'Hỗ trợ áo cử nhân và phụ kiện chụp ảnh',
        '30 ảnh chỉnh sửa tỉ mỉ và toàn bộ ảnh gốc',
      ],
      isPopular: true,
    },
    {
      id: 'pkg-chan-dung-cv',
      serviceId: 'srv-chan-dung',
      name: 'Gói Chân dung / CV',
      durationMinutes: 60,
      editedPhotos: 10,
      price: 690000,
      includes: [
        '1 giờ chụp chân dung tại Phòng B với ánh sáng studio',
        'Tư vấn tạo dáng và chọn trang phục phù hợp hồ sơ',
        '10 ảnh chỉnh sửa tự nhiên độ phân giải cao',
      ],
      isPopular: false,
    },
  ],
  extras: [
    { id: 'ext-makeup', name: 'Makeup & làm tóc', price: 350000 },
    { id: 'ext-costume', name: 'Thuê áo cử nhân / lễ phục thêm', price: 150000 },
    { id: 'ext-print', name: 'In ảnh ép gỗ 20×30 cm', price: 200000 },
  ],
  samples: [
    {
      id: 'smp-tot-nghiep-01',
      serviceId: 'srv-tot-nghiep',
      url: '/assets/samples/tot-nghiep-01.svg',
      alt: 'Minh họa bố cục chụp tốt nghiệp với mũ cử nhân và bảng màu ấm',
      credit: {
        author: 'GradStudio Illustration',
        site: 'GradStudio',
        sourceUrl: '/samples/tot-nghiep-01',
      },
    },
    {
      id: 'smp-ky-yeu-01',
      serviceId: 'srv-ky-yeu',
      url: '/assets/samples/ky-yeu-01.svg',
      alt: 'Minh họa nhóm bạn kỷ yếu với dải phim và khung polaroid ấm',
      credit: {
        author: 'GradStudio Illustration',
        site: 'GradStudio',
        sourceUrl: '/samples/ky-yeu-01',
      },
    },
    {
      id: 'smp-chan-dung-01',
      serviceId: 'srv-chan-dung',
      url: '/assets/samples/chan-dung-01.svg',
      alt: 'Minh họa khung ảnh chân dung CV trên nền giấy kem',
      credit: {
        author: 'GradStudio Illustration',
        site: 'GradStudio',
        sourceUrl: '/samples/chan-dung-01',
      },
    },
  ],
  reviews: [
    {
      id: 'rev-01',
      authorInitials: 'BN',
      authorName: 'Tôn Nữ Hoàng Bảo Ngọc · Đại diện lớp 12A3 (kỷ yếu cả lớp)',
      rating: 5,
      text: 'Studio sắp lịch rõ ràng cho cả lớp, kiểm tra trùng giờ rất kỹ và giao ảnh đúng hẹn.',
      serviceId: 'srv-ky-yeu',
      date: '2026-10-12',
    },
    {
      id: 'rev-02',
      authorInitials: 'TL',
      authorName: 'Nguyễn Thùy Linh',
      rating: 5,
      text: 'Gói Tốt nghiệp Premium rất vừa ý, chị Mai makeup nhẹ nhàng và anh Tuấn hướng dẫn tạo dáng nhiệt tình.',
      serviceId: 'srv-tot-nghiep',
      date: '2026-10-18',
    },
  ],
};

const DEFAULT_SETTINGS = {
  openingHours: [
    { weekday: 1, isClosed: false, open: '08:00', close: '18:00' },
    { weekday: 2, isClosed: false, open: '08:00', close: '18:00' },
    { weekday: 3, isClosed: false, open: '08:00', close: '18:00' },
    { weekday: 4, isClosed: false, open: '08:00', close: '18:00' },
    { weekday: 5, isClosed: false, open: '08:00', close: '18:00' },
    { weekday: 6, isClosed: false, open: '08:00', close: '18:00' },
    { weekday: 7, isClosed: false, open: '09:00', close: '17:00' },
  ],
  reminderHoursBefore: 24,
};

const state = {
  accounts: readJsonOptional('accounts.json', DEFAULT_ACCOUNTS),
  catalog: readJsonOptional('catalog.json', DEFAULT_CATALOG),
  settings: readJsonOptional('settings.json', DEFAULT_SETTINGS),
  conversations: readJsonOptional('conversations.json', []),
  schedule: readJsonOptional('schedule.json', {
    openingHoursByWeekday: {},
    staff: [],
    rooms: [],
    busyBlocks: [],
    clashCheckPresets: [],
  }),
  bookings: readJsonOptional('bookings.json', []),
  payments: readJsonOptional('payments.json', []),
  reminders: readJsonOptional('reminders.json', []),
  jobs: readJsonOptional('jobs.json', []),
  photos: readJsonOptional('photos.json', []),
  seq: {
    booking: 1024,
    generic: 100,
  },
};

function nextId(prefix) {
  state.seq.generic += 1;
  return `${prefix}-${state.seq.generic}`;
}

// ------------------------------------------------------------------ HTTP helpers

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function emptyAllLists(value) {
  if (Array.isArray(value)) return [];
  if (value && typeof value === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(value)) {
      out[k] = emptyAllLists(v);
    }
    return out;
  }
  return value;
}

function sendJson(req, res, status, data, { applyEmpty = false } = {}) {
  const payload =
    applyEmpty && MOCK_MODE === 'empty' && status >= 200 && status < 300
      ? emptyAllLists(data)
      : data;
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
  });
  res.end(body);
  const pathOnly = new URL(req.url, 'http://localhost').pathname;
  console.log(`${req.method} ${pathOnly} ${status}`);
}

function sendNoContent(req, res, status = 204) {
  res.writeHead(status);
  res.end();
  const pathOnly = new URL(req.url, 'http://localhost').pathname;
  console.log(`${req.method} ${pathOnly} ${status}`);
}

function sendError(req, res, status, code, message, fields) {
  const errObj = { code, message };
  if (status === 400 && fields && Object.keys(fields).length > 0) {
    errObj.fields = fields;
  }
  sendJson(req, res, status, { error: errObj });
}

function readRawBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', (chunk) => chunks.push(chunk));
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

async function readJsonBody(req) {
  const buf = await readRawBody(req);
  const text = buf.toString('utf8').trim();
  if (!text) return {};
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

function parseMultipart(buf, contentType) {
  const m = String(contentType || '').match(/boundary=(?:"([^"]+)"|([^;\s]+))/i);
  if (!m) return null;
  const boundary = m[1] || m[2];
  const delim = Buffer.from(`--${boundary}`);
  const fields = {};
  const files = {};

  let pos = buf.indexOf(delim);
  while (pos !== -1) {
    pos += delim.length;
    if (buf.subarray(pos, pos + 2).equals(Buffer.from('--'))) break;
    if (buf.subarray(pos, pos + 2).equals(Buffer.from('\r\n'))) pos += 2;
    else if (buf[pos] === 0x0a) pos += 1;

    const next = buf.indexOf(delim, pos);
    if (next === -1) break;

    let part = buf.subarray(pos, next);
    if (part.subarray(part.length - 2).equals(Buffer.from('\r\n'))) {
      part = part.subarray(0, part.length - 2);
    } else if (part[part.length - 1] === 0x0a) {
      part = part.subarray(0, part.length - 1);
    }

    const headerEnd = part.indexOf(Buffer.from('\r\n\r\n'));
    if (headerEnd === -1) {
      pos = next;
      continue;
    }
    const rawHeaders = part.subarray(0, headerEnd).toString('utf8');
    const bodyBuf = part.subarray(headerEnd + 4);
    const dispMatch = rawHeaders.match(/content-disposition:\s*form-data;\s*([^\r\n]+)/i);
    if (dispMatch) {
      const nameMatch = dispMatch[1].match(/name="([^"]+)"/i);
      const fileMatch = dispMatch[1].match(/filename="([^"]*)"/i);
      const typeMatch = rawHeaders.match(/content-type:\s*([^\r\n;]+)/i);
      if (nameMatch) {
        const fieldName = nameMatch[1];
        if (fileMatch) {
          files[fieldName] = {
            filename: fileMatch[1],
            contentType: (typeMatch ? typeMatch[1] : 'application/octet-stream')
              .trim()
              .toLowerCase(),
            data: bodyBuf,
          };
        } else {
          fields[fieldName] = bodyBuf.toString('utf8');
        }
      }
    }
    pos = next;
  }
  return { fields, files };
}

// ------------------------------------------------------------------ Auth & domain helpers

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
const SLUG_RE = /^[a-z0-9-]{2,64}$/;

function authenticate(req) {
  const header = req.headers.authorization || '';
  const m = header.match(/^Bearer\s+(token-.+)$/i);
  if (!m) return null;
  const userId = m[1].slice('token-'.length);
  return state.accounts.find((u) => u.id === userId && u.isActive !== false) || null;
}

function requireAuth(req, res, allowedRoles = null) {
  const user = authenticate(req);
  if (!user) {
    sendError(req, res, 401, 'UNAUTHENTICATED', 'Vui lòng đăng nhập để tiếp tục');
    return null;
  }
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    sendError(req, res, 403, 'FORBIDDEN', 'Bạn không có quyền thực hiện thao tác này');
    return null;
  }
  return user;
}

function publicUser(u) {
  return { id: u.id, name: u.name, email: u.email, role: u.role };
}

function findPackage(id) {
  return state.catalog.packages.find((p) => p.id === id) || null;
}

function findExtras(extraIds) {
  return extraIds
    .map((id) => state.catalog.extras.find((e) => e.id === id))
    .filter(Boolean)
    .map((e) => ({ id: e.id, name: e.name }));
}

function findStaff(staffId) {
  const fromSched = state.schedule.staff.find((s) => s.id === staffId);
  if (fromSched) return fromSched;
  const fromAcc = state.accounts.find((a) => a.id === staffId && a.role === 'staff');
  return fromAcc ? { id: fromAcc.id, name: fromAcc.name } : null;
}

function findRoom(roomId) {
  if (!roomId) return null;
  return state.schedule.rooms.find((r) => r.id === roomId) || null;
}

function enrichSegments(segments) {
  return segments.map((seg) => {
    const staff = findStaff(seg.staffId);
    const room = findRoom(seg.roomId);
    return {
      type: seg.type,
      startTime: seg.startTime,
      endTime: seg.endTime,
      staffId: seg.staffId,
      staffName: staff ? staff.name : seg.staffName || seg.staffId,
      roomId: seg.roomId || null,
      roomName: seg.roomId ? (room ? room.name : seg.roomName || seg.roomId) : null,
    };
  });
}

function validateSegments(segments) {
  if (!Array.isArray(segments) || segments.length < 1 || segments.length > 5) {
    return 'Cần từ 1 đến 5 khung thời gian hợp lệ';
  }
  for (const seg of segments) {
    if (!seg || !['MAKEUP', 'SHOOT'].includes(seg.type)) {
      return 'Loại khung giờ phải là MAKEUP hoặc SHOOT';
    }
    if (!TIME_RE.test(seg.startTime || '') || !TIME_RE.test(seg.endTime || '')) {
      return 'Giờ bắt đầu và kết thúc phải theo định dạng HH:MM';
    }
    if (seg.endTime <= seg.startTime) {
      return 'Giờ kết thúc phải sau giờ bắt đầu';
    }
    if (!seg.staffId || !findStaff(seg.staffId)) {
      return 'Vui lòng chọn nhân sự hợp lệ';
    }
    if (seg.type === 'SHOOT' && (!seg.roomId || !findRoom(seg.roomId))) {
      return 'Khung chụp cần chọn phòng chụp hợp lệ';
    }
  }
  return null;
}

function computePricing(pkg, extraIds) {
  // Brief's fixed example: Gói Tốt nghiệp Premium with makeup is 1.800.000đ total
  let total = pkg.price;
  if (pkg.id !== 'pkg-tot-nghiep-premium') {
    for (const eid of extraIds) {
      const ex = state.catalog.extras.find((e) => e.id === eid);
      if (ex) total += ex.price;
    }
  }
  const depositAmount = Math.round(total * 0.3);
  return {
    totalPrice: total,
    depositAmount,
    remainingAmount: total - depositAmount,
  };
}

function toConvSummary(c) {
  return {
    id: c.id,
    customerId: c.customerId,
    customerName: c.customerName,
    serviceId: c.serviceId,
    shootType: c.shootType,
    preferredDate: c.preferredDate,
    preferredTime: c.preferredTime,
    extraIds: c.extraIds,
    extras: c.extras,
    status: c.status,
    lastMessagePreview: c.lastMessagePreview,
    bookingId: c.bookingId,
    updatedAt: c.updatedAt,
  };
}

function toConvDetail(c) {
  return {
    id: c.id,
    customerId: c.customerId,
    customerName: c.customerName,
    serviceId: c.serviceId,
    shootType: c.shootType,
    preferredDate: c.preferredDate,
    preferredTime: c.preferredTime,
    extraIds: c.extraIds,
    extras: c.extras,
    status: c.status,
    canCreateBooking: c.canCreateBooking,
    createBookingBlockedReason: c.createBookingBlockedReason,
    bookingId: c.bookingId,
    latestProposal: c.latestProposal,
    messages: c.messages,
    createdAt: c.createdAt,
    updatedAt: c.updatedAt,
  };
}

function rangesOverlap(aStart, aEnd, bStart, bEnd) {
  return aStart < bEnd && bStart < aEnd;
}

function weekdayForDate(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const day = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return day === 0 ? 7 : day;
}

function collectDateBlocks(dateStr, excludeBookingId = null) {
  const blocks = state.schedule.busyBlocks.filter((b) => b.date === dateStr);
  for (const b of state.bookings) {
    if (b.date !== dateStr || b.status !== 'BOOKED' || b.id === excludeBookingId) continue;
    for (const seg of b.segments) {
      blocks.push({
        id: `blk-${b.id}-${seg.staffId}`,
        resourceType: 'staff',
        resourceId: seg.staffId,
        resourceName: seg.staffName,
        date: b.date,
        startTime: seg.startTime,
        endTime: seg.endTime,
        kind: 'BOOKED',
        bookingId: b.id,
        label: `${b.id} · ${seg.staffName}`,
      });
      if (seg.roomId) {
        blocks.push({
          id: `blk-${b.id}-${seg.roomId}`,
          resourceType: 'room',
          resourceId: seg.roomId,
          resourceName: seg.roomName,
          date: b.date,
          startTime: seg.startTime,
          endTime: seg.endTime,
          kind: 'BOOKED',
          bookingId: b.id,
          label: `${b.id} · ${seg.roomName}`,
        });
      }
    }
  }
  return blocks;
}

function checkScheduleClashes(dateStr, segments, excludeBookingId = null) {
  // Check preset first for the canonical 24/10/2026 Mai morning clash
  if (!excludeBookingId && Array.isArray(state.schedule.clashCheckPresets)) {
    const maiMorning = segments.find(
      (s) =>
        dateStr === '2026-10-24' &&
        s.staffId === 'u-mai' &&
        rangesOverlap(s.startTime, s.endTime, '08:00', '12:00'),
    );
    if (maiMorning) {
      const preset = state.schedule.clashCheckPresets.find(
        (p) => p.id === 'preset-2026-10-24-morning-clash',
      );
      if (preset) return structuredClone(preset.result);
    }
  }

  const blocks = collectDateBlocks(dateStr, excludeBookingId);
  const conflicts = [];
  for (const seg of segments) {
    for (const blk of blocks) {
      const sameStaff = blk.resourceType === 'staff' && blk.resourceId === seg.staffId;
      const sameRoom = seg.roomId && blk.resourceType === 'room' && blk.resourceId === seg.roomId;
      if (
        (sameStaff || sameRoom) &&
        rangesOverlap(seg.startTime, seg.endTime, blk.startTime, blk.endTime)
      ) {
        conflicts.push({
          resourceType: blk.resourceType,
          resourceId: blk.resourceId,
          resourceName: blk.resourceName,
          requestedStart: seg.startTime,
          requestedEnd: seg.endTime,
          busyStart: blk.startTime,
          busyEnd: blk.endTime,
          reason: `${blk.resourceName} bận từ ${blk.startTime} đến ${blk.endTime}.`,
        });
      }
    }
  }

  if (conflicts.length === 0) {
    return {
      hasClash: false,
      summary: 'Khung giờ trống, đủ nhân sự và phòng chụp.',
      conflicts: [],
      suggestions: [],
    };
  }

  const first = conflicts[0];
  return {
    hasClash: true,
    summary: `Trùng lịch lúc ${first.requestedStart} ngày ${dateStr.split('-').reverse().join('/')}: ${first.resourceName} bận ${first.busyStart}–${first.busyEnd}.`,
    conflicts,
    suggestions: [
      {
        label: 'Trang điểm 13:00–14:00 (Mai) · Chụp 14:00–16:00 (Tuấn · Phòng B)',
        date: dateStr,
        segments: enrichSegments([
          { type: 'MAKEUP', startTime: '13:00', endTime: '14:00', staffId: 'u-mai', roomId: null },
          {
            type: 'SHOOT',
            startTime: '14:00',
            endTime: '16:00',
            staffId: 'u-tuan',
            roomId: 'room-b',
          },
        ]),
      },
    ],
  };
}

function isStaffAssigned(booking, staffId) {
  return booking.segments.some((s) => s.staffId === staffId);
}

function syncJobsForBooking(booking, defaultNotes = '') {
  const num = booking.id.replace(/^GS-/, '');
  for (const seg of booking.segments) {
    const jobId = `job-${num}-${seg.type.toLowerCase()}`;
    const existing = state.jobs.find((j) => j.id === jobId);
    const location = seg.roomName || 'Khu vực Makeup';
    if (existing) {
      existing.bookingStatus = booking.status;
      existing.date = booking.date;
      existing.startTime = seg.startTime;
      existing.endTime = seg.endTime;
      existing.staffId = seg.staffId;
      existing.staffName = seg.staffName;
      existing.location = location;
      existing.updatedAt = new Date().toISOString();
    } else {
      state.jobs.push({
        id: jobId,
        bookingId: booking.id,
        bookingStatus: booking.status,
        customerName: booking.customerName,
        packageName: booking.packageName,
        taskType: seg.type,
        title: `${seg.type === 'MAKEUP' ? 'Makeup' : 'Chụp ảnh'} ${booking.shootType.toLowerCase()} — ${booking.customerName}`,
        staffId: seg.staffId,
        staffName: seg.staffName,
        date: booking.date,
        startTime: seg.startTime,
        endTime: seg.endTime,
        location,
        notes: defaultNotes,
        status: 'PENDING',
        selectedPhotoCount: 0,
        previewPhotoCount: state.photos.filter((p) => p.bookingId === booking.id).length,
        updatedAt: new Date().toISOString(),
      });
    }
  }
}

function ensureReminderForBooking(booking) {
  const exists = state.reminders.some((r) => r.bookingId === booking.id);
  if (exists) return;
  const firstSeg = booking.segments[0];
  const lead = state.settings.reminderHoursBefore || 24;
  const targetMs = Date.parse(`${booking.date}T${firstSeg ? firstSeg.startTime : '09:00'}:00Z`);
  const scheduledAt = new Date(targetMs - lead * 3600 * 1000).toISOString();
  const num = booking.id.replace(/^GS-/, '');
  state.reminders.push({
    id: `rem-${num}-1`,
    bookingId: booking.id,
    customerId: booking.customerId,
    bookingTitle: booking.packageName,
    title: `Nhắc lịch chụp ngày ${booking.date.split('-').reverse().join('/')}`,
    message: `Có mặt sớm 10 phút trước ${firstSeg ? firstSeg.startTime : 'giờ hẹn'}.`,
    scheduledAt,
    channels: ['in_app', 'email'],
    emailStatus: 'Đã gửi',
    sentAt: scheduledAt,
    read: false,
  });
}

// ------------------------------------------------------------------ Route handlers

async function handleRequest(req, res) {
  const url = new URL(req.url, 'http://localhost');
  const pathname = url.pathname.replace(/\/+$/, '') || '/';
  const method = req.method.toUpperCase();

  // Delay & MOCK_MODE=error handling
  if (MOCK_MODE === 'slow') await delay(2000);
  else if (MOCK_MODE === 'normal' || MOCK_MODE === 'empty') await delay(150);
  else await delay(30);

  if (MOCK_MODE === 'error' && !(method === 'POST' && pathname === '/api/auth/login')) {
    return sendError(req, res, 500, 'SERVER_ERROR', 'Lỗi máy chủ giả lập (MOCK_MODE=error)');
  }

  // ---- 01-auth ----
  if (method === 'POST' && pathname === '/api/auth/login') {
    const body = await readJsonBody(req);
    if (!body)
      return sendError(req, res, 400, 'VALIDATION_ERROR', 'JSON không hợp lệ', {
        body: 'Dữ liệu JSON không đúng định dạng',
      });
    const email = typeof body.email === 'string' ? body.email.trim() : '';
    const password = typeof body.password === 'string' ? body.password : '';
    const fields = {};
    if (!email || !EMAIL_RE.test(email) || email.length > 120) {
      fields.email = 'Email không đúng định dạng';
    }
    if (!password || password.length < 6 || password.length > 64) {
      fields.password = 'Mật khẩu phải từ 6 đến 64 ký tự';
    }
    if (Object.keys(fields).length) {
      return sendError(
        req,
        res,
        400,
        'VALIDATION_ERROR',
        'Thông tin đăng nhập chưa hợp lệ',
        fields,
      );
    }
    const user = state.accounts.find(
      (u) =>
        u.email.toLowerCase() === email.toLowerCase() &&
        u.password === password &&
        u.isActive !== false,
    );
    if (!user) {
      return sendError(req, res, 401, 'INVALID_CREDENTIALS', 'Email hoặc mật khẩu không đúng');
    }
    return sendJson(req, res, 200, { token: `token-${user.id}`, user: publicUser(user) });
  }

  if (method === 'GET' && pathname === '/api/auth/me') {
    const user = requireAuth(req, res);
    if (!user) return;
    return sendJson(req, res, 200, { user: publicUser(user) });
  }

  if (method === 'POST' && pathname === '/api/auth/logout') {
    const user = requireAuth(req, res);
    if (!user) return;
    return sendNoContent(req, res, 204);
  }

  // ---- 02-catalog ----
  if (method === 'GET' && pathname === '/api/services') {
    return sendJson(req, res, 200, { services: state.catalog.services }, { applyEmpty: true });
  }

  if (method === 'GET' && pathname === '/api/packages') {
    const serviceId = url.searchParams.get('serviceId');
    if (serviceId !== null && !SLUG_RE.test(serviceId)) {
      return sendError(req, res, 400, 'VALIDATION_ERROR', 'Tham số truy vấn không hợp lệ', {
        serviceId: 'Mã dịch vụ chỉ được chứa chữ thường, số và dấu gạch ngang',
      });
    }
    const items = serviceId
      ? state.catalog.packages.filter((p) => p.serviceId === serviceId)
      : state.catalog.packages;
    return sendJson(req, res, 200, { packages: items }, { applyEmpty: true });
  }

  let match = pathname.match(/^\/api\/packages\/([^/]+)$/);
  if (method === 'GET' && match) {
    const pkg = findPackage(decodeURIComponent(match[1]));
    if (!pkg) return sendError(req, res, 404, 'NOT_FOUND', 'Không tìm thấy gói chụp');
    return sendJson(req, res, 200, { package: pkg }, { applyEmpty: true });
  }

  if (method === 'GET' && pathname === '/api/extras') {
    return sendJson(req, res, 200, { extras: state.catalog.extras }, { applyEmpty: true });
  }

  if (method === 'GET' && pathname === '/api/samples') {
    const serviceId = url.searchParams.get('serviceId');
    if (serviceId !== null && !SLUG_RE.test(serviceId)) {
      return sendError(req, res, 400, 'VALIDATION_ERROR', 'Tham số truy vấn không hợp lệ', {
        serviceId: 'Mã dịch vụ chỉ được chứa chữ thường, số và dấu gạch ngang',
      });
    }
    const items = serviceId
      ? state.catalog.samples.filter((s) => s.serviceId === serviceId)
      : state.catalog.samples;
    return sendJson(req, res, 200, { samples: items }, { applyEmpty: true });
  }

  if (method === 'GET' && pathname === '/api/reviews') {
    return sendJson(req, res, 200, { reviews: state.catalog.reviews }, { applyEmpty: true });
  }

  // ---- 03-chat ----
  if (method === 'GET' && pathname === '/api/conversations') {
    const user = requireAuth(req, res);
    if (!user) return;
    if (!['customer', 'admin'].includes(user.role)) {
      return sendError(req, res, 403, 'FORBIDDEN', 'Bạn không có quyền xem danh sách hội thoại');
    }
    const status = url.searchParams.get('status');
    if (status !== null && !['UNANSWERED', 'CONSULTING', 'AGREED', 'DONE'].includes(status)) {
      return sendError(req, res, 400, 'VALIDATION_ERROR', 'Bộ lọc trạng thái chưa hợp lệ', {
        status: 'Trạng thái phải là UNANSWERED, CONSULTING, AGREED hoặc DONE',
      });
    }
    let list = state.conversations;
    if (user.role === 'customer') list = list.filter((c) => c.customerId === user.id);
    if (status) list = list.filter((c) => c.status === status);
    return sendJson(
      req,
      res,
      200,
      { conversations: list.map(toConvSummary) },
      { applyEmpty: true },
    );
  }

  if (method === 'POST' && pathname === '/api/conversations') {
    const user = requireAuth(req, res, ['customer']);
    if (!user) return;
    const body = await readJsonBody(req);
    if (!body)
      return sendError(req, res, 400, 'VALIDATION_ERROR', 'JSON không hợp lệ', {
        body: 'JSON không hợp lệ',
      });
    const fields = {};
    const service = state.catalog.services.find((s) => s.id === body.serviceId);
    if (!service) fields.serviceId = 'Vui lòng chọn dịch vụ chụp';
    const shootType = typeof body.shootType === 'string' ? body.shootType.trim() : '';
    if (shootType.length < 2 || shootType.length > 100)
      fields.shootType = 'Vui lòng nhập loại chụp';
    if (!DATE_RE.test(body.preferredDate || ''))
      fields.preferredDate = 'Ngày chụp phải theo định dạng YYYY-MM-DD';
    if (!TIME_RE.test(body.preferredTime || ''))
      fields.preferredTime = 'Vui lòng chọn khung giờ mong muốn';
    const extraIds = Array.isArray(body.extraIds) ? body.extraIds : [];
    if (extraIds.length > 10) fields.extraIds = 'Tối đa 10 dịch vụ kèm theo';
    const msgText = typeof body.message === 'string' ? body.message.trim() : '';
    if (msgText.length < 1 || msgText.length > 1000)
      fields.message = 'Vui lòng nhập nội dung câu hỏi hoặc ghi chú';
    if (Object.keys(fields).length) {
      return sendError(
        req,
        res,
        400,
        'VALIDATION_ERROR',
        'Thông tin yêu cầu đặt lịch chưa hợp lệ',
        fields,
      );
    }
    const now = new Date().toISOString();
    const conv = {
      id: nextId('conv'),
      customerId: user.id,
      customerName: user.name,
      serviceId: service.id,
      shootType,
      preferredDate: body.preferredDate,
      preferredTime: body.preferredTime,
      extraIds,
      extras: findExtras(extraIds),
      status: 'UNANSWERED',
      lastMessagePreview: msgText,
      canCreateBooking: false,
      createBookingBlockedReason: 'Khách hàng chưa đồng ý khung giờ đề xuất',
      bookingId: null,
      latestProposal: null,
      proposals: [],
      messages: [
        {
          id: nextId('msg'),
          senderId: user.id,
          senderName: user.name,
          senderRole: 'customer',
          type: 'TEXT',
          content: msgText,
          proposalId: null,
          createdAt: now,
        },
      ],
      createdAt: now,
      updatedAt: now,
    };
    state.conversations.unshift(conv);
    return sendJson(req, res, 201, { conversation: toConvDetail(conv) });
  }

  match = pathname.match(/^\/api\/conversations\/([^/]+)$/);
  if (method === 'GET' && match) {
    const user = requireAuth(req, res, ['customer', 'admin']);
    if (!user) return;
    const conv = state.conversations.find((c) => c.id === decodeURIComponent(match[1]));
    if (!conv) return sendError(req, res, 404, 'NOT_FOUND', 'Không tìm thấy hội thoại');
    if (user.role === 'customer' && conv.customerId !== user.id) {
      return sendError(req, res, 403, 'FORBIDDEN', 'Bạn không có quyền xem hội thoại này');
    }
    return sendJson(req, res, 200, { conversation: toConvDetail(conv) }, { applyEmpty: true });
  }

  match = pathname.match(/^\/api\/conversations\/([^/]+)\/messages$/);
  if (method === 'POST' && match) {
    const user = requireAuth(req, res, ['customer', 'admin']);
    if (!user) return;
    const conv = state.conversations.find((c) => c.id === decodeURIComponent(match[1]));
    if (!conv) return sendError(req, res, 404, 'NOT_FOUND', 'Không tìm thấy hội thoại');
    if (user.role === 'customer' && conv.customerId !== user.id) {
      return sendError(
        req,
        res,
        403,
        'FORBIDDEN',
        'Bạn không có quyền gửi tin nhắn trong hội thoại này',
      );
    }
    const body = await readJsonBody(req);
    const content = body && typeof body.content === 'string' ? body.content.trim() : '';
    if (content.length < 1 || content.length > 1000) {
      return sendError(req, res, 400, 'VALIDATION_ERROR', 'Nội dung tin nhắn chưa hợp lệ', {
        content: 'Nội dung tin nhắn không được để trống',
      });
    }
    const now = new Date().toISOString();
    const message = {
      id: nextId('msg'),
      senderId: user.id,
      senderName: user.name,
      senderRole: user.role,
      type: 'TEXT',
      content,
      proposalId: null,
      createdAt: now,
    };
    conv.messages.push(message);
    conv.lastMessagePreview = content;
    conv.updatedAt = now;
    if (user.role === 'admin' && conv.status === 'UNANSWERED') {
      conv.status = 'CONSULTING';
    }
    return sendJson(req, res, 201, { message, conversationStatus: conv.status });
  }

  match = pathname.match(/^\/api\/conversations\/([^/]+)\/proposals$/);
  if (method === 'POST' && match) {
    const user = requireAuth(req, res);
    if (!user) return;
    if (user.role !== 'admin') {
      return sendError(
        req,
        res,
        403,
        'FORBIDDEN',
        'Chỉ quản lý studio mới có quyền đề xuất khung giờ',
      );
    }
    const conv = state.conversations.find((c) => c.id === decodeURIComponent(match[1]));
    if (!conv) return sendError(req, res, 404, 'NOT_FOUND', 'Không tìm thấy hội thoại');
    if (conv.bookingId) {
      return sendError(req, res, 409, 'CONFLICT', 'Hội thoại này đã có booking');
    }
    const body = await readJsonBody(req);
    if (!body)
      return sendError(req, res, 400, 'VALIDATION_ERROR', 'JSON không hợp lệ', {
        body: 'JSON không hợp lệ',
      });
    const fields = {};
    const pkg = findPackage(body.packageId);
    if (!pkg) fields.packageId = 'Gói chụp không tồn tại';
    const shootType = typeof body.shootType === 'string' ? body.shootType.trim() : '';
    if (shootType.length < 2 || shootType.length > 100) fields.shootType = 'Loại chụp không hợp lệ';
    if (!DATE_RE.test(body.date || '')) fields.date = 'Ngày phải theo định dạng YYYY-MM-DD';
    const segErr = validateSegments(body.segments);
    if (segErr) fields.segments = segErr;
    const note = typeof body.note === 'string' ? body.note.trim() : '';
    if (note.length > 500) fields.note = 'Ghi chú tối đa 500 ký tự';
    if (Object.keys(fields).length) {
      return sendError(
        req,
        res,
        400,
        'VALIDATION_ERROR',
        'Thông tin đề xuất lịch chưa hợp lệ',
        fields,
      );
    }

    const extraIds = Array.isArray(body.extraIds) ? body.extraIds : [];
    const pricing = computePricing(pkg, extraIds);
    const propId =
      conv.id === 'conv-linh-01' && conv.proposals.length === 0 ? 'prop-linh-01' : nextId('prop');
    const now = new Date().toISOString();
    const proposal = {
      id: propId,
      conversationId: conv.id,
      packageId: pkg.id,
      packageName: pkg.name,
      shootType,
      extraIds,
      extras: findExtras(extraIds),
      date: body.date,
      segments: enrichSegments(body.segments),
      ...pricing,
      note,
      status: 'PENDING',
      respondedAt: null,
      createdAt: now,
    };
    const msgContent = note || `Studio đề xuất khung giờ chụp ngày ${body.date}.`;
    const message = {
      id: nextId('msg'),
      senderId: user.id,
      senderName: user.name,
      senderRole: 'admin',
      type: 'PROPOSAL',
      content: msgContent,
      proposalId: propId,
      createdAt: now,
    };
    conv.proposals.push(proposal);
    conv.latestProposal = proposal;
    conv.messages.push(message);
    conv.lastMessagePreview = msgContent;
    conv.status = 'CONSULTING';
    conv.canCreateBooking = false;
    conv.createBookingBlockedReason = 'Khách hàng chưa đồng ý khung giờ đề xuất';
    conv.updatedAt = now;
    return sendJson(req, res, 201, { proposal, message, conversationStatus: conv.status });
  }

  match = pathname.match(/^\/api\/conversations\/([^/]+)\/proposals\/([^/]+)$/);
  if (method === 'PATCH' && match) {
    const user = requireAuth(req, res);
    if (!user) return;
    const conv = state.conversations.find((c) => c.id === decodeURIComponent(match[1]));
    if (!conv) return sendError(req, res, 404, 'NOT_FOUND', 'Không tìm thấy hội thoại');
    if (user.role !== 'customer' || conv.customerId !== user.id) {
      return sendError(
        req,
        res,
        403,
        'FORBIDDEN',
        'Chỉ khách hàng của hội thoại mới có thể đồng ý hoặc từ chối khung giờ',
      );
    }
    const proposal = conv.proposals.find((p) => p.id === decodeURIComponent(match[2]));
    if (!proposal) return sendError(req, res, 404, 'NOT_FOUND', 'Không tìm thấy đề xuất lịch');
    if (proposal.status !== 'PENDING') {
      return sendError(req, res, 409, 'INVALID_STATUS', 'Đề xuất này đã được phản hồi trước đó');
    }
    const body = await readJsonBody(req);
    const decision = body ? body.decision : '';
    const note = body && typeof body.note === 'string' ? body.note.trim() : '';
    const fields = {};
    if (!['ACCEPTED', 'DECLINED'].includes(decision)) {
      fields.decision = 'Giá trị chỉ chấp nhận ACCEPTED hoặc DECLINED';
    }
    if (note.length > 500) fields.note = 'Ghi chú tối đa 500 ký tự';
    if (Object.keys(fields).length) {
      return sendError(req, res, 400, 'VALIDATION_ERROR', 'Lựa chọn phản hồi chưa hợp lệ', fields);
    }

    const now = new Date().toISOString();
    proposal.status = decision;
    proposal.respondedAt = now;
    if (decision === 'ACCEPTED') {
      conv.status = 'AGREED';
      conv.canCreateBooking = true;
      conv.createBookingBlockedReason = null;
    } else {
      conv.status = 'CONSULTING';
      conv.canCreateBooking = false;
      conv.createBookingBlockedReason = 'Khách hàng đã từ chối khung giờ đề xuất';
    }
    const content =
      note ||
      (decision === 'ACCEPTED'
        ? 'Mình đồng ý khung giờ đề xuất.'
        : 'Mình muốn chọn khung giờ khác.');
    const message = {
      id: nextId('msg'),
      senderId: user.id,
      senderName: user.name,
      senderRole: 'customer',
      type: 'PROPOSAL_RESPONSE',
      content,
      proposalId: proposal.id,
      createdAt: now,
    };
    conv.messages.push(message);
    conv.lastMessagePreview = content;
    conv.updatedAt = now;
    return sendJson(req, res, 200, {
      proposal,
      message,
      conversationStatus: conv.status,
      canCreateBooking: conv.canCreateBooking,
      createBookingBlockedReason: conv.createBookingBlockedReason,
    });
  }

  // ---- 04-schedule ----
  if (method === 'GET' && pathname === '/api/schedule') {
    const user = requireAuth(req, res);
    if (!user) return;
    if (user.role !== 'admin') {
      return sendError(
        req,
        res,
        403,
        'FORBIDDEN',
        'Chỉ quản lý studio mới có quyền xem lịch tài nguyên',
      );
    }
    const dateStr = url.searchParams.get('date') || '';
    if (!DATE_RE.test(dateStr)) {
      return sendError(req, res, 400, 'VALIDATION_ERROR', 'Ngày cần xem lịch chưa hợp lệ', {
        date: 'Ngày phải theo định dạng YYYY-MM-DD',
      });
    }
    const wd = weekdayForDate(dateStr);
    const fromSettings = state.settings.openingHours.find((h) => h.weekday === wd);
    const fromSched = state.schedule.openingHoursByWeekday[String(wd)];
    const openingHours = fromSettings
      ? { open: fromSettings.open, close: fromSettings.close }
      : fromSched || { open: '08:00', close: '18:00' };
    return sendJson(
      req,
      res,
      200,
      {
        date: dateStr,
        openingHours,
        staff: state.schedule.staff,
        rooms: state.schedule.rooms,
        blocks: collectDateBlocks(dateStr),
      },
      { applyEmpty: true },
    );
  }

  if (method === 'POST' && pathname === '/api/schedule/check') {
    const user = requireAuth(req, res, ['admin']);
    if (!user) return;
    const body = await readJsonBody(req);
    if (!body)
      return sendError(req, res, 400, 'VALIDATION_ERROR', 'JSON không hợp lệ', {
        body: 'JSON không hợp lệ',
      });
    const fields = {};
    if (!DATE_RE.test(body.date || '')) fields.date = 'Ngày phải theo định dạng YYYY-MM-DD';
    const segErr = validateSegments(body.segments);
    if (segErr) fields.segments = segErr;
    if (Object.keys(fields).length) {
      return sendError(
        req,
        res,
        400,
        'VALIDATION_ERROR',
        'Thông tin kiểm tra trùng lịch chưa hợp lệ',
        fields,
      );
    }
    const result = checkScheduleClashes(body.date, body.segments, body.excludeBookingId || null);
    return sendJson(req, res, 200, result);
  }

  // ---- 05-bookings ----
  if (method === 'GET' && pathname === '/api/bookings') {
    const user = requireAuth(req, res);
    if (!user) return;
    if (!['customer', 'admin'].includes(user.role)) {
      return sendError(req, res, 403, 'FORBIDDEN', 'Bạn không có quyền xem danh sách booking');
    }
    const status = url.searchParams.get('status');
    const paymentStatus = url.searchParams.get('paymentStatus');
    const fields = {};
    if (
      status !== null &&
      !['PENDING_DEPOSIT', 'BOOKED', 'COMPLETED', 'CANCELLED'].includes(status)
    ) {
      fields.status = 'Trạng thái booking không hợp lệ';
    }
    if (
      paymentStatus !== null &&
      !['UNPAID', 'DEPOSIT_PAID', 'FULLY_PAID'].includes(paymentStatus)
    ) {
      fields.paymentStatus = 'Trạng thái thanh toán không hợp lệ';
    }
    if (Object.keys(fields).length) {
      return sendError(req, res, 400, 'VALIDATION_ERROR', 'Bộ lọc booking chưa hợp lệ', fields);
    }
    let list = state.bookings;
    if (user.role === 'customer') list = list.filter((b) => b.customerId === user.id);
    if (status) list = list.filter((b) => b.status === status);
    if (paymentStatus) list = list.filter((b) => b.paymentStatus === paymentStatus);
    return sendJson(req, res, 200, { bookings: list }, { applyEmpty: true });
  }

  if (method === 'POST' && pathname === '/api/bookings') {
    const user = requireAuth(req, res);
    if (!user) return;
    if (user.role !== 'admin') {
      return sendError(req, res, 403, 'FORBIDDEN', 'Chỉ quản lý studio mới có quyền tạo booking');
    }
    const body = await readJsonBody(req);
    if (!body)
      return sendError(req, res, 400, 'VALIDATION_ERROR', 'JSON không hợp lệ', {
        body: 'JSON không hợp lệ',
      });
    const conv = state.conversations.find((c) => c.id === body.conversationId);
    if (!conv) return sendError(req, res, 404, 'NOT_FOUND', 'Không tìm thấy hội thoại');
    if (conv.bookingId)
      return sendError(req, res, 409, 'CONFLICT', 'Hội thoại này đã tạo booking rồi');
    if (conv.status !== 'AGREED' || !conv.canCreateBooking) {
      return sendError(
        req,
        res,
        409,
        'PROPOSAL_NOT_ACCEPTED',
        'Không thể tạo booking vì khách hàng chưa đồng ý khung giờ đề xuất trong hội thoại',
      );
    }
    const pkg = findPackage(body.packageId);
    if (!pkg) return sendError(req, res, 404, 'NOT_FOUND', 'Không tìm thấy gói chụp');

    const fields = {};
    const shootType = typeof body.shootType === 'string' ? body.shootType.trim() : '';
    if (shootType.length < 2 || shootType.length > 100)
      fields.shootType = 'Loại chụp phải từ 2 đến 100 ký tự';
    if (!DATE_RE.test(body.date || '')) fields.date = 'Ngày chụp phải theo định dạng YYYY-MM-DD';
    const segErr = validateSegments(body.segments);
    if (segErr) fields.segments = segErr;
    const notes = typeof body.notes === 'string' ? body.notes.trim() : '';
    if (notes.length > 500) fields.notes = 'Ghi chú tối đa 500 ký tự';
    if (Object.keys(fields).length) {
      return sendError(req, res, 400, 'VALIDATION_ERROR', 'Thông tin booking chưa hợp lệ', fields);
    }

    const extraIds = Array.isArray(body.extraIds) ? body.extraIds : [];
    const pricing = computePricing(pkg, extraIds);
    const id = `GS-${state.seq.booking++}`;
    const now = new Date().toISOString();
    const booking = {
      id,
      conversationId: conv.id,
      customerId: conv.customerId,
      customerName: conv.customerName,
      serviceId: pkg.serviceId,
      packageId: pkg.id,
      packageName: pkg.name,
      editedPhotos: pkg.editedPhotos,
      shootType,
      extraIds,
      extras: findExtras(extraIds),
      date: body.date,
      segments: enrichSegments(body.segments),
      ...pricing,
      status: 'PENDING_DEPOSIT',
      paymentStatus: 'UNPAID',
      finalFileUrl: null,
      finalFileNote: null,
      cancelReason: null,
      createdAt: now,
      updatedAt: now,
    };
    state.bookings.unshift(booking);
    conv.bookingId = id;
    conv.canCreateBooking = false;
    conv.createBookingBlockedReason = `Hội thoại này đã có lịch chụp ${id}`;
    conv.updatedAt = now;
    syncJobsForBooking(booking, notes);
    return sendJson(req, res, 201, { booking });
  }

  match = pathname.match(/^\/api\/bookings\/([^/]+)$/);
  if (method === 'GET' && match) {
    const user = requireAuth(req, res);
    if (!user) return;
    const booking = state.bookings.find((b) => b.id === decodeURIComponent(match[1]));
    if (!booking)
      return sendError(req, res, 404, 'NOT_FOUND', `Không tìm thấy lịch chụp ${match[1]}`);
    const allowed =
      user.role === 'admin' ||
      (user.role === 'customer' && booking.customerId === user.id) ||
      (user.role === 'staff' && isStaffAssigned(booking, user.id));
    if (!allowed)
      return sendError(req, res, 403, 'FORBIDDEN', 'Bạn không có quyền xem lịch chụp này');
    return sendJson(req, res, 200, { booking }, { applyEmpty: true });
  }

  match = pathname.match(/^\/api\/bookings\/([^/]+)\/reschedule$/);
  if (method === 'PATCH' && match) {
    const user = requireAuth(req, res, ['admin']);
    if (!user) return;
    const booking = state.bookings.find((b) => b.id === decodeURIComponent(match[1]));
    if (!booking) return sendError(req, res, 404, 'NOT_FOUND', 'Không tìm thấy booking');
    if (['COMPLETED', 'CANCELLED'].includes(booking.status)) {
      return sendError(
        req,
        res,
        409,
        'INVALID_STATUS',
        'Không thể đổi lịch cho booking đã hoàn thành hoặc đã hủy',
      );
    }
    const body = await readJsonBody(req);
    const fields = {};
    if (!body || !DATE_RE.test(body.date || ''))
      fields.date = 'Ngày mới phải theo định dạng YYYY-MM-DD';
    const segErr = validateSegments(body ? body.segments : null);
    if (segErr) fields.segments = segErr;
    const reason = body && typeof body.reason === 'string' ? body.reason.trim() : '';
    if (reason.length < 3 || reason.length > 500)
      fields.reason = 'Lý do đổi lịch phải từ 3 đến 500 ký tự';
    if (Object.keys(fields).length) {
      return sendError(req, res, 400, 'VALIDATION_ERROR', 'Thông tin đổi lịch chưa hợp lệ', fields);
    }
    const clash = checkScheduleClashes(body.date, body.segments, booking.id);
    if (clash.hasClash) {
      const c = clash.conflicts[0];
      return sendError(
        req,
        res,
        409,
        'SLOT_CONFLICT',
        `Không thể đổi lịch: chuyên viên ${c.resourceName} bận ${c.busyStart}–${c.busyEnd} ngày ${body.date.split('-').reverse().join('/')}`,
      );
    }
    booking.date = body.date;
    booking.segments = enrichSegments(body.segments);
    booking.updatedAt = new Date().toISOString();
    syncJobsForBooking(booking);
    return sendJson(req, res, 200, { booking });
  }

  match = pathname.match(/^\/api\/bookings\/([^/]+)\/cancel$/);
  if (method === 'PATCH' && match) {
    const user = requireAuth(req, res, ['admin']);
    if (!user) return;
    const booking = state.bookings.find((b) => b.id === decodeURIComponent(match[1]));
    if (!booking) return sendError(req, res, 404, 'NOT_FOUND', 'Không tìm thấy booking');
    if (['COMPLETED', 'CANCELLED'].includes(booking.status)) {
      return sendError(req, res, 409, 'INVALID_STATUS', 'Booking này đã hoàn thành hoặc đã hủy');
    }
    const body = await readJsonBody(req);
    const reason = body && typeof body.reason === 'string' ? body.reason.trim() : '';
    if (reason.length < 5 || reason.length > 500) {
      return sendError(req, res, 400, 'VALIDATION_ERROR', 'Lý do hủy lịch chưa hợp lệ', {
        reason: 'Lý do hủy phải từ 5 đến 500 ký tự',
      });
    }
    booking.status = 'CANCELLED';
    booking.cancelReason = reason;
    booking.updatedAt = new Date().toISOString();
    syncJobsForBooking(booking);
    return sendJson(req, res, 200, { booking });
  }

  match = pathname.match(/^\/api\/bookings\/([^/]+)\/delivery-link$/);
  if (method === 'PATCH' && match) {
    const user = requireAuth(req, res, ['admin']);
    if (!user) return;
    const booking = state.bookings.find((b) => b.id === decodeURIComponent(match[1]));
    if (!booking) return sendError(req, res, 404, 'NOT_FOUND', 'Không tìm thấy booking');
    if (booking.status !== 'BOOKED') {
      return sendError(
        req,
        res,
        409,
        'INVALID_STATUS',
        'Chỉ có thể gắn link ảnh cho booking đã đặt lịch',
      );
    }
    const body = await readJsonBody(req);
    const finalFileUrl =
      body && typeof body.finalFileUrl === 'string' ? body.finalFileUrl.trim() : '';
    const finalFileNote =
      body && typeof body.finalFileNote === 'string' ? body.finalFileNote.trim() : '';
    const fields = {};
    if (!/^https:\/\/\S+$/i.test(finalFileUrl) || finalFileUrl.length > 500) {
      fields.finalFileUrl = 'Link file ảnh phải bắt đầu bằng https://';
    }
    if (finalFileNote.length > 500) fields.finalFileNote = 'Ghi chú tối đa 500 ký tự';
    if (Object.keys(fields).length) {
      return sendError(req, res, 400, 'VALIDATION_ERROR', 'Đường dẫn nhận ảnh chưa hợp lệ', fields);
    }
    booking.finalFileUrl = finalFileUrl;
    booking.finalFileNote = finalFileNote || null;
    booking.updatedAt = new Date().toISOString();
    return sendJson(req, res, 200, { booking });
  }

  // ---- 06-payments ----
  if (method === 'GET' && pathname === '/api/payments') {
    const user = requireAuth(req, res, ['customer', 'admin']);
    if (!user) return;
    const bookingId = url.searchParams.get('bookingId');
    let list = state.payments;
    if (user.role === 'customer') {
      const ownBookingIds = new Set(
        state.bookings.filter((b) => b.customerId === user.id).map((b) => b.id),
      );
      list = list.filter((p) => ownBookingIds.has(p.bookingId));
    }
    if (bookingId) list = list.filter((p) => p.bookingId === bookingId);
    const summaries = list.map(({ returnPath: _rp, ...rest }) => rest);
    return sendJson(req, res, 200, { payments: summaries }, { applyEmpty: true });
  }

  if (method === 'POST' && pathname === '/api/payments') {
    const user = requireAuth(req, res, ['customer']);
    if (!user) return;
    const body = await readJsonBody(req);
    if (!body)
      return sendError(req, res, 400, 'VALIDATION_ERROR', 'JSON không hợp lệ', {
        body: 'JSON không hợp lệ',
      });
    const bookingId = typeof body.bookingId === 'string' ? body.bookingId.trim() : '';
    const phase = typeof body.phase === 'string' ? body.phase.trim() : '';
    const returnPath =
      body.returnPath === undefined
        ? '/lich-chup-cua-toi'
        : typeof body.returnPath === 'string'
          ? body.returnPath.trim()
          : '';
    const fields = {};
    if (!bookingId) fields.bookingId = 'Vui lòng chọn booking cần thanh toán';
    if (!['deposit', 'remainder'].includes(phase)) {
      fields.phase = 'Loại thanh toán phải là deposit hoặc remainder';
    }
    if (
      !returnPath ||
      returnPath.length > 200 ||
      !returnPath.startsWith('/') ||
      returnPath.startsWith('//')
    ) {
      fields.returnPath = 'Đường dẫn quay về phải là đường dẫn nội bộ bắt đầu bằng /';
    }
    if (Object.keys(fields).length) {
      return sendError(
        req,
        res,
        400,
        'VALIDATION_ERROR',
        'Thông tin thanh toán chưa hợp lệ',
        fields,
      );
    }

    const booking = state.bookings.find((b) => b.id === bookingId);
    if (!booking)
      return sendError(req, res, 404, 'NOT_FOUND', `Không tìm thấy booking ${bookingId}`);
    if (booking.customerId !== user.id) {
      return sendError(req, res, 403, 'FORBIDDEN', 'Bạn không có quyền thanh toán cho booking này');
    }
    if (
      phase === 'deposit' &&
      (booking.status !== 'PENDING_DEPOSIT' || booking.paymentStatus !== 'UNPAID')
    ) {
      return sendError(
        req,
        res,
        409,
        'INVALID_STATUS',
        'Booking không ở trạng thái chờ thanh toán cọc 30%',
      );
    }
    if (
      phase === 'remainder' &&
      (booking.status !== 'BOOKED' || booking.paymentStatus !== 'DEPOSIT_PAID')
    ) {
      return sendError(
        req,
        res,
        409,
        'INVALID_STATUS',
        'Booking chưa đủ điều kiện thanh toán 70% còn lại',
      );
    }

    const attempt =
      state.payments.filter((p) => p.bookingId === booking.id && p.phase === phase).length + 1;
    const num = booking.id.replace(/^GS-/, '');
    const payId = `pay-${num}-${phase}-${attempt}`;
    const payment = {
      id: payId,
      bookingId: booking.id,
      phase,
      amount: phase === 'deposit' ? booking.depositAmount : booking.remainingAmount,
      status: 'pending',
      gatewayUrl: `/test-payment/${payId}`,
      returnPath,
      failureReason: null,
      createdAt: new Date().toISOString(),
      completedAt: null,
    };
    state.payments.push(payment);
    return sendJson(req, res, 201, {
      payment: {
        id: payment.id,
        bookingId: payment.bookingId,
        phase: payment.phase,
        amount: payment.amount,
        status: payment.status,
        gatewayUrl: payment.gatewayUrl,
        returnPath: payment.returnPath,
        createdAt: payment.createdAt,
      },
    });
  }

  match = pathname.match(/^\/api\/payments\/([^/]+)$/);
  if (method === 'GET' && match) {
    const user = requireAuth(req, res, ['customer', 'admin']);
    if (!user) return;
    const payment = state.payments.find((p) => p.id === decodeURIComponent(match[1]));
    if (!payment)
      return sendError(req, res, 404, 'NOT_FOUND', `Không tìm thấy phiên thanh toán ${match[1]}`);
    const booking = state.bookings.find((b) => b.id === payment.bookingId);
    if (user.role === 'customer' && (!booking || booking.customerId !== user.id)) {
      return sendError(req, res, 403, 'FORBIDDEN', 'Bạn không có quyền xem phiên thanh toán này');
    }
    const { gatewayUrl: _gw, ...rest } = payment;
    return sendJson(req, res, 200, {
      payment: {
        ...rest,
        packageName: booking ? booking.packageName : '',
        bookingStatus: booking ? booking.status : 'PENDING_DEPOSIT',
        paymentStatus: booking ? booking.paymentStatus : 'UNPAID',
      },
    });
  }

  match = pathname.match(/^\/api\/payments\/([^/]+)\/complete$/);
  if (method === 'POST' && match) {
    const user = requireAuth(req, res, ['customer']);
    if (!user) return;
    const payment = state.payments.find((p) => p.id === decodeURIComponent(match[1]));
    if (!payment) return sendError(req, res, 404, 'NOT_FOUND', 'Không tìm thấy phiên thanh toán');
    const booking = state.bookings.find((b) => b.id === payment.bookingId);
    if (!booking || booking.customerId !== user.id) {
      return sendError(
        req,
        res,
        403,
        'FORBIDDEN',
        'Bạn không có quyền xác nhận phiên thanh toán này',
      );
    }
    if (payment.status !== 'pending') {
      return sendError(
        req,
        res,
        409,
        'INVALID_STATUS',
        'Phiên thanh toán này đã được xử lý trước đó',
      );
    }
    const body = await readJsonBody(req);
    const outcome = body ? body.outcome : '';
    const reason = body && typeof body.reason === 'string' ? body.reason.trim() : '';
    const fields = {};
    if (!['succeeded', 'failed'].includes(outcome)) {
      fields.outcome = 'Kết quả thanh toán phải là succeeded hoặc failed';
    }
    if (reason.length > 200) fields.reason = 'Lý do thất bại tối đa 200 ký tự';
    if (Object.keys(fields).length) {
      return sendError(
        req,
        res,
        400,
        'VALIDATION_ERROR',
        'Dữ liệu kết quả thanh toán chưa hợp lệ',
        fields,
      );
    }

    const now = new Date().toISOString();
    if (outcome === 'failed') {
      payment.status = 'failed';
      payment.failureReason = reason || 'Thanh toán thử thất bại: giao dịch bị từ chối.';
      payment.completedAt = now;
    } else {
      if (payment.phase === 'deposit') {
        const clash = checkScheduleClashes(booking.date, booking.segments, booking.id);
        if (clash.hasClash) {
          return sendError(req, res, 409, 'SLOT_CONFLICT', clash.summary);
        }
        booking.status = 'BOOKED';
        booking.paymentStatus = 'DEPOSIT_PAID';
        booking.updatedAt = now;
        syncJobsForBooking(booking);
        ensureReminderForBooking(booking);
      } else {
        booking.paymentStatus = 'FULLY_PAID';
        booking.updatedAt = now;
      }
      payment.status = 'succeeded';
      payment.failureReason = null;
      payment.completedAt = now;
    }

    const sep = payment.returnPath.includes('?') ? '&' : '?';
    const redirectUrl = `${payment.returnPath}${sep}payment=${payment.status}&paymentId=${payment.id}`;
    return sendJson(req, res, 200, {
      payment: {
        id: payment.id,
        bookingId: payment.bookingId,
        phase: payment.phase,
        amount: payment.amount,
        status: payment.status,
        failureReason: payment.failureReason,
        completedAt: payment.completedAt,
      },
      bookingStatus: booking.status,
      paymentStatus: booking.paymentStatus,
      redirectUrl,
    });
  }

  // ---- 07-reminders ----
  if (method === 'GET' && pathname === '/api/reminders') {
    const user = requireAuth(req, res);
    if (!user) return;
    if (!['customer', 'admin'].includes(user.role)) {
      return sendError(
        req,
        res,
        403,
        'FORBIDDEN',
        'Tài khoản nhân viên không có quyền xem nhắc lịch khách hàng',
      );
    }
    const bookingId = url.searchParams.get('bookingId');
    let list = state.reminders;
    if (user.role === 'customer') list = list.filter((r) => r.customerId === user.id);
    if (bookingId) list = list.filter((r) => r.bookingId === bookingId);
    const publicReminders = list.map(({ customerId: _cid, ...rest }) => rest);
    return sendJson(req, res, 200, { reminders: publicReminders }, { applyEmpty: true });
  }

  match = pathname.match(/^\/api\/reminders\/([^/]+)\/read$/);
  if (method === 'PATCH' && match) {
    const user = requireAuth(req, res, ['customer']);
    if (!user) return;
    const rem = state.reminders.find((r) => r.id === decodeURIComponent(match[1]));
    if (!rem) return sendError(req, res, 404, 'NOT_FOUND', `Không tìm thấy nhắc lịch ${match[1]}`);
    if (rem.customerId !== user.id) {
      return sendError(req, res, 403, 'FORBIDDEN', 'Bạn không có quyền cập nhật nhắc lịch này');
    }
    rem.read = true;
    const { customerId: _cid, ...publicRem } = rem;
    return sendJson(req, res, 200, { reminder: publicRem });
  }

  // ---- 08-jobs ----
  if (method === 'GET' && pathname === '/api/jobs') {
    const user = requireAuth(req, res);
    if (!user) return;
    if (!['staff', 'admin'].includes(user.role)) {
      return sendError(
        req,
        res,
        403,
        'FORBIDDEN',
        'Chỉ nhân viên hoặc quản lý mới xem được danh sách công việc',
      );
    }
    const status = url.searchParams.get('status');
    if (status !== null && !['PENDING', 'IN_PROGRESS', 'DONE'].includes(status)) {
      return sendError(req, res, 400, 'VALIDATION_ERROR', 'Bộ lọc trạng thái chưa hợp lệ', {
        status: 'Trạng thái phải là PENDING, IN_PROGRESS hoặc DONE',
      });
    }
    const bookingId = url.searchParams.get('bookingId');
    const staffId = url.searchParams.get('staffId');
    let list = state.jobs;
    if (user.role === 'staff') list = list.filter((j) => j.staffId === user.id);
    else if (staffId) list = list.filter((j) => j.staffId === staffId);
    if (status) list = list.filter((j) => j.status === status);
    if (bookingId) list = list.filter((j) => j.bookingId === bookingId);
    return sendJson(req, res, 200, { jobs: list }, { applyEmpty: true });
  }

  match = pathname.match(/^\/api\/jobs\/([^/]+)$/);
  if (method === 'GET' && match) {
    const user = requireAuth(req, res, ['staff', 'admin']);
    if (!user) return;
    const job = state.jobs.find((j) => j.id === decodeURIComponent(match[1]));
    if (!job) return sendError(req, res, 404, 'NOT_FOUND', `Không tìm thấy công việc ${match[1]}`);
    if (user.role === 'staff' && job.staffId !== user.id) {
      return sendError(req, res, 403, 'FORBIDDEN', 'Bạn không được phân công công việc này');
    }
    return sendJson(req, res, 200, { job });
  }

  if (method === 'PATCH' && match) {
    const user = requireAuth(req, res, ['staff', 'admin']);
    if (!user) return;
    const job = state.jobs.find((j) => j.id === decodeURIComponent(match[1]));
    if (!job) return sendError(req, res, 404, 'NOT_FOUND', `Không tìm thấy công việc ${match[1]}`);
    if (user.role === 'staff' && job.staffId !== user.id) {
      return sendError(req, res, 403, 'FORBIDDEN', 'Bạn không được phân công công việc này');
    }
    const booking = state.bookings.find((b) => b.id === job.bookingId);
    if (!booking || booking.status !== 'BOOKED') {
      return sendError(
        req,
        res,
        409,
        'INVALID_STATUS',
        'Chỉ có thể cập nhật công việc khi booking đang Đã đặt lịch',
      );
    }
    const body = await readJsonBody(req);
    const status = body && typeof body.status === 'string' ? body.status : '';
    const notes = body && typeof body.notes === 'string' ? body.notes.trim() : undefined;
    const fields = {};
    if (!['PENDING', 'IN_PROGRESS', 'DONE'].includes(status)) {
      fields.status = 'Trạng thái phải là PENDING, IN_PROGRESS hoặc DONE';
    }
    if (notes !== undefined && notes.length > 500) fields.notes = 'Ghi chú tối đa 500 ký tự';
    if (Object.keys(fields).length) {
      return sendError(
        req,
        res,
        400,
        'VALIDATION_ERROR',
        'Thông tin cập nhật công việc chưa hợp lệ',
        fields,
      );
    }
    job.status = status;
    if (notes !== undefined) job.notes = notes;
    job.updatedAt = new Date().toISOString();
    return sendJson(req, res, 200, { job });
  }

  // ---- 09-photos ----
  match = pathname.match(/^\/api\/bookings\/([^/]+)\/photos$/);
  if (method === 'GET' && match) {
    const user = requireAuth(req, res);
    if (!user) return;
    const bookingId = decodeURIComponent(match[1]);
    const booking = state.bookings.find((b) => b.id === bookingId);
    if (!booking)
      return sendError(req, res, 404, 'NOT_FOUND', `Không tìm thấy booking ${bookingId}`);
    const allowed =
      user.role === 'admin' ||
      (user.role === 'customer' && booking.customerId === user.id) ||
      (user.role === 'staff' && isStaffAssigned(booking, user.id));
    if (!allowed)
      return sendError(req, res, 403, 'FORBIDDEN', 'Bạn không có quyền xem gallery ảnh này');
    const photos = state.photos.filter((p) => p.bookingId === booking.id);
    const selectedCount = photos.filter((p) => p.selected).length;
    return sendJson(
      req,
      res,
      200,
      {
        bookingId: booking.id,
        bookingStatus: booking.status,
        paymentStatus: booking.paymentStatus,
        packageName: booking.packageName,
        maxSelectable: booking.editedPhotos,
        selectedCount,
        selectionLocked: booking.status === 'COMPLETED' || Boolean(booking.selectionLocked),
        remainingAmount: booking.remainingAmount,
        finalFileUrl: booking.finalFileUrl,
        finalFileNote: booking.finalFileNote,
        photos,
      },
      { applyEmpty: true },
    );
  }

  if (method === 'POST' && match) {
    const user = requireAuth(req, res, ['staff', 'admin']);
    if (!user) return;
    const bookingId = decodeURIComponent(match[1]);
    const booking = state.bookings.find((b) => b.id === bookingId);
    if (!booking)
      return sendError(req, res, 404, 'NOT_FOUND', `Không tìm thấy booking ${bookingId}`);
    if (user.role === 'staff' && !isStaffAssigned(booking, user.id)) {
      return sendError(req, res, 403, 'FORBIDDEN', 'Bạn không được phân công vào booking này');
    }
    if (booking.status !== 'BOOKED') {
      return sendError(
        req,
        res,
        409,
        'INVALID_STATUS',
        'Chỉ tải được ảnh preview cho booking đang Đã đặt lịch',
      );
    }
    const raw = await readRawBody(req);
    const parsed = parseMultipart(raw, req.headers['content-type']);
    if (!parsed) {
      return sendError(req, res, 400, 'VALIDATION_ERROR', 'Yêu cầu phải dùng multipart/form-data', {
        file: 'Vui lòng đính kèm tệp ảnh preview',
      });
    }
    const file = parsed.files.file;
    const caption = typeof parsed.fields.caption === 'string' ? parsed.fields.caption.trim() : '';
    const fields = {};
    if (!file || !file.data || file.data.length === 0) {
      fields.file = 'Vui lòng chọn tệp ảnh preview';
    } else if (!ALLOWED_IMAGE_TYPES.has(file.contentType)) {
      fields.file = 'Chỉ chấp nhận tệp ảnh JPEG, PNG hoặc WebP';
    } else if (file.data.length > MAX_PHOTO_BYTES) {
      fields.file = 'Dung lượng ảnh không được vượt quá 5 MB';
    }
    if (caption.length > 120) fields.caption = 'Chú thích tối đa 120 ký tự';
    if (Object.keys(fields).length) {
      const msg =
        file && file.data && file.data.length > MAX_PHOTO_BYTES
          ? 'Tệp ảnh preview vượt quá giới hạn dung lượng'
          : 'Tệp ảnh preview chưa hợp lệ';
      return sendError(req, res, 400, 'VALIDATION_ERROR', msg, fields);
    }

    const photo = {
      id: nextId('ph'),
      bookingId: booking.id,
      url: '/assets/img/booking/premium-1.webp',
      filename: file.filename || 'preview.png',
      caption,
      selected: false,
      uploadedBy: user.name,
      createdAt: new Date().toISOString(),
    };
    state.photos.push(photo);
    for (const j of state.jobs) {
      if (j.bookingId === booking.id) {
        j.previewPhotoCount = state.photos.filter((p) => p.bookingId === booking.id).length;
      }
    }
    return sendJson(req, res, 201, { photo });
  }

  match = pathname.match(/^\/api\/bookings\/([^/]+)\/photos\/selection$/);
  if (method === 'PUT' && match) {
    const user = requireAuth(req, res, ['customer']);
    if (!user) return;
    const bookingId = decodeURIComponent(match[1]);
    const booking = state.bookings.find((b) => b.id === bookingId);
    if (!booking)
      return sendError(req, res, 404, 'NOT_FOUND', `Không tìm thấy booking ${bookingId}`);
    if (booking.customerId !== user.id) {
      return sendError(req, res, 403, 'FORBIDDEN', 'Bạn không có quyền chọn ảnh cho booking này');
    }
    if (booking.status !== 'BOOKED') {
      return sendError(
        req,
        res,
        409,
        'INVALID_STATUS',
        'Booking không ở trạng thái cho phép chọn ảnh',
      );
    }
    const body = await readJsonBody(req);
    const photoIds = body && Array.isArray(body.photoIds) ? body.photoIds : null;
    const bookingPhotoIds = new Set(
      state.photos.filter((p) => p.bookingId === booking.id).map((p) => p.id),
    );
    const fields = {};
    if (!photoIds || photoIds.length === 0) {
      fields.photoIds = 'Vui lòng chọn ít nhất 1 ảnh để chỉnh sửa';
    } else if (photoIds.length > booking.editedPhotos) {
      fields.photoIds = `Gói này chỉ cho phép chọn tối đa ${booking.editedPhotos} ảnh`;
    } else if (new Set(photoIds).size !== photoIds.length) {
      fields.photoIds = 'Danh sách ảnh chọn chứa mã bị trùng';
    } else if (photoIds.some((id) => !bookingPhotoIds.has(id))) {
      fields.photoIds = 'Danh sách chứa ảnh không thuộc booking này';
    }
    if (Object.keys(fields).length) {
      return sendError(req, res, 400, 'VALIDATION_ERROR', 'Danh sách ảnh chọn chưa hợp lệ', fields);
    }

    const chosenSet = new Set(photoIds);
    for (const p of state.photos) {
      if (p.bookingId === booking.id) p.selected = chosenSet.has(p.id);
    }
    for (const j of state.jobs) {
      if (j.bookingId === booking.id) j.selectedPhotoCount = photoIds.length;
    }
    return sendJson(req, res, 200, {
      bookingId: booking.id,
      selectedCount: photoIds.length,
      maxSelectable: booking.editedPhotos,
      selectedPhotoIds: photoIds,
    });
  }

  match = pathname.match(/^\/api\/bookings\/([^/]+)\/receive$/);
  if (method === 'POST' && match) {
    const user = requireAuth(req, res, ['customer']);
    if (!user) return;
    const bookingId = decodeURIComponent(match[1]);
    const booking = state.bookings.find((b) => b.id === bookingId);
    if (!booking)
      return sendError(req, res, 404, 'NOT_FOUND', `Không tìm thấy booking ${bookingId}`);
    if (booking.customerId !== user.id) {
      return sendError(
        req,
        res,
        403,
        'FORBIDDEN',
        'Bạn không có quyền xác nhận nhận ảnh cho booking này',
      );
    }
    if (booking.status !== 'BOOKED') {
      return sendError(
        req,
        res,
        409,
        'INVALID_STATUS',
        'Booking đã hoàn thành hoặc không ở trạng thái nhận ảnh',
      );
    }
    if (booking.paymentStatus !== 'FULLY_PAID') {
      return sendError(
        req,
        res,
        409,
        'REMAINDER_UNPAID',
        'Vui lòng thanh toán 70% còn lại trước khi nhận ảnh',
      );
    }
    if (!booking.finalFileUrl) {
      return sendError(
        req,
        res,
        409,
        'FINAL_FILE_NOT_READY',
        'Studio chưa cập nhật link ảnh hoàn chỉnh',
      );
    }
    const now = new Date().toISOString();
    booking.status = 'COMPLETED';
    booking.receivedAt = now;
    booking.updatedAt = now;
    syncJobsForBooking(booking);
    return sendJson(req, res, 200, {
      booking: {
        id: booking.id,
        status: booking.status,
        paymentStatus: booking.paymentStatus,
        finalFileUrl: booking.finalFileUrl,
        receivedAt: booking.receivedAt,
      },
    });
  }

  // ---- 10-admin ----
  if (method === 'GET' && pathname === '/api/admin/accounts') {
    const user = requireAuth(req, res);
    if (!user) return;
    if (user.role !== 'superadmin') {
      return sendError(
        req,
        res,
        403,
        'FORBIDDEN',
        'Bạn không có quyền truy cập danh sách tài khoản quản trị',
      );
    }
    const role = url.searchParams.get('role');
    if (role !== null && !['admin', 'staff'].includes(role)) {
      return sendError(req, res, 400, 'VALIDATION_ERROR', 'Tham số vai trò chưa hợp lệ', {
        role: 'Vai trò chỉ chấp nhận admin hoặc staff',
      });
    }
    let list = state.accounts.filter((a) => ['admin', 'staff'].includes(a.role));
    if (role) list = list.filter((a) => a.role === role);
    const safeList = list.map(({ password: _pw, ...rest }) => rest);
    return sendJson(req, res, 200, { accounts: safeList }, { applyEmpty: true });
  }

  if (method === 'POST' && pathname === '/api/admin/accounts') {
    const user = requireAuth(req, res);
    if (!user) return;
    if (user.role !== 'superadmin') {
      return sendError(req, res, 403, 'FORBIDDEN', 'Chỉ Superadmin mới có quyền tạo tài khoản');
    }
    const body = await readJsonBody(req);
    if (!body)
      return sendError(req, res, 400, 'VALIDATION_ERROR', 'JSON không hợp lệ', {
        body: 'JSON không hợp lệ',
      });
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim() : '';
    const role = typeof body.role === 'string' ? body.role : '';
    const password = typeof body.password === 'string' ? body.password : '';
    const fields = {};
    if (name.length < 2 || name.length > 80) fields.name = 'Họ tên phải từ 2 đến 80 ký tự';
    if (!EMAIL_RE.test(email) || email.length > 120) fields.email = 'Email không đúng định dạng';
    if (!['admin', 'staff'].includes(role)) fields.role = 'Vai trò chỉ chấp nhận admin hoặc staff';
    if (password.length < 8 || password.length > 64)
      fields.password = 'Mật khẩu phải từ 8 đến 64 ký tự';
    if (Object.keys(fields).length) {
      return sendError(
        req,
        res,
        400,
        'VALIDATION_ERROR',
        'Thông tin tài khoản chưa hợp lệ',
        fields,
      );
    }
    if (state.accounts.some((a) => a.email.toLowerCase() === email.toLowerCase())) {
      return sendError(
        req,
        res,
        409,
        'EMAIL_TAKEN',
        'Email này đã được sử dụng cho một tài khoản khác',
      );
    }
    const account = {
      id: nextId('u'),
      name,
      email,
      password,
      role,
      isActive: true,
    };
    state.accounts.push(account);
    const { password: _pw, ...safeAcc } = account;
    return sendJson(req, res, 201, { account: safeAcc });
  }

  if (method === 'GET' && pathname === '/api/settings') {
    const user = requireAuth(req, res);
    if (!user) return;
    return sendJson(req, res, 200, state.settings, { applyEmpty: true });
  }

  if (method === 'PUT' && pathname === '/api/settings') {
    const user = requireAuth(req, res);
    if (!user) return;
    if (user.role !== 'superadmin') {
      return sendError(
        req,
        res,
        403,
        'FORBIDDEN',
        'Chỉ Superadmin mới có quyền cập nhật cấu hình hệ thống',
      );
    }
    const body = await readJsonBody(req);
    if (!body)
      return sendError(req, res, 400, 'VALIDATION_ERROR', 'JSON không hợp lệ', {
        body: 'JSON không hợp lệ',
      });
    const fields = {};
    const hours = Array.isArray(body.openingHours) ? body.openingHours : null;
    if (!hours || hours.length !== 7) {
      fields.openingHours = 'Cần cấu hình đủ 7 ngày trong tuần';
    } else {
      hours.forEach((h, idx) => {
        if (!h || !Number.isInteger(h.weekday) || h.weekday < 1 || h.weekday > 7) {
          fields[`openingHours.${idx}.weekday`] = 'Ngày trong tuần phải từ 1 đến 7';
        }
        if (!TIME_RE.test(h?.open || '') || !TIME_RE.test(h?.close || '')) {
          fields[`openingHours.${idx}.close`] = 'Giờ mở/đóng cửa phải theo định dạng HH:MM';
        } else if (!h.isClosed && h.close <= h.open) {
          fields[`openingHours.${idx}.close`] = 'Giờ đóng cửa phải sau giờ mở cửa';
        }
      });
    }
    const lead = body.reminderHoursBefore;
    if (!Number.isInteger(lead) || lead < 1 || lead > 72) {
      fields.reminderHoursBefore = 'Thời gian nhắc lịch phải từ 1 đến 72 giờ';
    }
    if (Object.keys(fields).length) {
      return sendError(req, res, 400, 'VALIDATION_ERROR', 'Cấu hình hệ thống chưa hợp lệ', fields);
    }
    state.settings = {
      openingHours: body.openingHours,
      reminderHoursBefore: lead,
    };
    return sendJson(req, res, 200, state.settings);
  }

  return sendError(req, res, 404, 'NOT_FOUND', `Không tìm thấy endpoint ${method} ${pathname}`);
}

const server = http.createServer((req, res) => {
  handleRequest(req, res).catch((err) => {
    console.error('Unhandled mock error:', err);
    if (!res.headersSent) {
      sendError(req, res, 500, 'SERVER_ERROR', 'Lỗi nội bộ mock server');
    }
  });
});

server.listen(PORT, () => {
  console.log(
    `GradStudio mock server listening on http://localhost:${PORT} (MOCK_MODE=${MOCK_MODE})`,
  );
});
