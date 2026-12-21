<img src="icons/icon-192.png" width="96" align="right">

# Amigo Secreto 🎁 — v2.11

👉 **App:** https://pablomauch.github.io/amigo-secreto

App para organizar el amigo secreto familiar desde el teléfono. No hay que instalar nada: es una sola página.

## Cómo funciona
1. **Quien abre la app en su teléfono es el administrador.** Carga a los participantes y sus wishlists (regalo, link, detalles, precio, ⭐ lo que más quiere), uno por uno o **pegando de una la lista que le mandaron por WhatsApp**.
2. **Reglas opcionales:** "no se sortea con…" (parejas), asignaciones fijas, y participantes cuyo sobre le llega a otra persona (ej. la abuela → un nieto que compra por ella).
3. **Sortear:** la app arma un **sobre cerrado** para cada uno. El admin no ve quién le tocó a quién.
4. **Mandar invitación:** copia un mensaje con el link del sobre. El admin lo pega en el WhatsApp de esa persona y lo marca como **enviado**.
5. Cada uno abre su link, toca el sobre y ve a quién le regala y su wishlist. 🎉

## Varios grupos
Arriba a la izquierda está **👥 Mis grupos**: ahí se crean y se cambian grupos (familia, trabajo, amigos…). Cada uno tiene sus propios participantes, wishlists y sorteo.

## Cambios después del sorteo
- **Agregar o quitar a alguien, o cambiar reglas:** la app vuelve a sortear sola (avisa antes). Hay que mandar todas las invitaciones de nuevo; el mensaje avisa que reemplaza al anterior.
- **Cambiar una wishlist, un nombre o los datos del evento:** no se re-sortea, pero todas las invitaciones ya mandadas quedan marcadas para **reenviar**.

## Actualizar la app
En **Ajustes**, deslizá hacia abajo desde arriba (o tocá "Buscar actualización"). Los datos no se pierden.

## Bueno saber
- Los datos se guardan solo en el teléfono de cada admin (nada en el repo), así que distintos admins nunca se mezclan. Para pasar un grupo a otro teléfono: Ajustes → Descargar respaldo / Cargar respaldo.
- En iPhone, Safari y el ícono de la pantalla de inicio guardan los datos por separado: usá siempre el mismo.
- El resultado viaja dentro del link (codificado). El secreto depende de que el admin no abra los sobres ajenos.
- Al abrir la app hay una intro de 5 segundos con música original (`music/intro.mp3`, compuesta y renderizada con `music/componer-intro.py`): suspenso y un estallido de alegría sincronizado con el título. Los teléfonos no dejan sonar una página sin tocarla, así que la intro empieza con "Tocá para empezar" y desde ahí corren juntas la animación y la música. Al abrir el sobre suena otra pieza (`music/sobre.mp3`, de `music/componer-sobre.py`): arpa mientras se abre, campanas y coro cuando aparece el nombre, y un vals de cajita musical.

<img src="docs/participantes.png" width="230"> <img src="docs/admin-invitaciones.png" width="230"> <img src="docs/sobre-cerrado.png" width="230"> <img src="docs/sobre-abierto.png" width="230">
