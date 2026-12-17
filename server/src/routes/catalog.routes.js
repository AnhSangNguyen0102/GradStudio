import express from 'express';
import {
  findPackageById,
  listExtras,
  listPackages,
  listReviews,
  listSamples,
  listServices,
} from '../data/catalog.repo.js';
import { notFound, validationError } from '../lib/http-error.js';

const SERVICE_ID_RE = /^[a-z0-9-]{2,64}$/;

function parseOptionalServiceId(raw) {
  if (raw === undefined) return undefined;
  if (typeof raw !== 'string' || !SERVICE_ID_RE.test(raw)) {
    throw validationError(
      { serviceId: 'Mã dịch vụ chỉ được chứa chữ thường, số và dấu gạch ngang' },
      'Tham số truy vấn không hợp lệ',
    );
  }
  return raw;
}

export const catalogRouter = express.Router();

catalogRouter.get('/services', async (req, res, next) => {
  try {
    const services = await listServices();
    return res.status(200).json({ services });
  } catch (err) {
    return next(err);
  }
});

catalogRouter.get('/packages', async (req, res, next) => {
  try {
    const serviceId = parseOptionalServiceId(req.query.serviceId);
    const packages = await listPackages(serviceId);
    return res.status(200).json({ packages });
  } catch (err) {
    return next(err);
  }
});

catalogRouter.get('/packages/:id', async (req, res, next) => {
  try {
    const pkg = await findPackageById(req.params.id);
    if (!pkg) {
      throw notFound('Không tìm thấy gói chụp');
    }
    return res.status(200).json({ package: pkg });
  } catch (err) {
    return next(err);
  }
});

catalogRouter.get('/extras', async (req, res, next) => {
  try {
    const extras = await listExtras();
    return res.status(200).json({ extras });
  } catch (err) {
    return next(err);
  }
});

catalogRouter.get('/samples', async (req, res, next) => {
  try {
    const serviceId = parseOptionalServiceId(req.query.serviceId);
    const samples = await listSamples(serviceId);
    return res.status(200).json({ samples });
  } catch (err) {
    return next(err);
  }
});

catalogRouter.get('/reviews', async (req, res, next) => {
  try {
    const reviews = await listReviews();
    return res.status(200).json({ reviews });
  } catch (err) {
    return next(err);
  }
});
