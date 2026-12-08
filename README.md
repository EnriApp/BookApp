# BookApp

Aplicación web para la gestión de libros, desarrollada con Node.js, Express, Handlebars y Sequelize utilizando SQLite como base de datos.

## Tecnologías utilizadas

- Node.js 24
- Express 4.21.2
- Express Handlebars 8.0.3
- Sequelize 6.37.7
- SQLite 5.1.7
- ESLint 10.16.0
- Docker y Docker Compose
- GitHub Actions

## Requisitos

- Node.js 24 o superior.
- npm.
- Git.

Para ejecutar la aplicación con contenedores:
- Docker.
- Docker Compose.

## Instalación

Clonar el repositorio:

```bash
git clone https://github.com/EnriApp/BookApp.git
```

Entrar al proyecto:

```bash
cd BookApp
```

Instalar las dependencias:

```bash
npm ci
```

## Ejecución

Iniciar en modo producción:

```bash
npm start
```

Iniciar en modo desarrollo:

```bash
npm run dev
```

La aplicación utiliza el puerto `6070` de forma predeterminada.

Abrir en el navegador:

```text
http://localhost:6070
```

El puerto puede modificarse mediante la variable de entorno `PORT`.

## Módulos de la aplicación

BookApp dispone de las siguientes rutas principales:

| Módulo | Ruta |
|---|---|
| Inicio | `/` |
| Libros | `/books` |
| Categorías | `/categories` |
| Autores | `/authors` |
| Editoriales | `/publishers` |

## Monitoreo

La aplicación dispone de dos endpoints para supervisar su funcionamiento.

**Estado de la aplicación y base de datos:**

```text
GET /health
```

**Métricas de funcionamiento:**

```text
GET /metrics
```

Las métricas incluyen tiempo de actividad, solicitudes HTTP y consumo de memoria.

También se registran las solicitudes y los errores del servidor mediante logs.

## Pruebas y análisis de código

Verificar sintaxis:

```bash
npm run check
```

Ejecutar pruebas:

```bash
npm test
```

Analizar el código:

```bash
npm run lint
```

## Docker

Construir la imagen:

```bash
docker build -t bookapp:1.0 .
```

Ejecutar con Docker Compose:

```bash
docker compose up -d
```

Consultar el estado:

```bash
docker compose ps
```

Consultar los registros:

```bash
docker compose logs -f
```

Detener los servicios:

```bash
docker compose down
```

La base de datos utiliza el volumen persistente `bookapp-data`, montado en `/app/database`, para conservar los datos al recrear el contenedor.

**Importante:** no utilizar `docker compose down -v` si se desea conservar la base de datos.

## Integración continua (CI)

El proyecto dispone de un flujo de GitHub Actions ubicado en:

```text
.github/workflows/ci.yml
```

El proceso de integración continua ejecuta la instalación de dependencias, la verificación de sintaxis, el análisis estático y las pruebas automatizadas.

## Estructura del proyecto

```text
BookApp/
├── .github/
│   └── workflows/
│       └── ci.yml
├── config/
├── controllers/
├── database/
├── models/
├── public/
├── routes/
├── tests/
├── views/
├── .dockerignore
├── Dockerfile
├── compose.yaml
├── app.js
├── server.js
├── package.json
└── package-lock.json
```

## Licencia

ISC
