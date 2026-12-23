// The brief's example story as `npm run seed` leaves it (PA#4): the records that the examples
// in docs/api/ start from. GS-1024 is NOT here: the G1–G11 walk creates it through the API.
// Every time stamp is fixed, so each seed gives exactly the same rows. Keys are column names.
import { PACKAGES } from './seed-data.js';

const NGOC_NAME = 'Tôn Nữ Hoàng Bảo Ngọc · Đại diện lớp 12A3 (kỷ yếu cả lớp)';

// The customer behind the class booking. The 7 demo accounts of the rubric are in seed-data.js.
export const STORY_USER = {
  id: 'u-ngoc',
  name: NGOC_NAME,
  email: 'ngoc@gradstudio.test',
  password: 'ngoc-demo',
};

const shoot = (startTime, endTime, [staffId, staffName], [roomId, roomName]) => ({
  type: 'SHOOT',
  startTime,
  endTime,
  staffId,
  staffName,
  roomId,
  roomName,
});
const TUAN = ['u-tuan', 'Tuấn'];
const HUNG = ['u-staff3', 'Hùng'];
const ROOM_A = ['room-a', 'Phòng A'];
const ROOM_B = ['room-b', 'Phòng B'];

// Same arithmetic as the server (R3): the price is the package's, 30% now, the rest later.
function money(packageId) {
  const total = PACKAGES.find((p) => p.id === packageId).price;
  const deposit = Math.round(total * 0.3);
  return { total_price: total, deposit_amount: deposit, remaining_amount: total - deposit };
}

const LINH_PREV = {
  package_id: 'pkg-chan-dung-cv',
  shoot_type: 'Chân dung/CV',
  extra_ids: [],
  date: '2026-10-25',
  segments: [shoot('09:00', '10:00', TUAN, ROOM_B)],
  ...money('pkg-chan-dung-cv'),
};
const NGOC_PREV = {
  package_id: 'pkg-ky-yeu-lop-tron-goi',
  shoot_type: 'Kỷ yếu lớp',
  extra_ids: ['ext-costume'],
  date: '2026-10-27',
  segments: [shoot('08:00', '11:00', TUAN, ROOM_A)],
  ...money('pkg-ky-yeu-lop-tron-goi'),
};
const MINH = {
  package_id: 'pkg-chan-dung-cv',
  shoot_type: 'Chân dung/CV',
  extra_ids: [],
  date: '2026-10-28',
  segments: [shoot('09:00', '10:00', HUNG, ROOM_A)],
  ...money('pkg-chan-dung-cv'),
};

export const CONVERSATIONS = [
  {
    id: 'conv-linh-01',
    customer_id: 'u-linh',
    service_id: 'srv-tot-nghiep',
    shoot_type: 'Tốt nghiệp cá nhân',
    preferred_date: '2026-10-24',
    preferred_time: '09:00',
    extra_ids: ['ext-makeup'],
    status: 'UNANSWERED',
    booking_id: null,
    created_at: '2026-10-20T02:15:00Z',
    updated_at: '2026-10-20T02:15:00Z',
  },
  {
    id: 'conv-ngoc-01',
    customer_id: 'u-ngoc',
    service_id: 'srv-ky-yeu',
    shoot_type: 'Kỷ yếu lớp',
    preferred_date: '2026-10-26',
    preferred_time: '08:00',
    extra_ids: ['ext-costume'],
    status: 'CONSULTING',
    booking_id: null,
    created_at: '2026-10-19T03:00:00Z',
    updated_at: '2026-10-19T03:20:00Z',
  },
  {
    id: 'conv-linh-prev',
    customer_id: 'u-linh',
    service_id: 'srv-chan-dung',
    shoot_type: 'Chân dung/CV',
    preferred_date: '2026-10-25',
    preferred_time: '09:00',
    extra_ids: [],
    status: 'AGREED',
    booking_id: 'GS-1023',
    created_at: '2026-10-15T02:10:00Z',
    updated_at: '2026-10-15T03:00:00Z',
  },
  {
    id: 'conv-ngoc-prev',
    customer_id: 'u-ngoc',
    service_id: 'srv-ky-yeu',
    shoot_type: 'Kỷ yếu lớp',
    preferred_date: '2026-10-27',
    preferred_time: '08:00',
    extra_ids: ['ext-costume'],
    status: 'AGREED',
    booking_id: 'GS-1022',
    created_at: '2026-10-14T03:00:00Z',
    updated_at: '2026-10-14T04:00:00Z',
  },
  {
    id: 'conv-minh-01',
    customer_id: 'u-customer2',
    service_id: 'srv-chan-dung',
    shoot_type: 'Chân dung/CV',
    preferred_date: '2026-10-28',
    preferred_time: '09:00',
    extra_ids: [],
    status: 'AGREED',
    booking_id: 'GS-1021',
    created_at: '2026-10-13T02:00:00Z',
    updated_at: '2026-10-13T03:00:00Z',
  },
];

