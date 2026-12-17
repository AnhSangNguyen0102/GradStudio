import { query } from '../db/pool.js';

function toPackage(row) {
  return {
    id: row.id,
    serviceId: row.service_id,
    name: row.name,
    durationMinutes: row.duration_minutes,
    editedPhotos: row.edited_photos,
    price: row.price,
    includes: row.includes,
    isPopular: row.is_popular,
  };
}

export async function listServices() {
  const [servicesResult, packagesResult] = await Promise.all([
    query(
      `SELECT id, name, short_description, from_price, price_unit
       FROM services
       ORDER BY sort_order ASC, id ASC`,
    ),
    query(
      `SELECT id, service_id
       FROM packages
       ORDER BY sort_order ASC, id ASC`,
    ),
  ]);

  const packageIdsByService = new Map();
  for (const pkg of packagesResult.rows) {
    const list = packageIdsByService.get(pkg.service_id) || [];
    list.push(pkg.id);
    packageIdsByService.set(pkg.service_id, list);
  }

  return servicesResult.rows.map((row) => ({
    id: row.id,
    name: row.name,
    shortDescription: row.short_description,
    fromPrice: row.from_price,
    priceUnit: row.price_unit,
    packageIds: packageIdsByService.get(row.id) || [],
  }));
}

export async function listPackages(serviceId) {
  if (serviceId) {
    const { rows } = await query(
      `SELECT id, service_id, name, duration_minutes, edited_photos, price, includes, is_popular
       FROM packages
       WHERE service_id = $1
       ORDER BY sort_order ASC, id ASC`,
      [serviceId],
    );
    return rows.map(toPackage);
  }

  const { rows } = await query(
    `SELECT id, service_id, name, duration_minutes, edited_photos, price, includes, is_popular
     FROM packages
     ORDER BY sort_order ASC, id ASC`,
  );
  return rows.map(toPackage);
}

export async function findPackageById(id) {
  const { rows } = await query(
    `SELECT id, service_id, name, duration_minutes, edited_photos, price, includes, is_popular
     FROM packages
     WHERE id = $1
     LIMIT 1`,
    [id],
  );
  return rows[0] ? toPackage(rows[0]) : null;
}

export async function listExtras() {
  const { rows } = await query(
    `SELECT id, name, price
     FROM extras
     ORDER BY sort_order ASC, id ASC`,
  );
  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    price: row.price,
  }));
}

export async function listSamples(serviceId) {
  if (serviceId) {
    const { rows } = await query(
      `SELECT id, service_id, url, alt, credit
       FROM samples
       WHERE service_id = $1
       ORDER BY sort_order ASC, id ASC`,
      [serviceId],
    );
    return rows.map((row) => ({
      id: row.id,
      serviceId: row.service_id,
      url: row.url,
      alt: row.alt,
      credit: row.credit,
    }));
  }

  const { rows } = await query(
    `SELECT id, service_id, url, alt, credit
     FROM samples
     ORDER BY sort_order ASC, id ASC`,
  );
  return rows.map((row) => ({
    id: row.id,
    serviceId: row.service_id,
    url: row.url,
    alt: row.alt,
    credit: row.credit,
  }));
}

export async function listReviews() {
  const { rows } = await query(
    `SELECT id, author_initials, author_name, rating, text, service_id, date
     FROM reviews
     ORDER BY sort_order ASC, id ASC`,
  );
  return rows.map((row) => ({
    id: row.id,
    authorInitials: row.author_initials,
    authorName: row.author_name,
    rating: row.rating,
    text: row.text,
    serviceId: row.service_id,
    date: row.date,
  }));
}
