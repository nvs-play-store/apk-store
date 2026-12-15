import { defineEventHandler } from 'h3';
import { getDb } from '../../db/index';
import { contactSubjects } from '../../db/schema';

export default defineEventHandler(async () => {
  const db = await getDb();
  let subjects = await db.select().from(contactSubjects);
  if (subjects.length === 0) {
    const defaultSubjects = [
      { label: "Question technique" },
      { label: "Suggestion" },
      { label: "Signaler un bug" },
      { label: "Partenariat" }
    ];
    await db.insert(contactSubjects).values(defaultSubjects);
    subjects = await db.select().from(contactSubjects);
  }
  return subjects;
});
