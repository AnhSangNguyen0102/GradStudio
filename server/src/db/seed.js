import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import { closePool, getPool } from './pool.js';
import {
  DEFAULT_SETTINGS,
  DEMO_USERS,
  EXTRAS,
  PACKAGES,
  REVIEWS,
  ROOMS,
  SAMPLES,
  SERVICES,
} from './seed-data.js';
import { seedStory } from './seed-story.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const schemaPath = path.join(__dirname, 'schema.sql');

export async function initSchema(client = getPool()) {
  const sql = await fs.readFile(schemaPath, 'utf8');
  await client.query(sql);
}

/** Schema, accounts, catalogue and settings, with every other table emptied. */
export async function seedDatabase(pool = getPool()) {
  await initSchema(pool);

  const hashedUsers = await Promise.all(
    DEMO_USERS.map(async (u) => ({
      ...u,
      passwordHash: await bcrypt.hash(u.password, 10),
    })),
  );

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Reset all tables so running npm run seed on an empty or already-seeded DB
    // always produces the exact same starting state.
    await client.query(`
      TRUNCATE TABLE
        photos,
        jobs,
        reminders,
        payments,
        busy_blocks,
        bookings,
        messages,
        proposals,
        conversations,
        settings,
        reviews,
        samples,
        extras,
        packages,
        services,
        rooms,
        users
      RESTART IDENTITY CASCADE
    `);

    for (const [i, u] of hashedUsers.entries()) {
      await client.query(
        `INSERT INTO users (id, name, email, password_hash, role, specialty, specialty_label, is_active, sort_order)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
        [
          u.id,
          u.name,
          u.email,
          u.passwordHash,
          u.role,
          u.specialty,
          u.specialtyLabel,
          u.isActive,
          i + 1,
        ],
      );
    }

    for (const [i, r] of ROOMS.entries()) {
      await client.query('INSERT INTO rooms (id, name, sort_order) VALUES ($1, $2, $3)', [
        r.id,
        r.name,
        i + 1,
      ]);
    }

    for (const s of SERVICES) {
      await client.query(
        `INSERT INTO services (id, name, short_description, from_price, price_unit, sort_order)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [s.id, s.name, s.shortDescription, s.fromPrice, s.priceUnit, s.sortOrder],
      );
    }

    for (const p of PACKAGES) {
      await client.query(
        `INSERT INTO packages (id, service_id, name, duration_minutes, edited_photos, price, includes, is_popular, sort_order)
         VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, $8, $9)`,
        [
          p.id,
          p.serviceId,
          p.name,
          p.durationMinutes,
          p.editedPhotos,
          p.price,
          JSON.stringify(p.includes),
          p.isPopular,
          p.sortOrder,
        ],
      );
    }

    for (const e of EXTRAS) {
      await client.query(
        'INSERT INTO extras (id, name, price, sort_order) VALUES ($1, $2, $3, $4)',
        [e.id, e.name, e.price, e.sortOrder],
      );
    }

    for (const sm of SAMPLES) {
      await client.query(
        `INSERT INTO samples (id, service_id, url, alt, credit, sort_order)
         VALUES ($1, $2, $3, $4, $5::jsonb, $6)`,
        [sm.id, sm.serviceId, sm.url, sm.alt, JSON.stringify(sm.credit), sm.sortOrder],
      );
    }

    for (const rv of REVIEWS) {
      await client.query(
        `INSERT INTO reviews (id, author_initials, author_name, rating, text, service_id, date, sort_order)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [
          rv.id,
          rv.authorInitials,
          rv.authorName,
          rv.rating,
          rv.text,
          rv.serviceId,
          rv.date,
          rv.sortOrder,
        ],
      );
    }

    await client.query(
      `INSERT INTO settings (id, opening_hours, reminder_hours_before)
       VALUES (1, $1::jsonb, $2)`,
      [JSON.stringify(DEFAULT_SETTINGS.openingHours), DEFAULT_SETTINGS.reminderHoursBefore],
    );

    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  // `npm run seed`: the starting data plus the brief's example story.
  seedDatabase()
    .then(() => seedStory())
    .then(() => {
      console.log('Seeded GradStudio database successfully.');
    })
    .catch((err) => {
      console.error('Failed to seed database:', err);
      process.exitCode = 1;
    })
    .finally(() => closePool());
}
