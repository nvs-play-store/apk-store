import { defineEventHandler } from 'h3'
import { resolveAuth } from '../auth/middleware'

export default defineEventHandler(async (event) => {
  if (event.method === 'OPTIONS') {
    return
  }
  event.context.auth = await resolveAuth(event)
})
