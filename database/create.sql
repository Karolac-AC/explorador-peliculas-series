-- Ejecutar una vez con psql desde cualquier carpeta.
-- El usuario de conexión necesita permiso para crear bases de datos.
CREATE DATABASE nowmovie ENCODING 'UTF8';
\connect nowmovie
\ir schema.sql
\ir seed.sql
