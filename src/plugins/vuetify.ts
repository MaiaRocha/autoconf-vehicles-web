import 'vuetify/styles'
import '@mdi/font/css/materialdesignicons.css'
import { createVuetify, type ThemeDefinition } from 'vuetify'

const autoconfLight: ThemeDefinition = {
  dark: false,
  colors: {
    primary: '#347FDB',
    secondary: '#7FA6D5',
    accent: '#FFB52B',
    background: '#F5F7FA',
    surface: '#FFFFFF',
    'surface-variant': '#EEF2F6',
    'on-background': '#25272A',
    'on-surface': '#25272A',
    'on-surface-variant': '#707782',
    success: '#2E7D32',
    warning: '#ED6C02',
    error: '#D32F2F',
    info: '#0288D1',
  },
  variables: {
    'border-color': '#E5E9EF',
    'border-opacity': 1,
  },
}

export default createVuetify({
  theme: {
    defaultTheme: 'autoconfLight',
    themes: {
      autoconfLight,
    },
  },
  defaults: {
    VCard: {
      rounded: 'lg',
    },
  },
})
