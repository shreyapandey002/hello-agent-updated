import tokens from '../design-language/tokens.json';

export const mailboxLayout = Object.fromEntries(tokens.layout.tokens.map(({ name, value }) => [name, parseInt(value, 10)]));

export const designInk = tokens.color.tokens.find(({ name }) => name === 'ink')!.value;

export function applyDesignTokens(theme: 'paper' | 'ink') {
  const root = document.documentElement;
  root.dataset.theme = theme;

  for (const group of [tokens.color, tokens.shadow]) {
    for (const { name, value } of group.tokens) {
      root.style.setProperty(`--${name}`, value[theme]);
    }
  }

  for (const group of [tokens.spacing, tokens.radius, tokens.border, tokens.layout]) {
    for (const { name, value } of group.tokens) {
      root.style.setProperty(`--${name}`, value);
    }
  }
  for (const group of tokens.type.groups) {
    const family = tokens.type.families[group.family as keyof typeof tokens.type.families];
    for (const style of group.styles) {
      root.style.setProperty(`--text-${style.name}`, `${style.fontWeight} ${style.fontSize}/${style.lineHeight} ${family}`);
    }
  }
}
