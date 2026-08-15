export function postgresConnectionString(
  databaseUrl: string,
  options: { ssl: boolean; rejectUnauthorized: boolean },
): string {
  const parsed = new URL(databaseUrl)
  parsed.searchParams.delete('uselibpqcompat')
  if (!options.ssl) {
    parsed.searchParams.delete('sslmode')
    return parsed.toString()
  }
  if (options.rejectUnauthorized) {
    parsed.searchParams.set('sslmode', 'verify-full')
    return parsed.toString()
  }
  parsed.searchParams.set('sslmode', 'require')
  parsed.searchParams.set('uselibpqcompat', 'true')
  return parsed.toString()
}
