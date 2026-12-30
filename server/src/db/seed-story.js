import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import { config } from '../config.js';
import { insertBookedBlocks } from '../lib/booked-records.js';
import { withTransaction } from './pool.js';
import {
  BOOKINGS,
  BUSY_BLOCK,
  CONVERSATIONS,
  JOBS,
  MESSAGES,
  PAYMENTS,
  PHOTOS,
  PROPOSALS,
  REMINDERS,
  STORY_USER,
} from './seed-story-data.js';

const PHOTO_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), 'seed-photos');

// Copies the seeded previews into UPLOAD_DIR, like files the staff uploaded.
async function copyPhotoFiles() {
  await fs.mkdir(config.uploadDir, { recursive: true });
  return Promise.all(
    PHOTOS.map(async (photo) => {
      const bytes = await fs.readFile(path.join(PHOTO_DIR, photo.stored_filename));
      await fs.writeFile(path.join(config.uploadDir, photo.stored_filename), bytes);
      return { ...photo, size_bytes: bytes.length };
    }),
  );
}

/**
 * Loads the example story on top of seedDatabase(), which has just emptied every table.
 * Each table takes its rows as one JSON parameter whose keys are the column names.
 */
export async function seedStory() {
  const photos = await copyPhotoFiles();
  const passwordHash = await bcrypt.hash(STORY_USER.password, 10);

  await withTransaction(async (client) => {
    const rows = (list) => [JSON.stringify(list)];

    await client.query(
      `INSERT INTO users (id, name, email, password_hash, role, is_active)
       VALUES ($1, $2, $3, $4, 'customer', TRUE)`,
      [STORY_USER.id, STORY_USER.name, STORY_USER.email, passwordHash],
    );
    await client.query(
      'INSERT INTO conversations SELECT * FROM jsonb_populate_recordset(NULL::conversations, $1)',
      rows(CONVERSATIONS),
    );
    await client.query(
      'INSERT INTO proposals SELECT * FROM jsonb_populate_recordset(NULL::proposals, $1)',
      rows(PROPOSALS),
    );
    await client.query(
      'INSERT INTO messages SELECT * FROM jsonb_populate_recordset(NULL::messages, $1)',
      rows(MESSAGES),
    );
    await client.query(
      'INSERT INTO bookings SELECT * FROM jsonb_populate_recordset(NULL::bookings, $1)',
      rows(BOOKINGS),
    );
    await client.query(
      'INSERT INTO busy_blocks SELECT * FROM jsonb_populate_recordset(NULL::busy_blocks, $1)',
      rows([BUSY_BLOCK]),
    );
    for (const booking of BOOKINGS.filter((b) => b.status === 'BOOKED')) {
      await insertBookedBlocks(client, booking);
    }
    await client.query(
      'INSERT INTO payments SELECT * FROM jsonb_populate_recordset(NULL::payments, $1)',
      rows(PAYMENTS),
    );
    await client.query(
      'INSERT INTO reminders SELECT * FROM jsonb_populate_recordset(NULL::reminders, $1)',
      rows(REMINDERS),
    );
    await client.query(
      'INSERT INTO jobs SELECT * FROM jsonb_populate_recordset(NULL::jobs, $1)',
      rows(JOBS),
    );
    await client.query(
      'INSERT INTO photos SELECT * FROM jsonb_populate_recordset(NULL::photos, $1)',
      rows(photos),
    );
  });
}
