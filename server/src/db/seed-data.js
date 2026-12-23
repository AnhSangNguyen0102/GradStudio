// Deterministic starting data for npm run seed (PA#4).
// Plaintext demo passwords are ONLY used here to compute bcryptjs hashes during seeding;
// the database stores only password_hash.

// Listed in this order on screen.
export const DEMO_USERS = [
  {
    id: 'u-linh',
    name: 'Nguyễn Thùy Linh',
    email: 'linh@gradstudio.test',
    password: 'linh-demo',
    role: 'customer',
    specialty: null,
    specialtyLabel: null,
    isActive: true,
  },
  {
    id: 'u-customer2',
    name: 'Trần Bảo Minh',
    email: 'customer2@gradstudio.test',
    password: 'customer2-demo',
    role: 'customer',
    specialty: null,
    specialtyLabel: null,
    isActive: true,
  },
  {
    id: 'u-thao',
    name: 'Thảo',
    email: 'thao@gradstudio.test',
    password: 'thao-demo',
    role: 'admin',
    specialty: null,
    specialtyLabel: null,
    isActive: true,
  },
  {
    id: 'u-mai',
    name: 'Mai',
    email: 'mai@gradstudio.test',
    password: 'mai-demo',
    role: 'staff',
    specialty: 'MAKEUP',
    specialtyLabel: 'Trang điểm',
    isActive: true,
  },
  {
    id: 'u-tuan',
    name: 'Tuấn',
    email: 'tuan@gradstudio.test',
    password: 'tuan-demo',
    role: 'staff',
    specialty: 'PHOTOGRAPHER',
    specialtyLabel: 'Nhiếp ảnh',
    isActive: true,
  },
  {
    id: 'u-staff3',
    name: 'Hùng',
    email: 'staff3@gradstudio.test',
    password: 'staff3-demo',
    role: 'staff',
    specialty: 'PHOTOGRAPHER',
    specialtyLabel: 'Nhiếp ảnh',
    isActive: true,
  },
  {
    id: 'u-superadmin',
    name: 'Superadmin',
    email: 'superadmin@gradstudio.test',
    password: 'superadmin-demo',
    role: 'superadmin',
    specialty: null,
    specialtyLabel: null,
    isActive: true,
  },
];

// Listed in this order on screen.
export const ROOMS = [
  { id: 'room-b', name: 'Phòng B' },
  { id: 'room-a', name: 'Phòng A' },
];

export const SERVICES = [
  {
    id: 'srv-ky-yeu',
    name: 'Kỷ yếu lớp',
    shortDescription:
      'Chụp tập thể lớp và nhóm nhỏ tại trường hoặc studio, đầy đủ áo cử nhân và phụ kiện.',
    fromPrice: 350000,
    priceUnit: 'per_person',
    sortOrder: 1,
  },
  {
    id: 'srv-tot-nghiep',
    name: 'Tốt nghiệp',
    shortDescription:
      'Chụp studio cá nhân hoặc cùng người thân, kiểm tra khung giờ trống và chọn ảnh trực tiếp.',
    fromPrice: 1800000,
    priceUnit: 'per_booking',
    sortOrder: 2,
  },
  {
    id: 'srv-chan-dung',
    name: 'Chân dung/CV',
    shortDescription:
      'Ảnh chân dung chuyên nghiệp cho hồ sơ xin việc, học bổng và portfolio cá nhân.',
    fromPrice: 690000,
    priceUnit: 'per_booking',
    sortOrder: 3,
  },
];

export const PACKAGES = [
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
    sortOrder: 1,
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
    sortOrder: 2,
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
    sortOrder: 3,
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
    sortOrder: 4,
  },
];

export const EXTRAS = [
  { id: 'ext-makeup', name: 'Makeup & làm tóc', price: 350000, sortOrder: 1 },
  { id: 'ext-costume', name: 'Thuê áo cử nhân / lễ phục thêm', price: 150000, sortOrder: 2 },
  { id: 'ext-print', name: 'In ảnh ép gỗ 20×30 cm', price: 200000, sortOrder: 3 },
];

export const SAMPLES = [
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
    sortOrder: 1,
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
    sortOrder: 2,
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
    sortOrder: 3,
  },
];

export const REVIEWS = [
  {
    id: 'rev-01',
    authorInitials: 'BN',
    authorName: 'Tôn Nữ Hoàng Bảo Ngọc · Đại diện lớp 12A3 (kỷ yếu cả lớp)',
    rating: 5,
    text: 'Studio sắp lịch rõ ràng cho cả lớp, kiểm tra trùng giờ rất kỹ và giao ảnh đúng hẹn.',
    serviceId: 'srv-ky-yeu',
    date: '2026-10-12',
    sortOrder: 1,
  },
  {
    id: 'rev-02',
    authorInitials: 'TL',
    authorName: 'Nguyễn Thùy Linh',
    rating: 5,
    text: 'Gói Tốt nghiệp Premium rất vừa ý, chị Mai makeup nhẹ nhàng và anh Tuấn hướng dẫn tạo dáng nhiệt tình.',
    serviceId: 'srv-tot-nghiep',
    date: '2026-10-18',
    sortOrder: 2,
  },
  {
    id: 'rev-03',
    authorInitials: 'MK',
    authorName: 'Trần Minh Khoa',
    rating: 5,
    text: 'Chụp ảnh CV nhanh gọn, được hướng dẫn tư thế và nhận ảnh chỉnh ngay trong ngày.',
    serviceId: 'srv-chan-dung',
    date: '2026-10-20',
    sortOrder: 3,
  },
  {
    id: 'rev-04',
    authorInitials: 'NH',
    authorName: 'Lê Ngọc Hân',
    rating: 5,
    text: 'Studio tư vấn qua chat rất rõ, đề xuất giờ trống phù hợp với lịch thi của mình.',
    serviceId: 'srv-tot-nghiep',
    date: '2026-10-22',
    sortOrder: 4,
  },
  {
    id: 'rev-05',
    authorInitials: 'HA',
    authorName: 'Phạm Hoàng Anh · Lớp 12A1',
    rating: 4,
    text: 'Cả lớp được chia nhóm chụp hợp lý, không ai phải chờ lâu. Ảnh tập thể lên màu đẹp.',
    serviceId: 'srv-ky-yeu',
    date: '2026-10-25',
    sortOrder: 5,
  },
  {
    id: 'rev-06',
    authorInitials: 'QT',
    authorName: 'Đỗ Quốc Trung',
    rating: 5,
    text: 'Đặt cọc online tiện, có nhắc lịch qua email trước buổi chụp nên không bị quên.',
    serviceId: 'srv-tot-nghiep',
    date: '2026-10-28',
    sortOrder: 6,
  },
  {
    id: 'rev-07',
    authorInitials: 'TV',
    authorName: 'Võ Thanh Vy',
    rating: 5,
    text: 'Chọn ảnh trong tài khoản rất dễ, đủ 30 ảnh chỉnh như gói và nhận link file đúng hẹn.',
    serviceId: 'srv-tot-nghiep',
    date: '2026-11-02',
    sortOrder: 7,
  },
  {
    id: 'rev-08',
    authorInitials: 'GB',
    authorName: 'Ngô Gia Bảo',
    rating: 4,
    text: 'Phông nền chân dung đơn giản mà sang, thợ chụp kiên nhẫn chỉnh từng chi tiết nhỏ.',
    serviceId: 'srv-chan-dung',
    date: '2026-11-05',
    sortOrder: 8,
  },
];

export const DEFAULT_SETTINGS = {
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
