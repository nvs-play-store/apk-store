import { and, eq, inArray, sql } from 'drizzle-orm'
import { getDb } from '../db'
import {
  domainEvents,
  downloadEvents,
  notifications,
  projects,
  projectSubscriptions,
  users,
} from '../db/schema'
import { getEnv } from '../utils/env'
import { sendEmail } from './email'
import ProjectUpdate from '../../app/mails/ProjectUpdate.vue'
import { getMailTemplates } from '../../app/utils/emails'

export type DomainEventType = 'APK_REPLACED' | 'APK_CREATED' | 'VERSION_CREATED' | 'VERSION_DELETED'

export interface ProjectUpdateEvent {
  type: DomainEventType
  organisationId: number
  projectId: number
  projectSlug: string
  projectVersionId?: number | null
  apkArtifactId?: number | null
  title: string
  body: string
  payload: unknown
}

export async function createEventAndNotify(update: ProjectUpdateEvent): Promise<void> {
  const db = await getDb()

  await db.insert(domainEvents).values({
    type: update.type,
    organisationId: update.organisationId,
    projectId: update.projectId,
    projectVersionId: update.projectVersionId ?? null,
    apkArtifactId: update.apkArtifactId ?? null,
    payloadJson: update.payload,
  })

  const subs = await db
    .select({ userId: projectSubscriptions.userId })
    .from(projectSubscriptions)
    .where(eq(projectSubscriptions.projectId, update.projectId))

  if (subs.length === 0) return

  await db.insert(notifications).values(subs.map((s) => ({
    userId: s.userId,
    type: 'PROJECT_UPDATE' as const,
    title: update.title,
    body: update.body,
  })))

  setImmediate(async () => {
    try {
      const project = await db
        .select({ name: projects.name, slug: projects.slug })
        .from(projects)
        .where(eq(projects.id, update.projectId))
        .then((r) => r[0])
      if (!project) return

      const subscriberIds = subs.map((s) => s.userId)
      const downloaders = await db
        .selectDistinct({ userId: downloadEvents.userId })
        .from(downloadEvents)
        .where(and(
          eq(downloadEvents.projectId, update.projectId),
          sql`${downloadEvents.userId} IS NOT NULL`,
        ))
      const downloaderIds = downloaders
        .map((d) => d.userId)
        .filter((id): id is number => id !== null)
      const allRecipientIds = Array.from(new Set([...subscriberIds, ...downloaderIds]))
      if (allRecipientIds.length === 0) return

      const recipients = await db
        .select({ email: users.email, id: users.id })
        .from(users)
        .where(inArray(users.id, allRecipientIds))

      const env = getEnv()
      const projectUrl = `${env.APP_ORIGIN}/apps/${update.projectSlug}`
      const downloadUrl = update.apkArtifactId
        ? `${env.APP_ORIGIN}/api/download/${update.apkArtifactId}`
        : undefined

      const { html, text } = await getMailTemplates(ProjectUpdate, {
        projectName: project.name,
        updateTitle: update.title,
        updateBody: update.body,
        url: projectUrl,
        downloadUrl,
      })

      await Promise.allSettled(recipients.map((r) => sendEmail({
        to: r.email,
        subject: update.title,
        text,
        html,
      })))
    }
    catch (e) {
      console.error('Failed to send notification emails:', e)
    }
  })
}
