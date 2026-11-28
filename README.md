# Pause Shorts

Una extensión de Chrome que pausa los YouTube Shorts después de un tiempo configurable y te pregunta si querés seguir viendo o cerrar la pestaña.

## Funcionalidades

- **Temporizador automático**: arranca un timer cuando entrás a YouTube Shorts.
- **Overlay modal**: cuando el timer se cumple, pausa el video y muestra un cartel para que decidas.
- **Configuracion desde el popup**: elegi cada cuantos minutos queres el recordatorio (de 1 a 120 minutos).
- **Acumulador diario**: lleva la cuenta de cuanto tiempo viste Shorts en el dia.
- **Accesibilidad**: overlay con role="dialog", focus trap, navegacion por teclado (Tab, Escape).
- **Persistencia**: la configuracion se guarda en chrome.storage.sync, el acumulado diario en chrome.storage.local.

## Instalacion

1. Clona este repositorio:
   ```bash
   git clone https://github.com/tuusuario/my-pause-tab.git
   ```
2. Abri Chrome y anda a `chrome://extensions`.
3. Activa el **Modo desarrollador** (esquina superior derecha).
4. Hace clic en **Cargar extension sin empaquetar** y selecciona la carpeta del proyecto.
5. Listo. Anda a cualquier video de YouTube Shorts y la extension arranca sola.

## Como funciona

```
Entras a YouTube Shorts
        │
        ▼
content-script.js detecta la URL
        │
        ├── Inicia timer (threshold configurable)
        ├── Arranca heartbeat (acumula tiempo cada 10s)
        │
        ▼
Se cumple el timer
        │
        ├── Pausa el video
        ├── Muestra overlay modal
        │      ├── "Seguir viendo" → destruye overlay, resetea timer
        │      └── "Cerrar pestania" → cierra la pestaña via service worker
        │
        ▼
El acumulado diario persiste aunque cierres la pestania
```

### Componentes

| Archivo | Rol |
|---------|-----|
| `background.js` | Service worker. Escucha mensajes para cerrar pestañas. Inicializa config por defecto al instalar. |
| `content-script.js` | Core de la extension. Detecta navegacion en Shorts, maneja timer, heartbeat, overlay, y acumulado diario. |
| `popup/popup.html` | Interfaz del popup de configuracion. |
| `popup/popup.css` | Estilos cozy del popup. |
| `popup/popup.js` | Logica del popup: carga, muestra y persiste el threshold. |
| `manifest.json` | Manifest MV3: permisos, host_permissions, declaracion de archivos. |

## Capturas

_(Agrega aca una captura del popup y del overlay)_

## Desarrollo

La extension no necesita build ni bundle. Se carga directamente como carpeta sin empaquetar en Chrome.

Para probar cambios:

1. Modifica los archivos que necesites.
2. Anda a `chrome://extensions`.
3. Hace clic en el icono de recargar (o actualiza la pestaña si es contenido del content-script).
4. No hay tests automatizados por ahora.

## Stack

- Chrome Extension Manifest V3
- JavaScript vanilla (sin frameworks)
- `chrome.storage.sync` para configuracion del usuario
- `chrome.storage.local` para acumulado diario
- ARIA roles y focus trap para accesibilidad

## Licencia

MIT
