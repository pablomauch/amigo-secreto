# Amigo Secreto 🎁 — Guía de instalación (v1.1)

Toma unos 10 minutos y se hace **una sola vez, desde un computador**. Después todo se usa desde el teléfono.

## 1. Crear el Gmail dedicado
Creá una cuenta nueva, por ejemplo `amigosecreto.familia@gmail.com`. Desde ahí salen los correos y ahí se guardan los datos. **Nadie debería entrar a esta cuenta después.**

## 2. Crear el proyecto
1. Con esa cuenta abierta, entrá a **script.google.com** → **Nuevo proyecto**.
2. Arriba a la izquierda, cambiá el nombre "Proyecto sin título" por **Amigo Secreto**.

## 3. Pegar el código
1. Abrí `Amigo-Secreto-v1.0-Codigo.gs`, copiá todo y pegalo en **Código.gs** (reemplazando lo que hay). Guardá (Ctrl+S).
2. Tocá **+** al lado de "Archivos" → **HTML** → nombre: **Index** (exactamente así, con I mayúscula). Borrá lo que trae, pegá todo `Amigo-Secreto-v1.0-Index.html` y guardá.

## 4. Autorizar permisos
1. Arriba, en el selector de funciones, elegí **autorizar** → **Ejecutar**.
2. Google va a pedir permisos (Gmail, Drive y conexión externa). Aparece "Google no verificó esta app": es normal en apps personales. Tocá **Configuración avanzada** → **Ir a Amigo Secreto (no seguro)** → **Permitir**.

## 5. Publicar
1. **Implementar** → **Nueva implementación** → engranaje ⚙️ → **Aplicación web**.
2. **Ejecutar como:** Yo. **Quién tiene acceso:** Cualquier persona.
3. **Implementar** → copiá la **URL de la aplicación web** (termina en `/exec`).

## 6. Conectar la app de GitHub
1. En el teléfono, abrí **https://pablomauch.github.io/amigo-secreto**
2. La primera vez te pide la **URL del motor**: pegá la URL `/exec` del paso 5 → **Conectar**.
3. Te pide **crear un PIN** de administrador.
4. Agregala a la pantalla de inicio: iPhone → Safari → Compartir → "Agregar a pantalla de inicio". Android → Chrome → ⋮ → "Agregar a la pantalla principal".

## Pasarle el control a otra persona
En **Ajustes → Copiar link de administrador** sale un link que ya trae el motor conectado. Mandaselo junto con el PIN. Puede entrar desde su teléfono al mismo tiempo que vos. Si después cambia el PIN (Ajustes), vos quedás afuera automáticamente.

## Probar sin arruinar nada
- Usá **Enviar prueba** (pestaña Sorteo): manda un correo con nombres inventados.
- Si querés probar un sorteo real, cargá participantes de prueba con correos tuyos, sorteá, y después tocá **Reiniciar sorteo** y eliminá a esos participantes.

## Si cambiás el código más adelante
Implementar → **Administrar implementaciones** → lápiz ✏️ → Versión: **Nueva versión** → Implementar. Así la URL sigue siendo la misma.

## Bueno saber
- Gmail permite hasta 100 correos por día desde esta cuenta.
- Los resultados se guardan codificados en Drive de la cuenta dedicada; el panel nunca los muestra. Las copias de los correos enviados se mandan a la papelera automáticamente.
- El primer correo puede caer en Spam o Promociones: avisá por WhatsApp que revisen ahí.
