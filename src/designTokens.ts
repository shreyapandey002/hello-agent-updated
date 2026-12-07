import tokens from '../design-language/tokens.json';

export const mailboxLayout = Object.fromEntries(tokens.layout.tokens.map(({ name, value }) => [name, parseInt(value, 10)]));

export const designInk = tokens.color.tokens.find(({ name }) => name === 'ink')!.value;
