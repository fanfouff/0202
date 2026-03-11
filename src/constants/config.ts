export const BASE_URL = "http://192.168.1.47:3000";
export const WS_URL = "ws://192.168.1.47:3000/ws";

export const COOKIE_AUTH = "forever_auth";
export const COOKIE_USER = "forever_user";

export const STORAGE_KEYS = {
  COOKIE_STRING: "forever:cookies",
  USER_PROFILE: "forever:user",
  PARTNER_PROFILE: "forever:partner",
  LOVE_START_DATE: "forever:loveDate",
  NEXT_MEET_DATE: "forever:meetDate",
} as const;

export const QUICK_WEBAPP_URL = BASE_URL;
export const QUICK_WEBVIEW_MODE = true;
