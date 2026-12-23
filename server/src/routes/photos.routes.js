import crypto from 'node:crypto';
import express from 'express';
import multer from 'multer';
import {
  createPhoto,
  findBookingForPhotos,
  findPhotoFileRecord,
  findPhotoIdsForBooking,
  isStaffAssignedToBooking,
  listPhotosByBooking,
  markBookingReceived,
  savePhotoSelection,
} from '../data/photos.repo.js';
import { findUserById } from '../data/users.repo.js';
import { conflict, forbidden, notFound, validationError } from '../lib/http-error.js';
import {
  detectImageType,
  MAX_UPLOAD_BYTES,
  readPhotoBytes,
  removeUploadedImage,
  sanitizeDisplayFilename,
  writeUploadedImage,
} from '../lib/uploads.js';
import { requireAuth } from '../middleware/auth.js';

export const photosRouter = express.Router();

const uploadSingle = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_UPLOAD_BYTES,
    files: 1,
  },
}).single('file');

// Busboy reports malformed input as plain Errors without a Multer error code.
const MULTIPART_PARSE_ERRORS = new Set([
  'Malformed content type',
  'Multipart: Boundary not found',
  'Malformed part header',
  'Unexpected end of form',
  'Unexpected end of file',
]);

function runMulter(req, res) {
  return new Promise((resolve, reject) => {
    uploadSingle(req, res, (err) => {
      if (!err) return resolve();
      if (err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE') {
        return reject(
          validationError(
            { file: 'Dung lượng ảnh không được vượt quá 5 MB' },
            'Tệp ảnh preview vượt quá giới hạn dung lượng',
          ),
        );
      }
      if (err instanceof multer.MulterError || MULTIPART_PARSE_ERRORS.has(err.message)) {
        return reject(
          validationError({ file: 'Tệp ảnh tải lên chưa hợp lệ' }, 'Tệp ảnh preview chưa hợp lệ'),
        );
      }
      return reject(err);
    });
  });
}

async function assertCanReadBookingPhotos(user, booking) {
  if (user.role === 'admin') return;
  if (user.role === 'customer' && booking.customerId === user.id) return;
  if (user.role === 'staff' && (await isStaffAssignedToBooking(booking, user.id))) return;
  throw forbidden('Bạn không có quyền xem ảnh của booking này');
}

async function assertCanUploadBookingPhotos(user, booking) {
  if (user.role === 'admin') return;
  if (user.role === 'staff' && (await isStaffAssignedToBooking(booking, user.id))) return;
  throw forbidden('Chỉ nhân viên được phân công hoặc quản lý mới được tải ảnh preview');
}

// GET /api/bookings/:bookingId/photos
photosRouter.get('/:bookingId/photos', requireAuth, async (req, res, next) => {
  try {
    const booking = await findBookingForPhotos(req.params.bookingId);
    if (!booking) {
      throw notFound(`Không tìm thấy booking ${req.params.bookingId}`);
    }
    await assertCanReadBookingPhotos(req.user, booking);

    const photos = await listPhotosByBooking(booking.id);
    const selectedCount = photos.filter((p) => p.selected).length;

    return res.status(200).json({
      bookingId: booking.id,
      bookingStatus: booking.status,
      paymentStatus: booking.paymentStatus,
      packageName: booking.packageName,
      maxSelectable: booking.maxSelectable,
      selectedCount,
      selectionLocked: booking.status !== 'BOOKED',
      remainingAmount: booking.remainingAmount,
      finalFileUrl: booking.finalFileUrl,
      finalFileNote: booking.finalFileNote,
      photos,
    });
  } catch (err) {
    return next(err);
  }
});

// POST /api/bookings/:bookingId/photos
photosRouter.post('/:bookingId/photos', requireAuth, async (req, res, next) => {
  try {
    const booking = await findBookingForPhotos(req.params.bookingId);
    if (!booking) {
      throw notFound(`Không tìm thấy booking ${req.params.bookingId}`);
    }
    await assertCanUploadBookingPhotos(req.user, booking);

    if (booking.status !== 'BOOKED') {
      throw conflict(
        'Chỉ được tải ảnh preview khi booking đang ở trạng thái Đã đặt lịch',
        'INVALID_STATUS',
      );
    }

    await runMulter(req, res);

    const fields = {};
    const captionRaw = req.body?.caption;
    let caption = '';
    if (captionRaw !== undefined && captionRaw !== null) {
      if (typeof captionRaw !== 'string' || captionRaw.length > 120) {
        fields.caption = 'Chú thích ảnh tối đa 120 ký tự';
      } else {
        caption = captionRaw.trim();
      }
    }

    const file = req.file;
    let detected = null;
    if (!file || !Buffer.isBuffer(file.buffer) || file.buffer.length === 0) {
      fields.file = 'Vui lòng chọn tệp ảnh preview để tải lên';
    } else if (file.buffer.length > MAX_UPLOAD_BYTES) {
      fields.file = 'Dung lượng ảnh không được vượt quá 5 MB';
    } else {
      detected = detectImageType(file.buffer);
      if (!detected) {
        fields.file = 'Chỉ chấp nhận tệp ảnh JPEG, PNG hoặc WebP';
      }
    }

    if (Object.keys(fields).length > 0) {
      throw validationError(fields, 'Tệp ảnh preview chưa hợp lệ');
    }

    const uploader = await findUserById(req.user.id);
    const uploadedBy = uploader?.name || req.user.id;
    const photoId = `ph-${crypto.randomBytes(6).toString('hex')}`;
    const displayFilename = sanitizeDisplayFilename(file.originalname, detected.ext);
    const saved = await writeUploadedImage(file.buffer, detected.ext);

    try {
      const photo = await createPhoto({
        id: photoId,
        bookingId: booking.id,
        storedFilename: saved.storedFilename,
        mimeType: detected.mime,
        sizeBytes: saved.sizeBytes,
        filename: displayFilename,
        caption,
        uploadedBy,
      });
      return res.status(201).json({ photo });
    } catch (dbErr) {
      await removeUploadedImage(saved.storedFilename);
      throw dbErr;
    }
  } catch (err) {
    return next(err);
  }
});

