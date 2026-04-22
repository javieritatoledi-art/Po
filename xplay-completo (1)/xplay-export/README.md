# XPlay — Plataforma de streaming completa

Tres componentes integrados:

- **frontend/** — App React (cliente XPlay tipo Netflix). Muestra TMDB + películas de tu servidor.
- **server/** — Backend Node + Express + MongoDB (películas, vendedores, uploads).
- **admin/** — Panel Admin en HTML/CSS/JS puro (login, sube películas y gestiona vendedores).
- **firestore.rules** — Reglas Firestore para los perfiles de usuario.

## Cómo se conecta todo

```
  ┌─────────────┐     subir película     ┌──────────────┐
  │ Admin (HTML)│ ─────────────────────▶ │ server (Node)│
  └─────────────┘                        │  MongoDB     │
                                         │  /uploads    │
                                         └──────┬───────┘
                                                │ GET /api/movies
                                                ▼
                                         ┌──────────────┐
                                         │ Frontend XPlay│  ← usuario ve "En XPlay"
                                         └──────────────┘
```

---

## 1) Firestore (perfiles de usuario)

1. Firebase Console → Firestore Database → Crear (modo producción).
2. Pestaña **Rules** → pega `firestore.rules` → **Publish**.
3. Authentication → Sign-in method → habilita **Email/Password**.

## 2) Backend

```bash
cd server
cp .env.example .env       # edita ADMIN_EMAIL, ADMIN_PASSWORD, JWT_SECRET, MONGODB_URI, PUBLIC_BASE_URL
npm install
npm run dev
```
Backend en http://localhost:3000

## 3) Admin

```bash
cd admin
npx serve .                # o python3 -m http.server 5500
```
Abre el panel → ingresa **URL del servidor** + email/password admin → sube películas.

## 4) Frontend XPlay

```bash
cd frontend
npm install
npm run dev
```
Abre http://localhost:8080 → regístrate → crea perfil → en el navbar pulsa el icono de **servidor** (🖥️) → introduce la URL de tu backend (la misma que pusiste en el admin).

Las películas que subas desde el panel admin aparecerán automáticamente en la sección **"En XPlay"** del cliente.

---

## Endpoints backend

| Método | Ruta | Auth | Descripción |
|---|---|---|---|
| POST | `/api/auth/login` | – | Login admin → JWT |
| GET  | `/api/movies` | – | Lista pública de películas |
| GET  | `/api/movies/:id` | – | Detalle |
| POST | `/api/movies` | admin | Subir video + póster (multipart) |
| DELETE | `/api/movies/:id` | admin | Eliminar |
| GET  | `/api/vendors` | admin | Listar vendedores |
| POST | `/api/vendors` | admin | Crear |
| PUT  | `/api/vendors/:id` | admin | Actualizar |
| DELETE | `/api/vendors/:id` | admin | Eliminar |

Archivos servidos en `/uploads/movies/...` y `/uploads/images/...`.

## Despliegue VPS (Ubuntu)

```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs mongodb nginx
sudo npm i -g pm2

cd /var/www/xplay/server
npm install --omit=dev
pm2 start server.js --name xplay
pm2 save && pm2 startup

# Nginx proxy
sudo tee /etc/nginx/sites-available/xplay <<'NGINX'
server {
  listen 80;
  server_name tu-dominio.com;
  client_max_body_size 2048M;
  location /uploads/ { proxy_pass http://127.0.0.1:3000; }
  location /api/     { proxy_pass http://127.0.0.1:3000; }
  root /var/www/xplay/admin;
  index index.html;
  location / { try_files $uri /index.html; }
}
NGINX
sudo ln -s /etc/nginx/sites-available/xplay /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d tu-dominio.com   # HTTPS
```

Luego en el frontend XPlay configura el servidor con `https://tu-dominio.com`.

## Seguridad
- Cambia `JWT_SECRET` y `ADMIN_PASSWORD` antes de desplegar.
- `.env` no se sube a Git.
- La config Firebase Web es publicable; las reglas Firestore son las que protegen los datos.
