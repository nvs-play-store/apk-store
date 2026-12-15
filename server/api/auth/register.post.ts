import { z } from 'zod';
import { count, eq } from 'drizzle-orm';
import { defineEventHandler, readBody } from 'h3';
import RegistrationConfirmation, { subject as RegistrationConfirmationSubject } from '../../../app/mails/RegistrationConfirmation.vue';
import { getMailTemplates } from '../../../app/utils/emails';
import { getDb } from '../../db/index';
import { users } from '../../db/schema';
import { hashPassword } from '../../security/password';
import { enforceRateLimit } from '../../security/rateLimit';
import { sendEmail } from '../../services/email';

const Schema = z.object({
  firstName: z.string().min(2).max(255),
  lastName: z.string().min(2).max(255),
  email: z.string().email(),
  password: z.string().min(12).max(256)
});

export default defineEventHandler(async (event) => {
  enforceRateLimit(event, "register");
  const body = Schema.parse(await readBody(event));
  const db = await getDb();
  const [existing] = await db.select({ id: users.id }).from(users).where(eq(users.email, body.email));
  if (existing) {
    event.node.res.statusCode = 409;
    return { error: "email_in_use" };
  }
  const pwHash = await hashPassword(body.password);
  const [{ value: userCount }] = await db.select({ value: count() }).from(users);
  const [{ insertId }] = await db.insert(users).values({
    firstName: body.firstName,
    lastName: body.lastName,
    email: body.email,
    passwordHash: pwHash,
    mustChangePassword: false,
    // Premier compte créé sur une base vierge : super-admin (bootstrap)
    isSuperAdmin: userCount === 0
  });
  const { html, text } = await getMailTemplates(RegistrationConfirmation, body);
  await sendEmail({
    to: body.email,
    subject: RegistrationConfirmationSubject,
    text,
    html
  });
  return { id: insertId, email: body.email };
});
