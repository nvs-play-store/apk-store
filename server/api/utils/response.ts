/**
 * Erreur HTTP simple portant un statusCode, reconnue par Nitro/h3
 * pour construire la réponse d'erreur.
 */
export function httpError(statusCode: number, message: string): Error & { statusCode: number } {
  const err = new Error(message) as Error & { statusCode: number };
  err.statusCode = statusCode;
  return err;
}
