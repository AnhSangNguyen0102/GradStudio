import nodemailer from 'nodemailer';
import { config } from '../config.js';

export function createSmtpTransport() {
  const smtp = config.smtp;
  if (!smtp.host) {
    throw new Error('Missing required environment variable: SMTP_HOST');
  }

  const options = {
    host: smtp.host,
    port: smtp.port,
    secure: smtp.port === 465,
  };

  if (smtp.user) {
    options.auth = {
      user: smtp.user,
      pass: smtp.pass,
    };
  }

  return nodemailer.createTransport(options);
}

function summarizeBookingSchedule(reminder) {
  const segments = Array.isArray(reminder.bookingSegments) ? reminder.bookingSegments : [];
  if (segments.length === 0) {
    return {
      timeRange: reminder.bookingDate || '',
      location: 'GradStudio',
    };
  }

  const sorted = [...segments].sort((a, b) =>
    String(a.startTime || '').localeCompare(String(b.startTime || '')),
  );
  const start = sorted[0]?.startTime || '';
  const end = sorted[sorted.length - 1]?.endTime || '';
  const locations = [
    ...new Set(
      sorted
        .map((seg) => seg.roomName || (seg.type === 'MAKEUP' ? 'Khu vực Makeup' : ''))
        .filter(Boolean),
    ),
  ];

  return {
    timeRange: start && end ? `${start} - ${end}` : start,
    location: locations.length > 0 ? locations.join(', ') : 'GradStudio',
  };
}

export async function sendReminderEmail(transport, reminder) {
  const { timeRange, location } = summarizeBookingSchedule(reminder);
  const subject = `[GradStudio] ${reminder.title} (${reminder.bookingId})`;
  const textLines = [
    `Xin chào ${reminder.customerName || 'Quý khách'},`,
    '',
    `GradStudio nhắc bạn lịch chụp sắp tới cho booking ${reminder.bookingId} (${reminder.bookingTitle}):`,
    `- Ngày chụp: ${reminder.bookingDate}`,
    `- Thời gian: ${timeRange}`,
    `- Địa điểm: ${location}`,
    '',
    reminder.message,
    '',
    'Hẹn gặp bạn tại GradStudio!',
  ];

  await transport.sendMail({
    from: config.smtp.from,
    to: reminder.customerEmail,
    subject,
    text: textLines.join('\n'),
  });
}
