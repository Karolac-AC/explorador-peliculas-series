# Now Movie — Instalación y rutas HTTP

Aplicación de React y Vite conectada a un servidor propio de Node.js y Express.
PostgreSQL guarda el catálogo, las cuentas, las sesiones, los favoritos y las compras.
El navegador se comunica con Express mediante fetch. Express ejecuta consultas SQL
parametrizadas y protege las contraseñas mediante bcrypt.

## Ejecutar en la computadora de Karol

Abre PowerShell en la carpeta del proyecto y ejecuta estos comandos.
La conexión privada ya está configurada en .env.

```powershell
cd "C:\Users\ahudi\explorador-peliculas-series"
npm ci
npm run db:start
npm run db:setup
npm run build
npm start
```

Abre http://localhost:3001. La terminal de npm start debe permanecer abierta.
Para detener la aplicación pulsa Ctrl+C. Después puedes detener la base con
`npm run db:stop`. Los datos permanecen guardados.

## Configurar otra computadora

1. Instala Node.js 22 o superior y PostgreSQL 16 o superior.
2. Descarga el proyecto y ejecuta `npm ci`.
3. Con el servicio de PostgreSQL iniciado, ejecuta el script desde la carpeta del proyecto.
   psql solicitará la contraseña del usuario de PostgreSQL.

```powershell
psql -h 127.0.0.1 -p 5432 -U postgres -d postgres -f database/create.sql
Copy-Item .env.example .env
```

4. Edita DATABASE_URL en .env con el usuario, contraseña y puerto reales.
   Si tu contraseña contiene caracteres reservados de URL, codifícalos para una URL.
   La base se llama nowmovie. El script create.sql crea esa base y sus tablas,
   y carga las veinte películas y series.
5. Ejecuta `npm run build` y `npm start`. Abre http://localhost:3001.

Si la base nowmovie ya existe, configura .env y usa `npm run db:setup`.
Ese comando crea las tablas que faltan y carga los títulos ausentes conservando
los usuarios y las compras existentes.

El clúster .pgdata, las credenciales y node_modules son archivos locales excluidos
de Git. Cada integrante configura su propia conexión. Para desarrollo, ejecuta
`npm run server:dev` y `npm run dev` en dos terminales. Vite envía /api a Express.
Los comandos db:start y db:stop sirven para el clúster local de Karol en el puerto
5433. En otra computadora usa el servicio habitual de PostgreSQL.

## Rutas HTTP principales

Las rutas privadas requieren la cookie de sesión que entrega el servidor al entrar.
El servidor identifica al usuario a partir de esa sesión.

| Método | Ruta | Uso |
| --- | --- | --- |
| GET | /api/health | Comprobar conexión con PostgreSQL |
| POST | /api/auth/register | Crear cuenta con name, email y password |
| POST | /api/auth/login | Iniciar sesión con email y password |
| GET | /api/auth/me | Obtener la cuenta activa |
| POST | /api/auth/logout | Cerrar e invalidar la sesión |
| GET | /api/movies | Consultar catálogo, con search, genre y type opcionales |
| GET | /api/movies/:id | Obtener los detalles de un título |
| GET | /api/favorites | Obtener los IDs favoritos del usuario |
| PUT | /api/favorites/:id | Agregar favorito |
| DELETE | /api/favorites/:id | Quitar favorito |
| POST | /api/purchases | Comprar un título mediante movieId |
| GET | /api/purchases | Consultar historial de compras propio |

Los datos se envían en JSON. Las contraseñas requieren al menos 8 caracteres y
un máximo de 72 bytes. El correo debe ser válido y único. Una solicitud inválida
devuelve 400, una sesión ausente o vencida 401, un título ausente 404 y una compra
duplicada o correo existente 409.

## Compras y datos

Se implementó compra individual simulada. Los precios de demostración son
$49.90 MXN por película y $99.90 MXN por serie. El importe se obtiene de la base
en el servidor y se registra en centavos para conservar su valor exacto.
Cada título se compra una sola vez por usuario. La base garantiza esa condición
también con solicitudes simultáneas. Los favoritos y el historial pertenecen a
cada cuenta. La cookie es HttpOnly y SameSite Strict, y las sesiones expiran en siete días.

Los favoritos locales de la versión anterior se importan al iniciar sesión.
Los tráilers de YouTube requieren internet. El catálogo se consulta en PostgreSQL.

## Demostración

Registra una cuenta, busca Coco, filtra por Animación, abre sus detalles y márcala
como favorita. Pulsa Comprar título y confirma la compra simulada. Abre Mi cuenta
para mostrar el historial, cierra sesión y vuelve a entrar para comprobar persistencia.
Registra otra cuenta para comprobar que tiene favoritos e historial independientes.

## Entregables de la Parte I

- docs/diagrama.svg — tablas, atributos y relaciones.
- database/create.sql, schema.sql y seed.sql — creación y catálogo inicial.
- Este documento — instalación, configuración y rutas.

La Parte II del PDF corresponde al currículum digital y se realiza por separado.
