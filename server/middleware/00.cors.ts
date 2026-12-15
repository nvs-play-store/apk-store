import { defineEventHandler, getHeader, sendNoContent, setHeader, setResponseHeaders } from 'h3'
import { getEnv } from '../utils/env'

export default defineEventHandler((event) => {
  const origin = getHeader(event, 'Origin')
  const host = getHeader(event, 'Host')
  const adminHeader = getHeader(event, 'X-Apk-Store-Admin')
  const requestHeaders = getHeader(event, 'Access-Control-Request-Headers')

  let allowedOrigin = '*'
  try {
    const env = getEnv()
    const appOrigin = env.APP_ORIGIN
    const isSameDomain = origin && (origin === appOrigin || (host && origin.includes(host.split(':')[0]!)))
    const isAdminHeader = adminHeader === 'true'
      || (requestHeaders && requestHeaders.toLowerCase().includes('x-apk-store-admin'))
    const isLocalhost = origin && (
      origin.startsWith('http://localhost:')
      || origin.startsWith('http://127.0.0.1:')
      || origin.startsWith('https://localhost:')
      || origin.startsWith('https://127.0.0.1:')
    )
    const isSubdomain = origin && appOrigin && origin.endsWith('.' + new URL(appOrigin).hostname)
    if (isSameDomain || isAdminHeader || isLocalhost || isSubdomain) {
      allowedOrigin = origin || appOrigin || '*'
    }
  }
  catch {
    // Env invalide : on retombe sur l'origine publique par défaut.
  }

  const corsHeaders: Record<string, string> = {
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Accept, Content-Type, Authorization, X-Apk-Store-Admin',
    'Access-Control-Allow-Credentials': 'true',
  }

  if (allowedOrigin !== '*') {
    corsHeaders['Access-Control-Allow-Origin'] = allowedOrigin
  }
  else {
    corsHeaders['Access-Control-Allow-Origin'] = '*'
    delete corsHeaders['Access-Control-Allow-Credentials']
  }

  setResponseHeaders(event, corsHeaders)
  setHeader(event, 'Vary', 'Origin')

  if (event.method === 'OPTIONS') {
    return sendNoContent(event)
  }
})