const accepted = (id, conversationId, offer, note, createdAt, respondedAt) => ({
  id,
  conversation_id: conversationId,
  ...offer,
  note,
  status: 'ACCEPTED',
  responded_at: respondedAt,
  created_at: createdAt,
});

export const PROPOSALS = [
  accepted(
    'prop-linh-prev',
    'conv-linh-prev',
    LINH_PREV,
    'Studio đề xuất chụp Chân dung/CV 09:00–10:00 ngày 25/10 với Tuấn tại Phòng B.',
    '2026-10-15T02:30:00Z',
    '2026-10-15T02:45:00Z',
  ),
  accepted(
    'prop-ngoc-prev',
    'conv-ngoc-prev',
    NGOC_PREV,
    'Studio đề xuất chụp kỷ yếu lớp 12A3 từ 08:00–11:00 ngày 27/10 với Tuấn tại Phòng A.',
    '2026-10-14T03:20:00Z',
    '2026-10-14T03:45:00Z',
  ),
  accepted(
    'prop-minh-01',
    'conv-minh-01',
    MINH,
    'Studio đề xuất chụp Chân dung/CV 09:00–10:00 ngày 28/10 với Hùng tại Phòng A.',
    '2026-10-13T02:20:00Z',
    '2026-10-13T02:40:00Z',
  ),
];

const message = (id, conversationId, senderId, type, content, createdAt, proposalId = null) => ({
  id,
  conversation_id: conversationId,
  sender_id: senderId,
  sender_role: senderId === 'u-thao' ? 'admin' : 'customer',
  type,
  content,
  proposal_id: proposalId,
  created_at: createdAt,
});

export const MESSAGES = [
  message(
    'msg-linh-01',
    'conv-linh-01',
    'u-linh',
    'TEXT',
    'Gói tốt nghiệp có makeup còn lịch 24/10 lúc 09:00 không?',
    '2026-10-20T02:15:00Z',
  ),
  message(
    'msg-ngoc-01',
    'conv-ngoc-01',
    'u-ngoc',
    'TEXT',
    'Chào studio, lớp 12A3 tụi mình 38 bạn muốn hỏi lịch chụp kỷ yếu sáng 26/10 lúc 08:00 có thuê thêm áo cử nhân không ạ?',
    '2026-10-19T03:00:00Z',
  ),
  message(
    'msg-ngoc-02',
    'conv-ngoc-01',
    'u-thao',
    'TEXT',
    'Studio đã ghi nhận số lượng 38 bạn lớp 12A3, để Thảo kiểm tra lịch sáng 26/10 rồi đề xuất khung giờ nhé.',
    '2026-10-19T03:20:00Z',
  ),
  message(
    'msg-linh-prev-01',
    'conv-linh-prev',
    'u-linh',
    'TEXT',
    'Mình muốn đặt lịch chụp ảnh CV sáng 25/10 lúc 09:00.',
    '2026-10-15T02:10:00Z',
  ),
  message(
    'msg-linh-prev-02',
    'conv-linh-prev',
    'u-thao',
    'PROPOSAL',
    PROPOSALS[0].note,
    '2026-10-15T02:30:00Z',
    'prop-linh-prev',
  ),
  message(
    'msg-linh-prev-03',
    'conv-linh-prev',
    'u-linh',
    'PROPOSAL_RESPONSE',
    'Mình đồng ý khung giờ 09:00–10:00 ngày 25/10 với Tuấn tại Phòng B.',
    '2026-10-15T02:45:00Z',
    'prop-linh-prev',
  ),
  message(
    'msg-ngoc-prev-01',
    'conv-ngoc-prev',
    'u-ngoc',
    'TEXT',
    'Chào studio, lớp mình muốn đặt lịch chụp kỷ yếu sáng 27/10.',
    '2026-10-14T03:00:00Z',
  ),
  message(
    'msg-ngoc-prev-02',
    'conv-ngoc-prev',
    'u-thao',
    'PROPOSAL',
    PROPOSALS[1].note,
    '2026-10-14T03:20:00Z',
    'prop-ngoc-prev',
  ),
  message(
    'msg-ngoc-prev-03',
    'conv-ngoc-prev',
    'u-ngoc',
    'PROPOSAL_RESPONSE',
    'Lớp mình chốt sáng 27/10 lúc 08:00–11:00 ở Phòng A nhé.',
    '2026-10-14T03:45:00Z',
    'prop-ngoc-prev',
  ),
  message(
    'msg-minh-01',
    'conv-minh-01',
    'u-customer2',
    'TEXT',
    'Chào studio, mình cần chụp ảnh CV sáng 28/10, còn lịch không ạ?',
    '2026-10-13T02:00:00Z',
  ),
  message(
    'msg-minh-02',
    'conv-minh-01',
    'u-thao',
    'PROPOSAL',
    PROPOSALS[2].note,
    '2026-10-13T02:20:00Z',
    'prop-minh-01',
  ),
  message(
    'msg-minh-03',
    'conv-minh-01',
    'u-customer2',
    'PROPOSAL_RESPONSE',
    'Mình đồng ý khung giờ 09:00–10:00 ngày 28/10 nhé.',
    '2026-10-13T02:40:00Z',
    'prop-minh-01',
  ),
];

