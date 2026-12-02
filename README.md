# Módulo de Reservas — Bistró Urbano

Aplicación web para gestionar las reservas de un restaurante. Interfaz de una sola página construida con HTML, CSS y JavaScript puro, sin frameworks ni backend.

## Funcionalidades

- **Listado de reservas** con buscador por cliente/teléfono y filtro por estado.
- **Panel de estadísticas** (reservas totales y por estado).
- **Alta y edición** de reservas con validación de formulario.
- **Vista de detalle** con opciones de editar y eliminar.
- **Modal de confirmación** antes de borrar.
- **Persistencia en `localStorage`**, con datos de demostración y botón para restablecerlos.

## Estructura

```
.
├── index.html   # Marcado y vistas de la aplicación
├── styles.css   # Estilos y diseño responsive
└── app.js       # Lógica: estado, renderizado, validación y persistencia
```

## Cómo ejecutar

No requiere instalación ni build. Abre `index.html` en el navegador, o sirve la carpeta con cualquier servidor estático:

```bash
python -m http.server 8000
```

Luego visita <http://localhost:8000>.

## Demo

Publicado con GitHub Pages: <https://fernando2025-creator.github.io/Modulo-reservas/>

## Tecnologías

- HTML5
- CSS3
- JavaScript (ES6+)
- Web Storage API (`localStorage`)
