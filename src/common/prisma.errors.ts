/**
 * Checks whether an unknown caught value is a Prisma error with the given code.
 *
 * Usage:
 *   if (isPrismaError(error, 'P2002')) { ... }
 */
export function isPrismaError(
  error: unknown,
  code: string,
): error is Error & { code: string } {
  return (
    error instanceof Error &&
    'code' in error &&
    (error as { code: string }).code === code
  );
}
