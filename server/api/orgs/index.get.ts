import { defineEventHandler } from 'h3';
import { getDb } from '../../db/index';
import { organisations } from '../../db/schema';

export default defineEventHandler(async () => {
  const db = await getDb();
  return await db.select({
    id: organisations.id,
    name: organisations.name,
    slug: organisations.slug,
    createdAt: organisations.createdAt
  }).from(organisations).orderBy(organisations.name);
});
