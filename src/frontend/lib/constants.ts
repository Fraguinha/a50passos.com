export const API_ENDPOINTS = {
  AUTH_STATUS: "/api/auth/status",
  LOGIN: "/api/auth/login",
  LOGOUT: "/api/auth/logout",
  META: "/api/meta",
  HOUSES: "/api/houses",
  IMAGES: "/api/images",
};

export const SITE = {
  name: "a50passos",
  email: "geral@a50passos.com",
  emailHref: "mailto:geral@a50passos.com?subject=Arrendamento",
  phone: "912333314",
  phoneHref: "tel:+351912333314",
  whatsapp: "https://wa.me/351912333314",
  linkedin: "https://www.linkedin.com/company/a50passos/",
  author: "https://fraguinha.com",
  livinvicta: "https://livinvicta.com",
  galaxia: "https://www.facebook.com/galaxiainvestimentos/",
  mapsKey: "AIzaSyCqjz4i7Y9I0CW2QWNmshmA7JFseTzzkgg",
};

export const LOGO = "/images/logo/50passos.jpg";

export const PAGINATION = 5;

export const PAGINATION_MOBILE = 3;

export const NEW_HOUSE_MS = 1000 * 60 * 60 * 24 * 5;

export const ROOM = 1;

export const APARTMENT = 2;

export const FEATURES = [
  { key: "suite", label: "Suite" },
  { key: "elevator", label: "Elevador" },
  { key: "dinningroom", label: "Sala de jantar" },
  { key: "balcony", label: "Varanda" },
  { key: "gardin", label: "Terraço" },
] as const;
