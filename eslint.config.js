import tseslint from 'typescript-eslint'
import pluginVue from 'eslint-plugin-vue'

export default tseslint.config(
  { ignores: ['dist', 'android', 'node_modules'] },
  ...tseslint.configs.recommended,
  ...pluginVue.configs['flat/recommended'],
  {
    files: ['**/*.vue'],
    languageOptions: { parserOptions: { parser: tseslint.parser } },
  },
  {
    rules: {
      'vue/multi-word-component-names': 'off',
      // Le code.html de Stitch utilise des <select> natifs : interdits ici, utiliser SelecteurFeuille.
      'vue/no-restricted-syntax': [
        'error',
        {
          selector: "VElement[name='select']",
          message: "N'utilisez pas de <select> natif, utilisez SelecteurFeuille.",
        },
      ],
    },
  },
)
