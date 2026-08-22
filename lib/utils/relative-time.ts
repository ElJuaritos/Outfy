/** Formatea una fecha ISO como tiempo relativo en español. */
export function formatRelativeTimeEs(isoDate: string, now = new Date()): string {
  const date = new Date(isoDate);
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays <= 0) return "Hoy";
  if (diffDays === 1) return "Ayer";
  if (diffDays < 7) return `Hace ${diffDays} días`;
  if (diffDays < 30) {
    const weeks = Math.floor(diffDays / 7);
    return weeks === 1 ? "Hace 1 semana" : `Hace ${weeks} semanas`;
  }

  const months = Math.floor(diffDays / 30);
  return months === 1 ? "Hace 1 mes" : `Hace ${months} meses`;
}
