# Amigo Secreto 🎁 — Guía de instalación (v1.2)

Se hace **una sola vez, desde un computador**, y toma unos 10 minutos. Después todo se usa desde el teléfono en **https://pablomauch.github.io/amigo-secreto**

Quien haga esta instalación pone su cuenta de Google: **los correos salen de su Gmail** (con el nombre "Amigo Secreto 🎅") y los datos quedan en su Drive.

## 1. Crear el proyecto
1. Con tu cuenta de Google abierta, entrá a **script.google.com** → **Nuevo proyecto**.
2. Arriba a la izquierda, cambiá "Proyecto sin título" por **Amigo Secreto**.

## 2. Pegar el código
1. Abrí `src/Code.gs` del repositorio, copiá todo y pegalo en **Código.gs** (reemplazando lo que hay). Guardá (Ctrl+S).
2. Tocá **+** al lado de "Archivos" → **HTML** → nombre: **Index** (con I mayúscula). Borrá lo que trae, pegá todo `src/Index.html` y guardá.

## 3. Activar el borrado de "Enviados" (importante)
Así los correos del sorteo no te quedan en "Enviados" y no podés ver los resultados sin querer.
1. En el menú de la izquierda, al lado de **Servicios**, tocá **+**.
2. Elegí **Gmail API** → **Agregar**.

## 4. Autorizar permisos
1. Arriba, en el selector de funciones, elegí **autorizar** → **Ejecutar**.
2. Google pide permisos (Gmail, Drive y conexión externa). Aparece "Google no verificó esta app": es normal en apps personales. Tocá **Configuración avanzada** → **Ir a Amigo Secreto (no seguro)** → **Permitir**.
3. Abajo debería decir: *"Borrado definitivo de Enviados: ACTIVADO"*.

## 5. Publicar
1. **Implementar** → **Nueva implementación** → engranaje ⚙️ → **Aplicación web**.
2. **Ejecutar como:** Yo. **Quién tiene acceso:** Cualquier persona.
3. **Implementar** → copiá la **URL de la aplicación web** (termina en `/exec`).

## 6. Conectar la app en el teléfono
1. Abrí **https://pablomauch.github.io/amigo-secreto**
2. La primera vez pide la **URL del motor**: pegá la URL `/exec` → **Conectar**.
3. Creá un **PIN** de administrador.
4. Agregala a la pantalla de inicio: iPhone → Safari → Compartir → "Agregar a pantalla de inicio". Android → Chrome → ⋮ → "Agregar a la pantalla principal".

## Pasarle el control a otra persona
En **Ajustes → Copiar link de administrador** sale un link que ya trae el motor conectado. Mandaselo junto con el PIN. Si cambia el PIN, quedás afuera.

Si preferís que los correos salgan del Gmail de esa otra persona, que haga ella esta instalación con su cuenta.

## Probar sin arruinar nada
- **Enviar prueba** (pestaña Sorteo): manda un correo con nombres inventados.
- Para probar un sorteo real: cargá participantes de prueba con correos tuyos, sorteá, después **Reiniciar sorteo** y eliminalos.

## Si cambiás el código más adelante
Implementar → **Administrar implementaciones** → lápiz ✏️ → Versión: **Nueva versión** → Implementar. La URL sigue siendo la misma.

## Bueno saber
- Gmail permite hasta 100 correos por día con este sistema.
- Si participás, tu propio resultado te llega a tu bandeja como a todos (ese no se borra).
- Los resultados se guardan codificados en una carpeta "Amigo Secreto - no tocar" de tu Drive. El panel nunca los muestra. No la abras ni la borres hasta después de Navidad.
- El primer correo puede caer en Spam o Promociones: avisá por WhatsApp que revisen ahí.
