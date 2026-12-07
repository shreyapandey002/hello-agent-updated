import { useTheme } from '../../ThemeContext';

export function MailboxLogo({ mark = false, compact = false }: { mark?: boolean; compact?: boolean }) {
  const { theme } = useTheme();
  const shape = mark ? 'mark' : 'lockup';
  const variant = theme === 'dark' ? '-paper' : '';

  return (
    <img
      className={mark ? `mb-brand-mark${compact ? ' mb-compact-lockup' : ''}` : 'mb-brand-lockup'}
      src={`/static/branding/helloagent-${shape}${variant}.svg`}
      alt="Hello Agent"
    />
  );
}
