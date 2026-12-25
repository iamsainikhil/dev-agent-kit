// @ts-check
import { defineEcConfig } from '@astrojs/starlight/expressive-code';

const PALETTES = {
  light: {
    text: '#24211d',
    muted: '#6b6459',
    terracotta: '#b03a1a',
    amber: '#9a4a00',
    green: '#0f7038',
    plum: '#8b2a86',
    crimson: '#b01648',
  },
  dark: {
    text: '#f3efe6',
    muted: '#a89f91',
    terracotta: '#ff8f6b',
    amber: '#f5c564',
    green: '#8edb9b',
    plum: '#e2a0e8',
    crimson: '#ff7a9a',
  },
};

/**
 * Replaces the token colors of Starlight's default themes, which rely on blue and, in light mode,
 * give shell commands, arguments, and flags the same color.
 * @type {[scope: string[], color: keyof typeof PALETTES.light, fontStyle?: string][]}
 */
const TOKENS = [
  [['comment', 'punctuation.definition.comment', 'markup.quote'], 'muted', 'italic'],
  [['string.unquoted', 'markup.inserted'], 'green'],
  [['string', 'markup.inline.raw', 'constant.numeric', 'entity.other.attribute-name', 'support.constant'], 'amber'],
  [['entity.name.function', 'entity.name.command', 'support.function'], 'terracotta', 'bold'],
  [['entity.name.section', 'punctuation.definition.heading'], 'terracotta', 'bold'],
  [['entity.name.tag', 'support.type.property-name', 'entity.name.type', 'support.class'], 'terracotta'],
  [['constant.other.option', 'variable', 'punctuation.definition.variable', 'constant.language'], 'plum'],
  [['string.other.link', 'markup.underline.link'], 'plum'],
  [['keyword', 'storage', 'constant.character.escape', 'punctuation.definition.subshell'], 'crimson'],
  [['punctuation.definition.list.begin.markdown', 'markup.deleted', 'invalid'], 'crimson'],
  [['punctuation.definition.table', 'punctuation.separator.table'], 'muted'],
  [['markup.bold'], 'text', 'bold'],
  [['markup.italic'], 'text', 'italic'],
];

export default defineEcConfig({
  customizeTheme(theme) {
    const palette = PALETTES[theme.type];
    theme.fg = palette.text;
    theme.colors['editor.foreground'] = palette.text;
    theme.settings = [
      { settings: { foreground: palette.text } },
      ...TOKENS.map(([scope, color, fontStyle]) => ({
        scope,
        settings: { foreground: palette[color], fontStyle },
      })),
    ];
  },
});
