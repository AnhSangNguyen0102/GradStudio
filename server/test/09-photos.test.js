import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { closePool, query } from '../src/db/pool.js';
import { seedDatabase } from '../src/db/seed.js';
import { loginAs, upsertBookingFixture, upsertPhotoFixture } from './helpers/fixtures.js';

const app = createApp();

// Minimal buffers with valid magic bytes for JPEG, PNG, and WebP.
const VALID_JPEG = Buffer.from([
  0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01, 0x01, 0x00, 0x00, 0x01,
  0x00, 0x01, 0x00, 0x00, 0xff, 0xd9,
]);

const VALID_PNG = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
  0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01, 0x08, 0x02, 0x00, 0x00, 0x00, 0x90, 0x77, 0x53,
  0xde, 0x00, 0x00, 0x00, 0x0c, 0x49, 0x44, 0x41, 0x54, 0x08, 0xd7, 0x63, 0xf8, 0xcf, 0xc0, 0x00,
  0x00, 0x03, 0x01, 0x01, 0x00, 0x18, 0xdd, 0x8d, 0xb0, 0x00, 0x00, 0x00, 0x00, 0x49, 0x45, 0x4e,
  0x44, 0xae, 0x42, 0x60, 0x82,
]);

const VALID_WEBP = Buffer.from([
  0x52, 0x49, 0x46, 0x46, 0x14, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50, 0x56, 0x50, 0x38, 0x4c,
  0x08, 0x00, 0x00, 0x00, 0x2f, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
]);

const HTML_SPOOF = Buffer.from(
  '<!doctype html><html><body><script>alert("xss")</script></body></html>',
  'utf8',
);

const PDF_BYTES = Buffer.from('%PDF-1.4\n1 0 obj\n<<>>\nendobj\n%%EOF\n', 'utf8');

let testUploadDir;
let previousUploadDir;

function listUploadFiles() {
  if (!fs.existsSync(testUploadDir)) return [];
  return fs.readdirSync(testUploadDir);
}

beforeAll(() => {
  previousUploadDir = process.env.UPLOAD_DIR;
  testUploadDir = fs.mkdtempSync(path.join(os.tmpdir(), 'gradstudio-photos-test-'));
  process.env.UPLOAD_DIR = testUploadDir;
});

beforeEach(async () => {
  if (!process.env.JWT_SECRET) {
    process.env.JWT_SECRET = 'test-only-jwt-secret-for-photos-suite';
  }
  fs.rmSync(testUploadDir, { recursive: true, force: true });
  fs.mkdirSync(testUploadDir, { recursive: true });

  await seedDatabase();
  await upsertBookingFixture({
    id: 'GS-1024',
    customerId: 'u-linh',
    packageId: 'pkg-tot-nghiep-premium',
    status: 'BOOKED',
    paymentStatus: 'DEPOSIT_PAID',
    finalFileUrl: null,
    finalFileNote: null,
  });
});

afterAll(async () => {
  if (previousUploadDir === undefined) {
    delete process.env.UPLOAD_DIR;
  } else {
    process.env.UPLOAD_DIR = previousUploadDir;
  }
  fs.rmSync(testUploadDir, { recursive: true, force: true });
  await closePool();
});

