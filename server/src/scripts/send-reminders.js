import { pathToFileURL } from 'node:url';
import { config } from '../config.js';
import { closePool } from '../db/pool.js';
import {
  findDueRemindersForDispatch,
  markReminderEmailFailed,
  markReminderEmailSent,
} from '../data/reminders.repo.js';
import { createSmtpTransport, sendReminderEmail } from '../lib/mailer.js';

export async function dispatchDueReminders({ now = config.appNow } = {}) {
  const referenceNow = now instanceof Date && !Number.isNaN(now.getTime()) ? now : new Date();
  const referenceNowIso = referenceNow.toISOString();

  const due = await findDueRemindersForDispatch(referenceNowIso);
  if (due.length === 0) {
    return { now: referenceNowIso, due: 0, sent: 0, failed: 0 };
  }

  const transport = createSmtpTransport();
  let sent = 0;
  let failed = 0;

  try {
    for (const reminder of due) {
      try {
        await sendReminderEmail(transport, reminder);
        await markReminderEmailSent(reminder.id, referenceNowIso);
        sent += 1;
      } catch (err) {
        console.error(`Failed to send reminder ${reminder.id}:`, err.message);
        await markReminderEmailFailed(reminder.id);
        failed += 1;
      }
    }
  } finally {
    if (typeof transport.close === 'function') {
      transport.close();
    }
  }

  return { now: referenceNowIso, due: due.length, sent, failed };
}

const isDirectRun =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isDirectRun) {
  dispatchDueReminders()
    .then((summary) => {
      console.log(JSON.stringify(summary));
      if (summary.failed > 0) {
        process.exitCode = 1;
      }
    })
    .catch((err) => {
      console.error(err);
      process.exitCode = 1;
    })
    .finally(() => closePool());
}
