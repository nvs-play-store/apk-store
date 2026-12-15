import { getDb } from '../db'
import { projectSubscriptions } from '../db/schema'

export async function subscribeToProject(userId: number, projectId: number): Promise<void> {
  const db = await getDb()
  const now = new Date()
  await db.insert(projectSubscriptions).values({
    userId,
    projectId,
    subscribedAt: now,
  }).onDuplicateKeyUpdate({ set: { subscribedAt: now } })
}
