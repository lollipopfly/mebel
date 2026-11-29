import antfu from '@antfu/eslint-config'

export default antfu({
  astro: true,
  vue: true,
  typescript: true,
  ignores: ['dist/**', '.astro/**'],
  rules: {
    'vue/block-order': ['error', { order: ['template', 'script', 'style'] }],
    'style/padding-line-between-statements': [
      'error',
      { blankLine: 'always', prev: ['const', 'let', 'var'], next: '*' },
      { blankLine: 'any', prev: ['const', 'let', 'var'], next: ['const', 'let', 'var'] },
      { blankLine: 'always', prev: 'function', next: '*' },
      { blankLine: 'always', prev: 'multiline-expression', next: '*' },
      { blankLine: 'always', prev: '*', next: 'return' },
    ],
  },
})
