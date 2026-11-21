// The carnet stores a calendar day, while native pickers exchange local Date objects.
export function toWorkDate(date: Date): string {
  const year = String(date.getFullYear()).padStart(4, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function toPickerDate(day: string): Date {
  return new Date(`${day}T12:00:00`);
}
