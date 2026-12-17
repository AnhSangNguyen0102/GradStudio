import crypto from 'node:crypto';
import { config } from '../config.js';
import { HttpError } from './http-error.js';

export function vnpEncode(value) {
  return encodeURIComponent(String(value)).replace(/%20/g, '+');
}

/**
 * Format Date as YYYYMMDDHHmmss in Vietnam time (UTC+7), as required by VNPay sandbox.
 */
export function formatVnpayDate(date = new Date()) {
  const utcPlus7 = new Date(date.getTime() + 7 * 60 * 60 * 1000);
  const pad = (n) => String(n).padStart(2, '0');
  return [
    utcPlus7.getUTCFullYear(),
    pad(utcPlus7.getUTCMonth() + 1),
    pad(utcPlus7.getUTCDate()),
    pad(utcPlus7.getUTCHours()),
    pad(utcPlus7.getUTCMinutes()),
    pad(utcPlus7.getUTCSeconds()),
  ].join('');
}

export function buildVnpaySignData(params) {
  const keys = Object.keys(params)
    .filter(
      (k) =>
        k.startsWith('vnp_') &&
        k !== 'vnp_SecureHash' &&
        k !== 'vnp_SecureHashType' &&
        params[k] !== undefined &&
        params[k] !== null &&
        String(params[k]) !== '',
    )
    .sort();

  return keys.map((k) => `${vnpEncode(k)}=${vnpEncode(params[k])}`).join('&');
}

export function signVnpayParams(params, hashSecret) {
  const signData = buildVnpaySignData(params);
  return crypto.createHmac('sha512', hashSecret).update(signData, 'utf8').digest('hex');
}

export function buildVnpayPaymentUrl({
  txnRef,
  amountVnd,
  orderInfo,
  ipAddr = '127.0.0.1',
  now = new Date(),
}) {
  const { tmnCode, hashSecret, url, returnUrl } = config.vnpay;
  if (!tmnCode || !hashSecret) {
    throw new HttpError(
      500,
      'PAYMENT_CONFIG_ERROR',
      'Cổng thanh toán VNPay chưa được cấu hình đầy đủ trên máy chủ',
    );
  }

  const normalizedIp =
    typeof ipAddr === 'string' && ipAddr.includes('::ffff:')
      ? ipAddr.replace('::ffff:', '')
      : ipAddr === '::1'
        ? '127.0.0.1'
        : ipAddr || '127.0.0.1';

  const params = {
    vnp_Version: '2.1.0',
    vnp_Command: 'pay',
    vnp_TmnCode: tmnCode,
    vnp_Amount: String(Math.round(Number(amountVnd) * 100)),
    vnp_CurrCode: 'VND',
    vnp_TxnRef: txnRef,
    vnp_OrderInfo: orderInfo,
    vnp_OrderType: 'other',
    vnp_Locale: 'vn',
    vnp_ReturnUrl: returnUrl,
    vnp_IpAddr: normalizedIp,
    vnp_CreateDate: formatVnpayDate(now),
    vnp_ExpireDate: formatVnpayDate(new Date(now.getTime() + 15 * 60 * 1000)),
  };

  const signData = buildVnpaySignData(params);
  const secureHash = crypto.createHmac('sha512', hashSecret).update(signData, 'utf8').digest('hex');
  return `${url}?${signData}&vnp_SecureHash=${secureHash}`;
}

export function verifyVnpayReturn(params) {
  const { tmnCode, hashSecret } = config.vnpay;
  if (!tmnCode || !hashSecret) return false;
  if (!params || typeof params !== 'object') return false;

  const providedHash = typeof params.vnp_SecureHash === 'string' ? params.vnp_SecureHash.trim() : '';
  if (!providedHash) return false;
  if (params.vnp_TmnCode !== tmnCode) return false;

  const expectedHash = signVnpayParams(params, hashSecret);
  const providedBuf = Buffer.from(providedHash.toLowerCase(), 'utf8');
  const expectedBuf = Buffer.from(expectedHash.toLowerCase(), 'utf8');
  if (providedBuf.length !== expectedBuf.length) return false;

  return crypto.timingSafeEqual(providedBuf, expectedBuf);
}

export function describeVnpayResponseCode(code) {
  const map = {
    '07': 'Giao dịch bị nghi ngờ gian lận bởi ngân hàng',
    '09': 'Thẻ/Tài khoản chưa đăng ký dịch vụ InternetBanking',
    '10': 'Xác thực thông tin thẻ/tài khoản không đúng quá 3 lần',
    '11': 'Đã hết hạn chờ thanh toán, vui lòng thực hiện lại giao dịch',
    '12': 'Thẻ/Tài khoản của khách hàng bị khóa',
    '13': 'Nhập sai mật khẩu xác thực giao dịch (OTP)',
    '24': 'Khách hàng đã hủy giao dịch thanh toán trên VNPay',
    '51': 'Tài khoản không đủ số dư để thực hiện giao dịch',
    '65': 'Tài khoản đã vượt quá hạn mức giao dịch trong ngày',
    '75': 'Ngân hàng thanh toán đang bảo trì',
  };
  return map[String(code)] || `Giao dịch thanh toán VNPay không thành công (mã ${code})`;
}
