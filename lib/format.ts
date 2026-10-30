export const formatCurrency = (value: number | null | undefined) =>
  `R$ ${(value ?? 0).toFixed(2).replace('.', ',')}`;

export const formatDurationMinutes = (totalMinutes: number) => {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  if (h === 0) return `${m}min`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}min`;
};

const pad = (n: number) => String(n).padStart(2, '0');

export const formatClock = (date: Date, withSeconds = false) =>
  `${pad(date.getHours())}:${pad(date.getMinutes())}${withSeconds ? `:${pad(date.getSeconds())}` : ''}`;

export const formatDateBR = (date: Date) =>
  `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}`;

// Placas no padrão antigo (AAA-1234) ou Mercosul (AAA-1B34)
export const isValidPlate = (plate: string) => /^[A-Z]{3}-?\d[A-Z0-9]\d{2}$/.test(plate);
