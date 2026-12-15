import nodemailer, { type Transporter } from 'nodemailer'
import { getEnv } from '../utils/env'

export interface EmailMessage {
  to: string
  subject: string
  text?: string
  html?: string
}

let _transporter: Transporter | null = null

function getTransporter(): Transporter | null {
  const env = getEnv()
  if (!env.SMTP_HOST || !env.SMTP_PORT || !env.SMTP_FROM_EMAIL) return null
  if (_transporter) return _transporter
  _transporter = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: Number(env.SMTP_PORT),
    secure: env.SMTP_SECURE === 'true',
    auth: env.SMTP_USER && env.SMTP_PASSWORD
      ? { user: env.SMTP_USER, pass: env.SMTP_PASSWORD }
      : undefined,
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 30000,
    debug: false,
    logger: true,
  })
  return _transporter
}

export async function sendEmail(email: EmailMessage): Promise<void> {
  const env = getEnv()
  const transporter = getTransporter()
  if (!transporter) return
  await transporter.verify()
  console.log('Connection verified successfully!')
  try {
    await transporter.sendMail({
      from: `"${env.SMTP_FROM_NAME ?? 'APK Store'}" <${env.SMTP_FROM_EMAIL}>`,
      to: email.to,
      subject: email.subject,
      text: email.text,
      html: email.html,
    })
  }
  catch (error) {
    console.error('Failed to send email:', error)
  }
}