// GET /api/bookings/:bookingId/photos/:photoId/file
photosRouter.get('/:bookingId/photos/:photoId/file', requireAuth, async (req, res, next) => {
  try {
    const booking = await findBookingForPhotos(req.params.bookingId);
    if (!booking) {
      throw notFound(`Không tìm thấy booking ${req.params.bookingId}`);
    }
    await assertCanReadBookingPhotos(req.user, booking);

    const photo = await findPhotoFileRecord(booking.id, req.params.photoId);
    if (!photo) {
      throw notFound(`Không tìm thấy ảnh ${req.params.photoId}`);
    }

    const { buffer, mimeType } = await readPhotoBytes(photo);
    res.setHeader('Content-Type', mimeType);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'private, no-store');
    return res.status(200).send(buffer);
  } catch (err) {
    return next(err);
  }
});

// PUT /api/bookings/:bookingId/photos/selection
photosRouter.put('/:bookingId/photos/selection', requireAuth, async (req, res, next) => {
  try {
    const booking = await findBookingForPhotos(req.params.bookingId);
    if (!booking) {
      throw notFound(`Không tìm thấy booking ${req.params.bookingId}`);
    }
    if (req.user.role !== 'customer' || booking.customerId !== req.user.id) {
      throw forbidden('Chỉ khách hàng chủ booking mới được chọn ảnh chỉnh sửa');
    }
    if (booking.status !== 'BOOKED') {
      throw conflict(
        'Danh sách ảnh chọn đã bị khóa vì booking không ở trạng thái Đã đặt lịch',
        'INVALID_STATUS',
      );
    }

    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const photoIds = body.photoIds;

    if (!Array.isArray(photoIds) || photoIds.length === 0) {
      throw validationError(
        { photoIds: 'Vui lòng chọn ít nhất 1 ảnh để chỉnh sửa' },
        'Danh sách ảnh chọn chưa hợp lệ',
      );
    }
    if (photoIds.some((id) => typeof id !== 'string' || id.trim().length === 0)) {
      throw validationError(
        { photoIds: 'Mã ảnh được chọn không hợp lệ' },
        'Danh sách ảnh chọn chưa hợp lệ',
      );
    }
    if (new Set(photoIds).size !== photoIds.length) {
      throw validationError(
        { photoIds: 'Danh sách ảnh chọn không được chứa mã ảnh trùng lặp' },
        'Danh sách ảnh chọn chưa hợp lệ',
      );
    }
    if (photoIds.length > booking.maxSelectable) {
      throw validationError(
        { photoIds: `Gói này chỉ cho phép chọn tối đa ${booking.maxSelectable} ảnh` },
        'Danh sách ảnh chọn chưa hợp lệ',
      );
    }

    const ownedPhotoIds = await findPhotoIdsForBooking(booking.id);
    if (photoIds.some((id) => !ownedPhotoIds.has(id))) {
      throw validationError(
        { photoIds: 'Danh sách chứa ảnh không thuộc booking này' },
        'Danh sách ảnh chọn chưa hợp lệ',
      );
    }

    await savePhotoSelection(booking.id, photoIds);
    return res.status(200).json({
      bookingId: booking.id,
      selectedCount: photoIds.length,
      maxSelectable: booking.maxSelectable,
      selectedPhotoIds: photoIds,
    });
  } catch (err) {
    return next(err);
  }
});

// POST /api/bookings/:bookingId/receive
photosRouter.post('/:bookingId/receive', requireAuth, async (req, res, next) => {
  try {
    const booking = await findBookingForPhotos(req.params.bookingId);
    if (!booking) {
      throw notFound(`Không tìm thấy booking ${req.params.bookingId}`);
    }
    if (req.user.role !== 'customer' || booking.customerId !== req.user.id) {
      throw forbidden('Chỉ khách hàng chủ booking mới được xác nhận nhận ảnh');
    }

    if (booking.status === 'COMPLETED') {
      throw conflict('Booking này đã hoàn thành trước đó', 'INVALID_STATUS');
    }
    if (booking.status !== 'BOOKED') {
      throw conflict(
        'Chỉ có thể xác nhận nhận ảnh khi booking đang ở trạng thái Đã đặt lịch',
        'INVALID_STATUS',
      );
    }
    if (booking.paymentStatus !== 'FULLY_PAID') {
      throw conflict(
        'Vui lòng thanh toán đủ 70% còn lại trước khi nhận ảnh hoàn chỉnh',
        'REMAINDER_UNPAID',
      );
    }
    if (!booking.finalFileUrl || !String(booking.finalFileUrl).trim()) {
      throw conflict(
        'Studio chưa cập nhật link file ảnh hoàn chỉnh cho booking này',
        'FINAL_FILE_NOT_READY',
      );
    }

    const updated = await markBookingReceived(booking.id);
    return res.status(200).json({ booking: updated });
  } catch (err) {
    return next(err);
  }
});
