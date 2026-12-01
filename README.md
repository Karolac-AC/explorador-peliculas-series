# Explorador de películas y series

Proyecto final de **Programación web, Unidades 3 y 4**.

La aplicación permite explorar un catálogo de películas y series utilizando **React**, componentes, manejo de estado y renderizado dinámico.

## Objetivo

Desarrollar una aplicación web interactiva que permita consultar, buscar, filtrar y guardar como favoritos películas y series.

## Requisitos funcionales

- Mostrar un catálogo de al menos 20 películas o series mediante un arreglo de objetos.
- Mostrar cada elemento en una tarjeta con imagen, título y género.
- Buscar contenido por título.
- Filtrar por género.
- Filtrar por tipo: película o serie.
- Mostrar información detallada: sinopsis, año, duración o temporadas.
- Marcar y desmarcar contenido como favorito.
- Mostrar una sección especial con los favoritos.
- Diseñar una interfaz sencilla y adaptable a diferentes pantallas.

El catálogo, las cuentas, las sesiones, los favoritos y las compras se guardan en PostgreSQL mediante un backend propio de Express. Las carátulas son archivos locales. Los avances opcionales de YouTube requieren internet.

## Tecnología

- React
- Vite
- JavaScript
- CSS
- Node.js y Express
- PostgreSQL
- bcrypt para contraseñas y cookies HttpOnly para sesiones

## Organización del equipo

### Karol - Lógica y React
Responsable principalmente de:
- Configuración inicial.
- Datos del catálogo.
- Estado y eventos.
- Búsqueda.
- Filtros.
- Detalles.
- Favoritos.
- Integración de componentes.

### Nickte - Diseño/UI
Responsable principalmente de:
- Diseño general de la interfaz.
- Header.
- Tarjetas.
- Buscador y filtros visuales.
- Vista visual de detalles.
- Vista visual de favoritos.
- CSS.
- Diseño adaptable.

## Flujo de ramas

- `main`: versión estable.
- `develop`: integración del trabajo.
- `feature/logica-react`: trabajo de lógica y funcionalidad.
- `feature/diseno-ui`: trabajo de interfaz y estilos.

Los cambios de las ramas `feature/*` deberán integrarse primero en `develop`. Cuando la aplicación esté estable, `develop` se integrará en `main`.

## Componentes

Los componentes de la interfaz están en `src/App.jsx`.

- `App` coordina la portada, el menú, la búsqueda, los filtros, los detalles y la lista de favoritos. Usa el estado de React para actualizar la interfaz en respuesta a las acciones del usuario.
- `CatalogRow` organiza los títulos en filas con desplazamiento horizontal. `RevealCard` anima la entrada de cada tarjeta al aparecer en pantalla.
- `MoviePoster` muestra la carátula y ofrece una alternativa si la imagen falla. `TrailerPoster` añade la vista previa del tráiler.
- `NavigationIcon` muestra los íconos de Explorar y Favoritos.

Los 20 títulos iniciales están en `database/seed.sql` y las carátulas en `public/images`. `src/api.js` comunica React con Express y `AccountPanel` muestra registro, inicio de sesión e historial.

## Instalación y ejecución

Consulta [las instrucciones completas](docs/instalacion.md) para preparar PostgreSQL,
configurar .env, ejecutar la aplicación y revisar las rutas HTTP.

En la computadora de Karol, con la conexión ya preparada:

```bash
npm ci
npm run db:start
npm run db:setup
npm run build
npm start
```

Abre http://localhost:3001. Para desarrollo usa `npm run server:dev` y
`npm run dev` en terminales separadas.

La aplicación permite registrar cuentas, iniciar sesión, guardar favoritos por usuario,
comprar títulos de forma simulada y consultar el historial. Los precios de ejemplo
son $49.90 MXN por película y $99.90 MXN por serie.

El [diagrama de la base](docs/diagrama.svg) muestra las tablas y sus relaciones.
El [script de creación](database/create.sql) incluye las tablas y el catálogo inicial
mediante los archivos schema.sql y seed.sql de la misma carpeta.

## Forma de trabajo

1. Tomar una issue.
2. Trabajarla en la rama correspondiente.
3. Realizar commits claros.
4. Subir los cambios.
5. Crear un Pull Request hacia `develop`.
6. Revisar e integrar los cambios.
7. Al finalizar el proyecto, integrar `develop` en `main`.