describe('09-photos — Preview uploads (S5), gallery ownership (S4), selection (R5), receive (R6)', () => {
  it.each([
    ['missing boundary', 'multipart/form-data', 'incomplete'],
    [
      'invalid header',
      'multipart/form-data; boundary=gs',
      '--gs\r\nbroken\r\n\r\nabc\r\n--gs--\r\n',
    ],
    [
      'truncated file',
      'multipart/form-data; boundary=gs',
      '--gs\r\nContent-Disposition: form-data; name="file"; filename="photo.jpg"\r\n\r\nabc',
    ],
  ])('S5 rejects malformed multipart (%s) without saving a photo', async (_, contentType, body) => {
    const token = await loginAs(app, 'tuan@gradstudio.test', 'tuan-demo');
    const res = await request(app)
      .post('/api/bookings/GS-1024/photos')
      .set('Authorization', `Bearer ${token}`)
      .set('Content-Type', contentType)
      .send(Buffer.from(body));

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(res.body.error.fields.file).toBeTruthy();
    expect(listUploadFiles()).toEqual([]);
    const gallery = await request(app)
      .get('/api/bookings/GS-1024/photos')
      .set('Authorization', `Bearer ${token}`);
    expect(gallery.status).toBe(200);
    expect(gallery.body.photos).toEqual([]);
  });

  it('S5 rejects >5 MB and spoofed HTML/PDF without storing, accepts JPEG/PNG/WebP and sanitizes ../../index.js', async () => {
    const tuanToken = await loginAs(app, 'tuan@gradstudio.test', 'tuan-demo');
    const linhToken = await loginAs(app, 'linh@gradstudio.test', 'linh-demo');

    // 1. HTML renamed photo.jpg with Content-Type image/jpeg -> 400 and never stored
    const spoofRes = await request(app)
      .post('/api/bookings/GS-1024/photos')
      .set('Authorization', `Bearer ${tuanToken}`)
      .attach('file', HTML_SPOOF, { filename: 'photo.jpg', contentType: 'image/jpeg' });
    expect(spoofRes.status).toBe(400);
    expect(spoofRes.body.error.code).toBe('VALIDATION_ERROR');
    expect(spoofRes.body.error.fields).toHaveProperty('file');
    expect(listUploadFiles()).toEqual([]);

    // 2. PDF file -> 400 and never stored
    const pdfRes = await request(app)
      .post('/api/bookings/GS-1024/photos')
      .set('Authorization', `Bearer ${tuanToken}`)
      .attach('file', PDF_BYTES, { filename: 'not-an-image.pdf', contentType: 'application/pdf' });
    expect(pdfRes.status).toBe(400);
    expect(pdfRes.body.error.code).toBe('VALIDATION_ERROR');
    expect(listUploadFiles()).toEqual([]);

    // 3. File 1 byte over 5 MB (5242881 bytes, valid PNG header) -> 400 and never stored
    const oversized = Buffer.alloc(5 * 1024 * 1024 + 1, 0);
    VALID_PNG.copy(oversized, 0, 0, 8);

    const overRes = await request(app)
      .post('/api/bookings/GS-1024/photos')
      .set('Authorization', `Bearer ${tuanToken}`)
      .attach('file', oversized, { filename: 'too-big.png', contentType: 'image/png' });
    expect(overRes.status).toBe(400);
    expect(overRes.body.error.code).toBe('VALIDATION_ERROR');
    expect(overRes.body.error.fields).toHaveProperty('file');
    expect(listUploadFiles()).toEqual([]);

    // 4. Real JPEG named "../../index.js" -> 201, stored under random server filename inside UPLOAD_DIR
    const jpegRes = await request(app)
      .post('/api/bookings/GS-1024/photos')
      .set('Authorization', `Bearer ${tuanToken}`)
      .field('caption', 'Chụp ngoại cảnh sân trường')
      .attach('file', VALID_JPEG, { filename: '../../index.js', contentType: 'image/jpeg' });
    expect(jpegRes.status).toBe(201);
    const jpegPhoto = jpegRes.body.photo;
    expect(jpegPhoto).toMatchObject({
      bookingId: 'GS-1024',
      caption: 'Chụp ngoại cảnh sân trường',
      selected: false,
      uploadedBy: 'Tuấn',
    });
    expect(jpegPhoto.url).toBe(`/api/bookings/GS-1024/photos/${jpegPhoto.id}/file`);

    const dbRow = await query(
      'SELECT stored_filename, mime_type, size_bytes FROM photos WHERE id = $1',
      [jpegPhoto.id],
    );
    expect(dbRow.rows).toHaveLength(1);
    const storedName = dbRow.rows[0].stored_filename;
    expect(storedName).toMatch(/^[a-f0-9-]+\.jpg$/i);
    expect(storedName).not.toContain('..');
    expect(storedName).not.toContain('/');
    expect(storedName).not.toContain('\\');
    expect(storedName).not.toContain('index.js');
    expect(dbRow.rows[0].mime_type).toBe('image/jpeg');
    expect(dbRow.rows[0].size_bytes).toBe(VALID_JPEG.length);
    expect(listUploadFiles()).toEqual([storedName]);

    // Stream back JPEG with Content-Type: image/jpeg and X-Content-Type-Options: nosniff
    const jpegFileRes = await request(app)
      .get(jpegPhoto.url)
      .set('Authorization', `Bearer ${linhToken}`)
      .buffer(true);
    expect(jpegFileRes.status).toBe(200);
    expect(jpegFileRes.headers['content-type']).toMatch(/^image\/jpeg\b/);
    expect(jpegFileRes.headers['x-content-type-options']).toBe('nosniff');
    expect(Buffer.compare(jpegFileRes.body, VALID_JPEG)).toBe(0);

    // 5. Real PNG and real WebP also succeed and serve with their detected MIME types
    const pngRes = await request(app)
      .post('/api/bookings/GS-1024/photos')
      .set('Authorization', `Bearer ${tuanToken}`)
      .attach('file', VALID_PNG, { filename: 'preview.png', contentType: 'image/png' });
    expect(pngRes.status).toBe(201);

    const pngFileRes = await request(app)
      .get(pngRes.body.photo.url)
      .set('Authorization', `Bearer ${linhToken}`)
      .buffer(true);
    expect(pngFileRes.status).toBe(200);
    expect(pngFileRes.headers['content-type']).toMatch(/^image\/png\b/);
    expect(pngFileRes.headers['x-content-type-options']).toBe('nosniff');
    expect(Buffer.compare(pngFileRes.body, VALID_PNG)).toBe(0);

    const webpRes = await request(app)
      .post('/api/bookings/GS-1024/photos')
      .set('Authorization', `Bearer ${tuanToken}`)
      .attach('file', VALID_WEBP, { filename: 'preview.webp', contentType: 'image/webp' });
    expect(webpRes.status).toBe(201);

    const webpFileRes = await request(app)
      .get(webpRes.body.photo.url)
      .set('Authorization', `Bearer ${linhToken}`)
      .buffer(true);
    expect(webpFileRes.status).toBe(200);
    expect(webpFileRes.headers['content-type']).toMatch(/^image\/webp\b/);
    expect(webpFileRes.headers['x-content-type-options']).toBe('nosniff');
    expect(Buffer.compare(webpFileRes.body, VALID_WEBP)).toBe(0);

    // 6. Missing file and >120 char caption -> 400
    const noFileRes = await request(app)
      .post('/api/bookings/GS-1024/photos')
      .set('Authorization', `Bearer ${tuanToken}`)
      .field('caption', 'Thiếu file');
    expect(noFileRes.status).toBe(400);
    expect(noFileRes.body.error.fields).toHaveProperty('file');

    const longCaptionRes = await request(app)
      .post('/api/bookings/GS-1024/photos')
      .set('Authorization', `Bearer ${tuanToken}`)
      .field('caption', 'a'.repeat(121))
      .attach('file', VALID_PNG, { filename: 'cap.png', contentType: 'image/png' });
    expect(longCaptionRes.status).toBe(400);
    expect(longCaptionRes.body.error.fields).toHaveProperty('caption');
    expect(listUploadFiles()).toHaveLength(3);

    // 7. Upload to non-BOOKED booking -> 409 INVALID_STATUS without storing
    await query("UPDATE bookings SET status = 'CANCELLED' WHERE id = 'GS-1024'");
    const cancelledUpload = await request(app)
      .post('/api/bookings/GS-1024/photos')
      .set('Authorization', `Bearer ${tuanToken}`)
      .attach('file', VALID_PNG, { filename: 'late.png', contentType: 'image/png' });
    expect(cancelledUpload.status).toBe(409);
    expect(cancelledUpload.body.error.code).toBe('INVALID_STATUS');
    expect(listUploadFiles()).toHaveLength(3);
  });

  it('S4 ownership: anonymous (401), customer2 (403), and unassigned staff3 (403) are blocked from gallery, file, and upload', async () => {
    const linhToken = await loginAs(app, 'linh@gradstudio.test', 'linh-demo');
    const customer2Token = await loginAs(app, 'customer2@gradstudio.test', 'customer2-demo');
    const tuanToken = await loginAs(app, 'tuan@gradstudio.test', 'tuan-demo');
    const staff3Token = await loginAs(app, 'staff3@gradstudio.test', 'staff3-demo');
    const thaoToken = await loginAs(app, 'thao@gradstudio.test', 'thao-demo');

    const upload = await request(app)
      .post('/api/bookings/GS-1024/photos')
      .set('Authorization', `Bearer ${tuanToken}`)
      .attach('file', VALID_PNG, { filename: 'preview-1.png', contentType: 'image/png' });
    expect(upload.status).toBe(201);
    const photoUrl = upload.body.photo.url;

    // Anonymous -> 401 on every endpoint
    expect((await request(app).get('/api/bookings/GS-1024/photos')).status).toBe(401);
    expect((await request(app).get(photoUrl)).status).toBe(401);
    expect(
      (
        await request(app)
          .post('/api/bookings/GS-1024/photos')
          .attach('file', VALID_PNG, { filename: 'a.png', contentType: 'image/png' })
      ).status,
    ).toBe(401);
    expect(
      (
        await request(app)
          .put('/api/bookings/GS-1024/photos/selection')
          .send({ photoIds: [upload.body.photo.id] })
      ).status,
    ).toBe(401);
    expect((await request(app).post('/api/bookings/GS-1024/receive').send({})).status).toBe(401);

    // customer2 -> 403 on gallery, preview file, and upload
    const c2Gallery = await request(app)
      .get('/api/bookings/GS-1024/photos')
      .set('Authorization', `Bearer ${customer2Token}`);
    expect(c2Gallery.status).toBe(403);
    expect(c2Gallery.body.error.code).toBe('FORBIDDEN');

    const c2File = await request(app)
      .get(photoUrl)
      .set('Authorization', `Bearer ${customer2Token}`);
    expect(c2File.status).toBe(403);
    expect(c2File.body.error.code).toBe('FORBIDDEN');

    const c2Upload = await request(app)
      .post('/api/bookings/GS-1024/photos')
      .set('Authorization', `Bearer ${customer2Token}`)
      .attach('file', VALID_PNG, { filename: 'c2.png', contentType: 'image/png' });
    expect(c2Upload.status).toBe(403);

    // Unassigned staff3 -> 403 on gallery, preview file, and upload (file not stored)
    const s3Gallery = await request(app)
      .get('/api/bookings/GS-1024/photos')
      .set('Authorization', `Bearer ${staff3Token}`);
    expect(s3Gallery.status).toBe(403);

    const s3File = await request(app).get(photoUrl).set('Authorization', `Bearer ${staff3Token}`);
    expect(s3File.status).toBe(403);

    const s3Upload = await request(app)
      .post('/api/bookings/GS-1024/photos')
      .set('Authorization', `Bearer ${staff3Token}`)
      .attach('file', VALID_PNG, { filename: 's3.png', contentType: 'image/png' });
    expect(s3Upload.status).toBe(403);
    expect(listUploadFiles()).toHaveLength(1);

    // Owner (linh) cannot upload (403) but can read gallery and file (200)
    const linhUpload = await request(app)
      .post('/api/bookings/GS-1024/photos')
      .set('Authorization', `Bearer ${linhToken}`)
      .attach('file', VALID_PNG, { filename: 'linh.png', contentType: 'image/png' });
    expect(linhUpload.status).toBe(403);

    for (const token of [linhToken, tuanToken, thaoToken]) {
      const g = await request(app)
        .get('/api/bookings/GS-1024/photos')
        .set('Authorization', `Bearer ${token}`);
      expect(g.status).toBe(200);
      expect(g.body.bookingId).toBe('GS-1024');
      expect(g.body.photos).toHaveLength(1);

      const f = await request(app).get(photoUrl).set('Authorization', `Bearer ${token}`);
      expect(f.status).toBe(200);
      expect(f.headers['x-content-type-options']).toBe('nosniff');
    }

    // Unknown booking / photo -> 404
    const missingBooking = await request(app)
      .get('/api/bookings/GS-9999/photos')
      .set('Authorization', `Bearer ${linhToken}`);
    expect(missingBooking.status).toBe(404);

    const missingPhoto = await request(app)
      .get('/api/bookings/GS-1024/photos/ph-does-not-exist/file')
      .set('Authorization', `Bearer ${linhToken}`);
    expect(missingPhoto.status).toBe(404);
  });

  it('R5 photo selection enforces owner-only, booking membership, uniqueness, and package editedPhotos limit', async () => {
    const linhToken = await loginAs(app, 'linh@gradstudio.test', 'linh-demo');
    const customer2Token = await loginAs(app, 'customer2@gradstudio.test', 'customer2-demo');
    const tuanToken = await loginAs(app, 'tuan@gradstudio.test', 'tuan-demo');
    const thaoToken = await loginAs(app, 'thao@gradstudio.test', 'thao-demo');

    // GS-1023 uses pkg-chan-dung-cv (edited_photos = 10)
    await upsertBookingFixture({
      id: 'GS-1023',
      customerId: 'u-linh',
      serviceId: 'srv-chan-dung',
      packageId: 'pkg-chan-dung-cv',
      shootType: 'Chân dung / CV',
      extraIds: [],
      totalPrice: 690000,
      depositAmount: 207000,
      remainingAmount: 483000,
      status: 'BOOKED',
      paymentStatus: 'DEPOSIT_PAID',
    });

    const elevenIds = [];
    for (let i = 1; i <= 11; i += 1) {
      const id = `ph-1023-${i}`;
      elevenIds.push(id);
      await upsertPhotoFixture({
        id,
        bookingId: 'GS-1023',
        url: `/api/bookings/GS-1023/photos/${id}/file`,
        filename: `preview-${i}.png`,
        selected: false,
      });
    }

    // Another booking belonging to customer2 with its own photo
    await upsertBookingFixture({
      id: 'GS-1021',
      customerId: 'u-customer2',
      serviceId: 'srv-chan-dung',
      packageId: 'pkg-chan-dung-cv',
      status: 'BOOKED',
      paymentStatus: 'DEPOSIT_PAID',
    });
    await upsertPhotoFixture({
      id: 'ph-1021-1',
      bookingId: 'GS-1021',
      url: '/api/bookings/GS-1021/photos/ph-1021-1/file',
      filename: 'other.png',
    });

    // Non-owners (customer2, assigned staff, admin) -> 403
    for (const token of [customer2Token, tuanToken, thaoToken]) {
      const denied = await request(app)
        .put('/api/bookings/GS-1023/photos/selection')
        .set('Authorization', `Bearer ${token}`)
        .send({ photoIds: ['ph-1023-1'] });
      expect(denied.status).toBe(403);
      expect(denied.body.error.code).toBe('FORBIDDEN');
    }

    // Empty selection -> 400
    const emptyRes = await request(app)
      .put('/api/bookings/GS-1023/photos/selection')
      .set('Authorization', `Bearer ${linhToken}`)
      .send({ photoIds: [] });
    expect(emptyRes.status).toBe(400);
    expect(emptyRes.body.error.code).toBe('VALIDATION_ERROR');
    expect(emptyRes.body.error.fields).toHaveProperty('photoIds');

    // Duplicate IDs -> 400
    const dupRes = await request(app)
      .put('/api/bookings/GS-1023/photos/selection')
      .set('Authorization', `Bearer ${linhToken}`)
      .send({ photoIds: ['ph-1023-1', 'ph-1023-1'] });
    expect(dupRes.status).toBe(400);
    expect(dupRes.body.error.fields).toHaveProperty('photoIds');

    // Photo from another booking -> 400
    const foreignRes = await request(app)
      .put('/api/bookings/GS-1023/photos/selection')
      .set('Authorization', `Bearer ${linhToken}`)
      .send({ photoIds: ['ph-1023-1', 'ph-1021-1'] });
    expect(foreignRes.status).toBe(400);
    expect(foreignRes.body.error.fields).toHaveProperty('photoIds');

    // Exceeds package edited_photos (11 > 10) -> 400
    const overLimitRes = await request(app)
      .put('/api/bookings/GS-1023/photos/selection')
      .set('Authorization', `Bearer ${linhToken}`)
      .send({ photoIds: elevenIds });
    expect(overLimitRes.status).toBe(400);
    expect(overLimitRes.body.error.fields).toHaveProperty('photoIds');

    // Valid selection persists -> 200
    const okRes = await request(app)
      .put('/api/bookings/GS-1023/photos/selection')
      .set('Authorization', `Bearer ${linhToken}`)
      .send({ photoIds: ['ph-1023-1', 'ph-1023-2'] });
    expect(okRes.status).toBe(200);
    expect(okRes.body).toEqual({
      bookingId: 'GS-1023',
      selectedCount: 2,
      maxSelectable: 10,
      selectedPhotoIds: ['ph-1023-1', 'ph-1023-2'],
    });

    const gallery = await request(app)
      .get('/api/bookings/GS-1023/photos')
      .set('Authorization', `Bearer ${linhToken}`);
    expect(gallery.status).toBe(200);
    expect(gallery.body.maxSelectable).toBe(10);
    expect(gallery.body.selectedCount).toBe(2);
    expect(gallery.body.selectionLocked).toBe(false);
    expect(
      gallery.body.photos
        .filter((p) => p.selected)
        .map((p) => p.id)
        .sort(),
    ).toEqual(['ph-1023-1', 'ph-1023-2']);
  });

  it('R6 /receive refuses unpaid remainder or missing finalFileUrl, completes when both present, and refuses repeat', async () => {
    const linhToken = await loginAs(app, 'linh@gradstudio.test', 'linh-demo');
    const customer2Token = await loginAs(app, 'customer2@gradstudio.test', 'customer2-demo');

    await upsertPhotoFixture({ id: 'ph-1024-1', bookingId: 'GS-1024', selected: true });

    // Non-owner cannot call /receive -> 403
    const denied = await request(app)
      .post('/api/bookings/GS-1024/receive')
      .set('Authorization', `Bearer ${customer2Token}`)
      .send({});
    expect(denied.status).toBe(403);

    // 1. finalFileUrl present, but remainder unpaid (DEPOSIT_PAID) -> 409 REMAINDER_UNPAID
    await query(
      "UPDATE bookings SET payment_status = 'DEPOSIT_PAID', final_file_url = $1 WHERE id = 'GS-1024'",
      ['https://files.gradstudio.test/deliveries/GS-1024-final.zip'],
    );
    const unpaidRes = await request(app)
      .post('/api/bookings/GS-1024/receive')
      .set('Authorization', `Bearer ${linhToken}`)
      .send({});
    expect(unpaidRes.status).toBe(409);
    expect(unpaidRes.body.error.code).toBe('REMAINDER_UNPAID');

    // 2. FULLY_PAID, but finalFileUrl missing -> 409 FINAL_FILE_NOT_READY
    await query(
      "UPDATE bookings SET payment_status = 'FULLY_PAID', final_file_url = NULL WHERE id = 'GS-1024'",
    );
    const noLinkRes = await request(app)
      .post('/api/bookings/GS-1024/receive')
      .set('Authorization', `Bearer ${linhToken}`)
      .send({});
    expect(noLinkRes.status).toBe(409);
    expect(noLinkRes.body.error.code).toBe('FINAL_FILE_NOT_READY');

    // 3. Both FULLY_PAID and finalFileUrl present -> 200 COMPLETED
    await query(
      "UPDATE bookings SET payment_status = 'FULLY_PAID', final_file_url = $1 WHERE id = 'GS-1024'",
      ['https://files.gradstudio.test/deliveries/GS-1024-final.zip'],
    );
    const okRes = await request(app)
      .post('/api/bookings/GS-1024/receive')
      .set('Authorization', `Bearer ${linhToken}`)
      .send({});
    expect(okRes.status).toBe(200);
    expect(okRes.body.booking).toMatchObject({
      id: 'GS-1024',
      status: 'COMPLETED',
      paymentStatus: 'FULLY_PAID',
      finalFileUrl: 'https://files.gradstudio.test/deliveries/GS-1024-final.zip',
    });
    expect(typeof okRes.body.booking.receivedAt).toBe('string');

    // 4. Calling /receive again after COMPLETED -> 409 INVALID_STATUS
    const repeatRes = await request(app)
      .post('/api/bookings/GS-1024/receive')
      .set('Authorization', `Bearer ${linhToken}`)
      .send({});
    expect(repeatRes.status).toBe(409);
    expect(repeatRes.body.error.code).toBe('INVALID_STATUS');

    // 5. After COMPLETED, gallery reports selectionLocked = true and PUT /selection returns 409
    const lockedGallery = await request(app)
      .get('/api/bookings/GS-1024/photos')
      .set('Authorization', `Bearer ${linhToken}`);
    expect(lockedGallery.status).toBe(200);
    expect(lockedGallery.body.selectionLocked).toBe(true);

    const lockedSelect = await request(app)
      .put('/api/bookings/GS-1024/photos/selection')
      .set('Authorization', `Bearer ${linhToken}`)
      .send({ photoIds: ['ph-1024-1'] });
    expect(lockedSelect.status).toBe(409);
    expect(lockedSelect.body.error.code).toBe('INVALID_STATUS');
  });
});
