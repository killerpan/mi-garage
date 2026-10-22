# Mi Garage

App para registrar tu colección de Hot Wheels y saber en la tienda si un auto ya lo tienes.
React Native + Expo, base de datos local en el teléfono (SQLite) e identificación por foto con Claude.

## 1. Crear el proyecto

Requisitos: Node 20 o superior y la app **Expo Go** instalada en tu teléfono.

```bash
npx create-expo-app@latest mi-garage
cd mi-garage
npm run reset-project        # deja la carpeta app/ limpia
```

Copia las carpetas `app/`, `components/` y `lib/` de este zip dentro del proyecto (reemplaza `app/`),
junto con `eas.json` y `.env.example`.

## 2. Instalar dependencias

```bash
npx expo install expo-camera expo-image-picker expo-image-manipulator expo-sqlite
```

`npx expo install` elige las versiones compatibles con tu SDK de Expo.

## 3. Permisos (app.json)

Dentro de `"expo"` en `app.json`, agrega a `"plugins"`:

```json
[
  "expo-router",
  "expo-sqlite",
  ["expo-camera", { "cameraPermission": "Mi Garage usa la cámara para escanear tus Hot Wheels." }],
  ["expo-image-picker", {
    "cameraPermission": "Mi Garage usa la cámara para fotografiar tus autos.",
    "photosPermission": "Mi Garage usa tus fotos para identificar autos."
  }]
]
```

Si ya tienes una lista de plugins, solo suma los que falten.

## 4. API key

```bash
cp .env.example .env
```

Pon tu key de console.anthropic.com en `.env`. Cada vez que cambies `.env`, reinicia `npx expo start`.

> La key queda dentro de la app. Está bien para una app personal instalada solo en tu teléfono,
> pero **no la publiques en las tiendas así**. Para eso, mueve la llamada a un backend
> (por ejemplo una Lambda) y que la app llame a tu backend.

## 5. Probar en tu teléfono

```bash
npx expo start
```

Escanea el QR con Expo Go (Android) o con la cámara (iPhone). Teléfono y computador en la misma red WiFi.

## 6. Instalarla de forma permanente

**Android (APK):**

```bash
npm i -g eas-cli
eas login
eas build -p android --profile preview
```

Descarga el APK del link que te entrega y ábrelo en el teléfono.

**iPhone:** hay dos caminos.

- Con un Mac y Xcode, gratis: conecta el iPhone por cable y corre `npx expo run:ios --device`.
  Con Apple ID gratuito la app caduca a los 7 días y hay que reinstalarla.
- Con Apple Developer Program (USD 99/año): `eas build -p ios --profile preview` e instalas
  por link, sin Mac y sin caducidad semanal.

## Estructura

```
app/
  _layout.tsx     navegación
  index.tsx       inicio: contador del garage y accesos
  scan.tsx        escáner de código de barras
  result.tsx      "¿lo tengo?" con veredicto grande
  add.tsx         formulario para agregar (se autocompleta con la foto)
  collection.tsx  lista con búsqueda y cantidades
components/       botones, colores y fila de auto
lib/
  db.ts           SQLite: tabla cars y consultas
  identify.ts     llamada a Claude con la foto
  photo.ts        cámara/galería y redimensionado
  draft.ts        estado temporal entre pantallas
```

## Cómo decide si lo tienes

1. Si hay foto identificada: busca por código de producto (ej. HKG12); si no hay, por nombre.
   Si encuentra el nombre pero con otro color, te avisa que es otra variante.
2. Si solo escaneaste: busca por código de barras y te pide confirmarlo con la foto,
   porque algunos códigos se repiten entre modelos.

## Nota de compatibilidad

`expo-image-manipulator` tiene una API nueva (`ImageManipulator.manipulate`). Este proyecto usa
`manipulateAsync`, que sigue disponible. Si en tu versión de SDK aparece como eliminada,
el único archivo a cambiar es `lib/photo.ts`.