const NO_DELIVERY = { final_file_url: null, final_file_note: null, cancel_reason: null };

export const BOOKINGS = [
  // Linh's earlier booking: shot, photos chosen, paid in full, waiting for the file link.
  {
    id: 'GS-1023',
    conversation_id: 'conv-linh-prev',
    proposal_id: 'prop-linh-prev',
    customer_id: 'u-linh',
    service_id: 'srv-chan-dung',
    ...LINH_PREV,
    status: 'BOOKED',
    payment_status: 'FULLY_PAID',
    ...NO_DELIVERY,
    created_at: '2026-10-15T03:00:00Z',
    updated_at: '2026-10-18T08:30:00Z',
  },
  {
    id: 'GS-1022',
    conversation_id: 'conv-ngoc-prev',
    proposal_id: 'prop-ngoc-prev',
    customer_id: 'u-ngoc',
    service_id: 'srv-ky-yeu',
    ...NGOC_PREV,
    status: 'BOOKED',
    payment_status: 'DEPOSIT_PAID',
    ...NO_DELIVERY,
    created_at: '2026-10-14T04:00:00Z',
    updated_at: '2026-10-16T06:00:00Z',
  },
  // customer2's own booking, deposit not paid yet: it holds no slot (R1).
  {
    id: 'GS-1021',
    conversation_id: 'conv-minh-01',
    proposal_id: 'prop-minh-01',
    customer_id: 'u-customer2',
    service_id: 'srv-chan-dung',
    ...MINH,
    status: 'PENDING_DEPOSIT',
    payment_status: 'UNPAID',
    ...NO_DELIVERY,
    created_at: '2026-10-13T03:00:00Z',
    updated_at: '2026-10-13T03:00:00Z',
  },
];

// Mai's own appointment, the reason why 09:00 clashes. Slots of booked bookings are added by
// the same helper the deposit uses (lib/schedule.js).
export const BUSY_BLOCK = {
  id: 'blk-mai-morning',
  resource_type: 'staff',
  resource_id: 'u-mai',
  date: '2026-10-24',
  start_time: '08:00',
  end_time: '12:00',
  kind: 'BUSY',
  booking_id: null,
  label: 'Mai bận lịch trang điểm ngoại cảnh (08:00–12:00)',
};

const payment = (id, bookingId, phase, amount, returnPath, createdAt, completedAt) => ({
  id,
  booking_id: bookingId,
  phase,
  amount,
  status: 'succeeded',
  gateway_ref: null,
  gateway_url: null,
  return_path: returnPath,
  failure_reason: null,
  created_at: createdAt,
  completed_at: completedAt,
});

