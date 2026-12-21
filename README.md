# Amigo Secreto 🎁 — v1.2

👉 **App:** https://pablomauch.github.io/amigo-secreto

App web para organizar el amigo secreto familiar desde el teléfono.

- El administrador carga participantes y sus wishlists (link, foto, precio, "lo que más quiere").
- Reglas: "no se sortea con…" (parejas), asignaciones fijas y participantes gestionados por otra persona (su resultado le llega a quien compra por ellos).
- **Sortear y enviar**: a cada uno le llega un correo con su amigo secreto y la wishlist. El panel nunca muestra los resultados.
- Botones de WhatsApp para avisar "revisá tu correo" (sin revelar nada).

La página vive en GitHub Pages (`index.html`) y se conecta a un **motor en Google Apps Script** instalado en la cuenta de Google de quien organiza: los correos salen de su Gmail (y se borran de sus Enviados) y los datos quedan en su Drive.

## Archivos
| Archivo | Va en Apps Script como |
|---|---|
| `src/Code.gs` | `Código.gs` |
| `src/Index.html` | `Index` (archivo HTML, opcional: la misma app servida por Google) |
| `index.html` | — (es la app de GitHub Pages) |

## Instalación
Ver [docs/GUIA-INSTALACION.md](docs/GUIA-INSTALACION.md).

<img src="docs/captura-participantes.png" width="280"> <img src="docs/captura-participante.png" width="280">
