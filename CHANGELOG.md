# Changelog

Todos los cambios notables en este proyecto serán documentados en este archivo.

El formato está basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.0.0/),
y este proyecto sigue [Semantic Versioning](https://semver.org/lang/es/).

## [0.1.0] - 2026-12-04

### Añadido
- **Fase 1: MVP**
  - Monorepo con Turborepo y workspaces
  - Servidor Fastify con soporte WebSocket nativo
  - Cliente PWA con React 19 + Vite 6
  - Controles multimedia (play, pause, volumen, siguiente, anterior)
  - Atajos de teclado personalizables
  - Lanzador de aplicaciones
  - Comandos shell
  - Autodescubrimiento de servidores con mDNS/Bonjour
  - Conexión WebSocket con reconexión automática
  - Perfil por defecto con controles de ejemplo

- **Fase 2: UI Personalizable**
  - Editor visual de layouts con drag & drop (@dnd-kit)
  - Redimensionar y mover controles
  - Personalización de colores de fondo y texto
  - Selector de tipos de controles (button, slider, knob, display)
  - Editor de propiedades completo para cada control
  - Gestión de perfiles (crear, cargar, eliminar)
  - Persistencia de perfiles en el servidor

- **Fase 3: Control OBS**
  - Integración completa con OBS Studio vía obs-websocket-js
  - Cambio de escenas
  - Control de visibilidad de fuentes
  - Toggle de streaming
  - Toggle de recording
  - Toggle de mute para fuentes de audio
  - API REST para configuración de OBS
  - Endpoints para obtener lista de escenas y fuentes

- **Fase 4: Funciones Avanzadas**
  - Macros de teclado (secuencias de teclas con delays)
  - Soporte para múltiples páginas de controles
  - Navegación entre páginas con indicador visual
  - Gestión completa de páginas (crear, eliminar, renombrar)
  - Editor mejorado con soporte para múltiples páginas

- **Fase 5: Pulido**
  - Sistema de temas (oscuro/claro) con persistencia
  - Variables CSS para personalización de temas
  - Importación/exportación de perfiles en formato JSON
  - Documentación completa y actualizada
  - README con instrucciones detalladas

### Características Técnicas
- **Arquitectura**: Monorepo con 3 paquetes (shared, server, client)
- **Frontend**: React 19, TypeScript 5.6, Vite 6, TailwindCSS 3.4, Zustand 5
- **Backend**: Node.js, Fastify 5, WebSocket nativo, mDNS/Bonjour
- **PWA**: Instalable, service worker, manifest, offline-capable
- **Cross-platform**: Linux, macOS, Windows (con adaptadores específicos)
- **TypeScript**: Tipos completos para todo el protocolo y componentes

### Conocido
- El control de multimedia requiere `playerctl` en Linux
- Los atajos de teclado requieren `xdotool` en Linux
- Windows y macOS tienen soporte limitado para algunas acciones de multimedia
- La vibración háptica está en desarrollo

## [Unreleased]

### Actualizado
- **Dependencias actualizadas a sus últimas versiones**
  - Vite 8, `@vitejs/plugin-react` 6, `vite-plugin-pwa` 2
  - Tailwind CSS 4 (`@tailwindcss/postcss`, config legacy vía `@config`)
  - TypeScript 7 (con `rootDir` ajustado)
  - `@fastify/cors` 11, `@types/node` 26, `uuid` 14
  - Turbo 2.11.14
- **0 vulnerabilidades** en `npm audit`
  - Overrides para `glob@14.0.6` y `minimatch@11.0.8` en la cadena de `workbox-build`
  - Eliminado el `serialize-javascript` vulnerable (high) al subir a `vite-plugin-pwa` 2

### Añadido
- **Controles de micrófono**
  - Mute, subir/bajar y establecer volumen del micrófono del sistema
  - Linux: PulseAudio/PipeWire (`pactl`) con fallback a ALSA (`amixer`)
  - macOS: `osascript`
  - Windows: Core Audio vía PowerShell embebido (sin dependencias)
  - Estado de mute persistente y restaurado al conectar
- **OBS Studio ampliado**
  - Iniciar/detener streaming y grabación, además del toggle
  - Replay buffer, cámara virtual y modo estudio
  - Navegación de escenas (siguiente/anterior)
  - Volumen de fuentes OBS
  - Panel de conexión OBS en la UI (host, puerto, contraseña, escenas y fuentes)
  - Indicadores en vivo de streaming/grabación/mute al conectar
- **Atajos personalizados**
  - Grabador de combinaciones de teclas en el editor
  - Editor de macros con pasos, delays y reordenación
  - Windows: `SendKeys` vía PowerShell
  - macOS: AppleScript mejorado con modificadores y teclas especiales
  - Linux: `xdotool`
- **Autoconexión y descubrimiento real de servidores**
  - El cliente se conecta automáticamente al mismo host que sirve la UI (`ws://<host>:3849/ws`)
  - Se recuerda el último servidor elegido en `localStorage`
  - El botón "Buscar" ahora consulta `GET /api/servers` y descubre otros Stream Deck de la LAN vía mDNS
  - Selector de servidor accesible desde el deck (icono de servidores)
  - Modo exploración con `?browse=1` y deep-link con `?server=ws://host:3849/ws`
- **Rediseño completo de la UI estilo Stream Deck físico**
  - Chasis con bisel, gradientes, sombras e iluminación ambiental
  - Teclas físicas con profundidad, brillo de cristal y estado pulsado con glow
  - Set de iconos SVG monocromos y nítidos (sin emoji)
  - LEDs de estado de conexión estilo hardware
  - Barra superior con nombre de perfil y controles de herramienta
  - Barra inferior con navegación de páginas tipo hardware
  - Control deslizante tipo fader físico con thumb metálico
  - Feedback háptico al pulsar teclas (vibración)
  - Pista de rotación en móviles en vertical
  - Soporte de tema claro con chasis claro y teclas oscuras
- Deep-link de autoconexión: `?server=ws://host:3849/ws`
- Tecla "Fullscreen" en el perfil de ejemplo para completar la cuadrícula

### Corregido
- **Teclas que se quedaban "en hold"**: los botones (volumen, mute, etc.) quedaban iluminados para siempre.
  Ahora el servidor marca la tecla como pulsada al instante y vuelve al estado de reposo al recibir `button:release`.
- Doble conexión WebSocket en React StrictMode (sockets obsoletos ignorados)
- Errores de consola por cierre de WebSocket antes de establecer conexión
- Posicionamiento de controles en el editor (drag & drop dentro de la cuadrícula)
- **Sizing en WebKit/iOS**: el deck se veía pequeño en horizontal y recortado en vertical.
  Ahora el tamaño se calcula con `ResizeObserver` y se añadió el fix de altura `-webkit-fill-available`.
- Cromo compacto en pantallas pequeñas para que las teclas ganen tamaño

### Planificado
- Vibración háptica completa para feedback táctil
- Animaciones y efectos visuales mejorados
- Autenticación y seguridad (tokens, TLS)
- Lista blanca de IPs permitidas
- Feedback visual en tiempo real desde servidor
- Widget de estado de OBS (indicadores visuales)
- Soporte para temas personalizados por el usuario
- Sistema de plugins para extender funcionalidad
- Sincronización de perfiles entre dispositivos
