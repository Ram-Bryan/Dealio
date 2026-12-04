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
      // Les composants Ionic utilisent l'attribut natif `slot` des Web Components,
      // pas les slots obsolètes de Vue.
      'vue/no-deprecated-slot-attribute': 'off',
    },
  },
)