export const PAYMENTS = [
  payment(
    'pay-1023-deposit-1',
    'GS-1023',
    'deposit',
    LINH_PREV.deposit_amount,
    '/lich-chup-cua-toi',
    '2026-10-15T03:05:00Z',
    '2026-10-15T03:07:00Z',
  ),
  payment(
    'pay-1023-remainder-1',
    'GS-1023',
    'remainder',
    LINH_PREV.remaining_amount,
    '/bookings/GS-1023/gallery',
    '2026-10-18T08:20:00Z',
    '2026-10-18T08:30:00Z',
  ),
  payment(
    'pay-1022-deposit-1',
    'GS-1022',
    'deposit',
    NGOC_PREV.deposit_amount,
    '/lich-chup-cua-toi',
    '2026-10-14T04:10:00Z',
    '2026-10-14T04:12:00Z',
  ),
];

export const REMINDERS = [
  {
    id: 'rem-1023-1',
    booking_id: 'GS-1023',
    customer_id: 'u-linh',
    booking_title: 'Gói Chân dung / CV',
    title: 'Nhắc lịch chụp ngày 25/10/2026',
    message: 'Lịch chụp Chân dung/CV với Tuấn tại Phòng B bắt đầu lúc 09:00.',
    scheduled_at: '2026-10-24T09:00:00Z',
    channels: ['in_app', 'email'],
    email_status: 'Đã gửi',
    sent_at: '2026-10-24T09:00:04Z',
    read: false,
    created_at: '2026-10-15T03:07:00Z',
  },
  // Not due yet at APP_NOW (23/10/2026): 24 hours before 08:00 on 27/10, studio time.
  {
    id: 'rem-1022-1',
    booking_id: 'GS-1022',
    customer_id: 'u-ngoc',
    booking_title: 'Gói Kỷ yếu lớp trọn gói',
    title: 'Nhắc lịch chụp ngày 27/10/2026',
    message: 'Lịch chụp Kỷ yếu lớp (GS-1022) với Tuấn tại Phòng A bắt đầu lúc 08:00.',
    scheduled_at: '2026-10-26T01:00:00Z',
    channels: ['in_app', 'email'],
    email_status: 'Chờ gửi',
    sent_at: null,
    read: false,
    created_at: '2026-10-14T04:12:00Z',
  },
];

export const JOBS = [
  {
    id: 'job-1023-shoot',
    booking_id: 'GS-1023',
    task_type: 'SHOOT',
    title: 'Chụp Chân dung/CV — Nguyễn Thùy Linh',
    staff_id: 'u-tuan',
    date: '2026-10-25',
    start_time: '09:00',
    end_time: '10:00',
    location: 'Phòng B',
    notes: 'Đã chụp xong và tải ảnh preview lên gallery.',
    status: 'DONE',
    updated_at: '2026-10-25T11:00:00Z',
  },
  {
    id: 'job-1022-shoot',
    booking_id: 'GS-1022',
    task_type: 'SHOOT',
    title: `Chụp Kỷ yếu lớp — ${NGOC_NAME}`,
    staff_id: 'u-tuan',
    date: '2026-10-27',
    start_time: '08:00',
    end_time: '11:00',
    location: 'Phòng A',
    notes: 'Chuẩn bị thêm áo cử nhân / lễ phục cho lớp 12A3.',
    status: 'PENDING',
    updated_at: '2026-10-16T06:00:00Z',
  },
];

const photo = (n, filename, caption, selected, createdAt) => ({
  id: `ph-1023-${n}`,
  booking_id: 'GS-1023',
  url: `/api/bookings/GS-1023/photos/ph-1023-${n}/file`,
  stored_filename: `seed-1023-${n}.webp`,
  mime_type: 'image/webp',
  filename,
  caption,
  selected,
  uploaded_by: 'Tuấn',
  created_at: createdAt,
});

// The files are in seed-photos/ (objects only, no people); credits in docs/pa3/FRONTEND.md.
export const PHOTOS = [
  photo(1, 'preview-01.webp', 'Chân dung ánh sáng tự nhiên', true, '2026-10-25T10:30:00Z'),
  photo(2, 'preview-02.webp', 'Góc nghiêng studio', true, '2026-10-25T10:32:00Z'),
  photo(3, 'preview-03.webp', 'Cận cảnh hồ sơ CV', false, '2026-10-25T10:35:00Z'),
];
