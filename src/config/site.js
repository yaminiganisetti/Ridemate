// Values that belong to whoever deploys the app. Set them in .env.local.
// Nothing here is invented: if a value is missing, the UI simply omits it.
const env = import.meta.env
const clean = (v) => (v || '').trim()

export const SITE = {
  name: 'RideMate',
  supportEmail: clean(env.VITE_SUPPORT_EMAIL),
  supportPhone: clean(env.VITE_SUPPORT_PHONE),
  social: {
    instagram: clean(env.VITE_SOCIAL_INSTAGRAM),
    facebook: clean(env.VITE_SOCIAL_FACEBOOK),
    x: clean(env.VITE_SOCIAL_X),
    youtube: clean(env.VITE_SOCIAL_YOUTUBE),
  },
}
