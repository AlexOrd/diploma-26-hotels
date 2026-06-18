// Централізоване зчитування змінних середовища.
export const env = {
  port: Number(process.env.API_PORT || 4000),
  db: {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 5432),
    name: process.env.DB_NAME || 'grandstay',
    user: process.env.DB_USER || 'grandstay',
    pass: process.env.DB_PASS || 'grandstay',
  },
  jwtSecret: process.env.JWT_SECRET || 'dev-only-insecure-secret',
  jwtExpires: process.env.JWT_EXPIRES || '24h',
  admin: {
    email: process.env.ADMIN_EMAIL || 'reception@grandstay.local',
    pass: process.env.ADMIN_PASSWORD || 'admin123',
    name: process.env.ADMIN_NAME || 'Адміністратор рецепції',
  },
};
