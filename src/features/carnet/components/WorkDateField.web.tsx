import { useTheme } from '@/shared/theme';

export function WorkDateField({
  value,
  onChange,
}: {
  value: string;
  onChange: (day: string) => void;
}) {
  const { colors, spacing, radius, fontSize, dark } = useTheme();
  return (
    <label
      lang="fr-CA"
      style={{
        display: 'grid',
        gap: spacing.sm,
        color: colors.textMuted,
        fontSize: fontSize.caption,
      }}>
      Date des travaux
      <input
        type="date"
        required
        value={value}
        style={{
          colorScheme: dark ? 'dark' : 'light',
          color: colors.text,
          background: colors.surface,
          padding: spacing.md,
          border: `1px solid ${colors.border}`,
          borderRadius: radius.md,
          fontSize: fontSize.body,
        }}
        onChange={(event) => onChange(event.currentTarget.value)}
      />
    </label>
  );
}
