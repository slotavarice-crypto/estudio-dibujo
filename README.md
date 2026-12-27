# Estudio de dibujo

- `EstudioDeDibujo.apk`: la app para Android 8 o más nuevo. Se instala una sola vez.
- `app/`: la versión que la app baja sola (`index.html` y `version.json`).
- `fuente/` y `android/`: con esto se arma todo.

La app funciona sin internet y no envía datos: solo lee `app/` de este repositorio para saber si hay versión nueva. Los dibujos se quedan en el teléfono.
