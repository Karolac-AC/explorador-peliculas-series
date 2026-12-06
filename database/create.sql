-- Ejecutar una vez con psql desde cualquier carpeta.
-- El usuario de conexión necesita permiso para crear bases de datos.
\set ON_ERROR_STOP on
CREATE DATABASE nowmovie ENCODING 'UTF8';
\connect nowmovie
\ir schema.sql
\ir seed.sql
