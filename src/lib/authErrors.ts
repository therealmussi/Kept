const ERROR_KEY_BY_MESSAGE: Array<[RegExp, string]> = [
  [/invalid login credentials/i, 'errors.invalidCredentials'],
  [/user already registered/i, 'errors.emailInUse'],
  [/email not confirmed/i, 'errors.emailNotConfirmed'],
  [/password should be at least/i, 'errors.weakPassword'],
  [/rate limit|too many requests/i, 'errors.rateLimited'],
  [/failed to fetch|network|fetch failed/i, 'errors.network'],
];

export function mapAuthError(message: string | undefined | null): string {
  if (!message) return 'errors.generic';
  for (const [pattern, key] of ERROR_KEY_BY_MESSAGE) {
    if (pattern.test(message)) return key;
  }
  return 'errors.generic';
}
