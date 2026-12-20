# sanhome

Herramientas web para casa. La primera: **de foto de mueble a dibujo de líneas**. Todo se procesa en el
navegador; la foto no sale del dispositivo.

## Desarrollo

```sh
npm install
npm run dev        # http://localhost:5173/
npm test           # algoritmos (Vitest)
npm run lint && npm run typecheck && npm run build
```

Requiere Node 24 (`.nvmrc`).

## Estructura

```
src/
  app/                  shell de la aplicación (aquí entrará el router con la segunda herramienta)
  styles/global.css     tokens de diseño comunes
  features/lineart/
    domain/             núcleo puro: gris, Gauss, Canny, diferencia de gaussianas, motas, grosor
    worker/             Web Worker: decodifica la foto y traza fuera del hilo principal
    photo/              foto de ejemplo y nombres de fichero
    ui/                 componentes React y el hook que habla con el worker
```

Cada herramienta nueva va en su propia carpeta `src/features/<herramienta>/` con la misma división.

## Despliegue

Pendiente: se publicará como add-on de Home Assistant, igual que `sanplan`. De momento solo local.
