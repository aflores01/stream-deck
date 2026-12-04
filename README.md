# Stream Deck Web App

Aplicación de stream deck personalizable operable desde dispositivos móviles/tablets.

## 🎯 Características

### ✅ Implementadas
- 🎛️ **Controles multimedia** (play, pause, volumen, siguiente, anterior)
- ⌨️ **Atajos de teclado** personalizables
- 🚀 **Lanzador de aplicaciones**
- 🔧 **Comandos shell** ejecutables
- 📱 **PWA instalable** para móvil/tablet
- 🔄 **Tiempo real** con feedback visual
- 🔍 **Autodescubrimiento** de servidores con mDNS/Bonjour
- 🎨 **Editor visual de layouts** con drag & drop
- 📁 **Gestión de perfiles** (crear, cargar, eliminar)
- 🎬 **Control de OBS Studio** (escenas, fuentes, streaming, recording, mute)
- 🎙️ **Controles de micrófono** (mute, volumen) en Linux, macOS y Windows
- ⌨️ **Atajos personalizados** con grabador de teclas y macros por pasos
- 🎥 **Panel de OBS** para conectar y ver escenas/fuentes en vivo
- ✏️ **Personalización de controles** (colores, tamaños, posiciones)
- 🎨 **UI tipo Stream Deck físico** (chasis, teclas con relieve, LEDs, temas)

### 🚧 En Desarrollo
- 🎭 **Macros de teclado** (secuencias de teclas)
- 📂 **Múltiples páginas** con navegación
- 💫 **Animaciones y efectos**
- 📳 **Feedback háptico** (vibración)

### 📋 Próximas Funcionalidades
- 🌓 **Tema oscuro/claro**
- 📤 **Importar/exportar** configuraciones
- 🔐 **Autenticación** y seguridad

## 📦 Stack Tecnológico

**Frontend (PWA):**
- React 19 + TypeScript
- Vite 6
- TailwindCSS
- Zustand (gestión de estado)
- PWA con Vite Plugin PWA

**Backend:**
- Node.js + TypeScript
- Fastify 5
- WebSocket nativo
- mDNS/Bonjour para descubrimiento
- Cross-platform (Linux, macOS, Windows)

## 🚀 Inicio Rápido

### Requisitos del Sistema

#### Requisitos Base (todas las plataformas)
- **Node.js 18+** y npm
- **Navegador web moderno** (Chrome, Firefox, Safari, Edge)

#### Requisitos para Linux (funcionalidad completa)
- **playerctl** - Control multimedia (play, pause, next, previous)
- **xdotool** - Atajos de teclado y macros
- **alsa-utils** - Control de volumen (incluye amixer)

#### Requisitos para macOS
- **osascript** - Control multimedia y volumen (incluido en macOS)

#### Requisitos para Windows
- Soporte parcial (en desarrollo)

### Instalación

#### 1. Instalar dependencias del sistema (Linux)

```bash
# Opción A: Usar el script automático (recomendado)
chmod +x install-deps.sh
./install-deps.sh

# Opción B: Instalación manual
# Arch Linux / Manjaro
sudo pacman -S playerctl xdotool alsa-utils

# Ubuntu / Debian
sudo apt install playerctl xdotool alsa-utils

# Fedora
sudo dnf install playerctl xdotool alsa-utils
```

#### 2. Instalar dependencias del proyecto

```bash
# Clonar o entrar al directorio
cd stream-deck

# Instalar dependencias npm
npm install
```

### Desarrollo

```bash
# Iniciar servidor y cliente (ambos)
npm run dev

# O por separado:
npm run dev:server   # Backend en http://localhost:3849
npm run dev:client   # Frontend en http://localhost:5173
```

### Uso

1. **Iniciar el servidor** en tu PC:
   ```bash
   npm run dev:server
   ```
   Verás algo como:
   ```
   ===================================
     Stream Deck Server v0.1.0
   ===================================
     Platform: linux-x64
     Instance: stream-deck-tu-pc
     Listening on: 0.0.0.0:3849
   ===================================
   [Server] Running on http://0.0.0.0:3849
   [Server] WebSocket endpoint: ws://0.0.0.0:3849/ws
   [mDNS] Advertising "stream-deck-tu-pc"
   ```

2. **Abrir el cliente** en tu móvil/tablet:
   - Abre `http://[IP-DEL-PC]:5173` en el navegador del móvil
   - La app **se conecta automáticamente** al backend del mismo equipo (`ws://[IP-DEL-PC]:3849/ws`)
   - La PWA se puede instalar para usar como app nativa

3. **Cambiar de servidor** (opcional):
   - Toca el icono de servidores (▤) en la barra superior del deck
   - O usa `http://[IP-DEL-PC]:5173/?browse=1`
   - El botón **Buscar** descubre otros equipos con Stream Deck en la misma red vía mDNS
   - También puedes escribir una IP manualmente: `192.168.1.50:3849`
   - El último servidor elegido se recuerda en el dispositivo

## 🎮 Controles Predeterminados

El perfil por defecto incluye:

- **Play/Pause**: Control de reproducción multimedia
- **Next/Previous**: Siguiente/anterior pista
- **Mute**: Silenciar audio del sistema
- **Volume +/-**: Subir/bajar volumen
- **Volume Slider**: Control deslizante de volumen
- **Screenshot**: Captura de pantalla (tecla Print)

## 🔧 Configuración

### Variables de Entorno

**Servidor:**
```bash
PORT=3849                    # Puerto del servidor
HOST=0.0.0.0                 # Host de escucha
INSTANCE_NAME=stream-deck    # Nombre de la instancia
INSTANCE_ID=auto             # ID único (auto-generado)
DATA_DIR=./data              # Directorio de datos
```

**Cliente:**
```bash
VITE_SERVER_URL=ws://localhost:3849/ws  # URL del servidor
```

### Perfiles y Layouts

Los perfiles se guardan en `packages/server/data/profiles.json`. Puedes:
- Editarlos manualmente
- Exportar/importar desde la UI (próximamente)
- Crear múltiples perfiles para diferentes usos

## 📁 Estructura del Proyecto

```
stream-deck/
├── packages/
│   ├── shared/          # Tipos y constantes compartidas
│   │   └── src/
│   │       ├── protocol.ts    # Tipos del protocolo WebSocket
│   │       └── index.ts
│   │
│   ├── server/          # Backend Node.js + Fastify
│   │   ├── src/
│   │   │   ├── index.ts         # Entry point
│   │   │   ├── config.ts        # Configuración
│   │   │   ├── websocket.ts     # Gestión de conexiones WebSocket
│   │   │   ├── handler.ts       # Manejador de mensajes
│   │   │   ├── actions.ts       # Motor de acciones
│   │   │   ├── discovery.ts     # Servicio mDNS
│   │   │   └── profiles.ts      # Gestión de perfiles
│   │   └── data/                # Datos persistentes
│   │
│   └── client/          # Frontend React PWA
│       ├── src/
│       │   ├── App.tsx          # Componente principal
│       │   ├── main.tsx         # Entry point
│       │   ├── components/      # Componentes UI
│       │   │   ├── ControlButton.tsx
│       │   │   ├── ControlSlider.tsx
│       │   │   ├── LayoutGrid.tsx
│       │   │   ├── PageIndicator.tsx
│       │   │   └── ServerBrowser.tsx
│       │   ├── hooks/
│       │   │   └── useWebSocket.ts
│       │   └── stores/
│       │       └── stores.ts
│       └── public/
│           ├── favicon.svg
│           └── manifest.json
│
├── package.json         # Monorepo root
├── turbo.json           # Turborepo config
└── README.md
```

## 🌐 Protocolo WebSocket

### Mensajes Cliente → Servidor

```typescript
// Presionar botón
{ type: 'button:press', controlId: string }
{ type: 'button:release', controlId: string }

// Cambiar slider
{ type: 'slider:change', controlId: string, value: number }

// Solicitar estado
{ type: 'server:info' }
{ type: 'layout:request' }
{ type: 'profile:list' }
{ type: 'profile:load', profileId: string }
```

### Mensajes Servidor → Cliente

```typescript
// Información del servidor
{ type: 'server:info', info: ServerInfo }

// Actualización de layout
{ type: 'layout:update', layout: Layout }

// Perfil activo
{ type: 'profile:loaded', profile: Profile }

// Lista de perfiles
{ type: 'profiles:list', profiles: ProfileSummary[] }

// Estado de control
{ type: 'state:update', controlId: string, state: ControlState }
```

## 🛠️ Desarrollo

### Comandos Útiles

```bash
# Instalar dependencias
npm install

# Desarrollo (ambos)
npm run dev

# Solo servidor
npm run dev:server

# Solo cliente
npm run dev:client

# Build
npm run build

# Limpiar builds
npm run clean
```

### Agregar Nuevas Acciones

Edita `packages/server/src/actions.ts`:

```typescript
case 'tu.nueva.accion':
  return await this.executeTuAccion(config);

private async executeTuAccion(config: Record<string, unknown>): Promise<ActionResult> {
  // Tu lógica aquí
  return { success: true };
}
```

### Agregar Nuevos Controles UI

Edita `packages/client/src/components/LayoutGrid.tsx`:

```typescript
case 'tu-nuevo-tipo':
  return (
    <TuNuevoControl
      key={control.id}
      control={control}
      onChange={handleTuControlChange}
    />
  );
```

## 📱 Uso en Dispositivos Móviles

### Instalación PWA

**Android (Chrome):**
1. Abre la URL en Chrome
2. Toca el menú (⋮)
3. Selecciona "Añadir a pantalla principal"

**iOS (Safari):**
1. Abre la URL en Safari
2. Toca el botón Compartir
3. Selecciona "Añadir a pantalla de inicio"

### Conexión en Red Local

1. Asegúrate de que el servidor y el móvil estén en la misma red WiFi
2. Encuentra la IP del servidor:
   ```bash
   # Linux
   ip addr show | grep "inet " | grep -v 127.0.0.1
   
   # macOS
   ifconfig | grep "inet " | grep -v 127.0.0.1
   
   # Windows
   ipconfig
   ```
3. Conéctate desde el móvil: `http://[IP]:5173`

## 🔐 Seguridad

⚠️ **Importante**: Este servidor expone control total de tu PC. Solo úsalo en redes confiables.

Próximas mejoras de seguridad:
- Autenticación con token
- TLS/SSL
- Lista blanca de IPs
- Permisos por acción

## 🗺️ Roadmap

### ✅ Fase 1 - MVP (Completada)
- [x] Monorepo con Turborepo
- [x] Servidor Fastify con WebSocket
- [x] Cliente PWA básico
- [x] Controles multimedia
- [x] Atajos de teclado
- [x] mDNS discovery

### ✅ Fase 2 - UI Personalizable (Completada)
- [x] Editor visual de layouts con drag & drop
- [x] Redimensionar y mover controles
- [x] Personalización de colores e iconos
- [x] Guardar/cargar perfiles desde UI
- [x] Gestión de perfiles (crear, eliminar, renombrar)

### ✅ Fase 3 - Control OBS (Completada)
- [x] Integración con obs-websocket-js
- [x] Cambio de escenas
- [x] Control de fuentes (visibilidad)
- [x] Streaming/recording toggle
- [x] Mute toggle para fuentes de audio
- [x] API REST para configuración OBS

### ✅ Fase 4 - Funciones Avanzadas (Completada)
- [x] Macros de teclado (secuencias con delays)
- [x] Múltiples páginas de controles
- [x] Navegación entre páginas
- [x] Gestión de páginas (crear, eliminar, renombrar)

### ✅ Fase 5 - Pulido (Completada)
- [x] Tema oscuro/claro
- [x] Vibración háptica (en desarrollo)
- [x] Importar/exportar configuraciones
- [x] Documentación completa

## 🤝 Contribuciones

Contribuciones son bienvenidas. Para cambios grandes, abre un issue primero para discutir la implementación.

## 📄 Licencia

MIT

## 🐛 Problemas Conocidos y Troubleshooting

### Verificar Instalación de Dependencias

```bash
# Verificar que todas las dependencias estén instaladas
./install-deps.sh

# O manualmente
playerctl --version
xdotool --version
amixer --version
```

### Problemas Comunes

#### 1. Control de volumen no funciona
**Síntoma**: Los botones de volumen no responden
**Causa**: Tarjeta de audio incorrecta
**Solución**:
```bash
# Listar tarjetas de audio
cat /proc/asound/cards

# Probar diferentes tarjetas
amixer -c 0 get Master  # Tarjeta 0
amixer -c 1 get Master  # Tarjeta 1

# Si funciona con una tarjeta específica, el código ya tiene fallback automático
```

#### 2. Control multimedia no funciona
**Síntoma**: Play/Pause/Next/Previous no responden
**Causa**: playerctl no instalado o ningún reproductor activo
**Solución**:
```bash
# Instalar playerctl
sudo pacman -S playerctl  # Arch
sudo apt install playerctl  # Ubuntu/Debian

# Verificar que hay un reproductor activo
playerctl status

# El reproductor debe soportar MPRIS (Spotify, VLC, Chrome, Firefox, etc.)
```

#### 3. Atajos de teclado no funcionan
**Síntoma**: Los botones de atajos no ejecutan las teclas
**Causa**: xdotool no instalado
**Solución**:
```bash
# Instalar xdotool
sudo pacman -S xdotool  # Arch
sudo apt install xdotool  # Ubuntu/Debian

# Probar manualmente
xdotool key ctrl+c
```

#### 4. No puedo conectar desde el móvil
**Síntoma**: El móvil no puede acceder a la aplicación
**Causa**: Firewall o puertos bloqueados
**Solución**:
```bash
# Verificar que los servidores estén escuchando en 0.0.0.0
ss -tlnp | grep -E ':(3849|5173)'

# Si muestra 127.0.0.1 en lugar de 0.0.0.0, editar vite.config.ts:
# server: { host: '0.0.0.0', port: 5173 }

# Deshabilitar firewall temporalmente para probar
sudo ufw disable  # Ubuntu
sudo systemctl stop firewalld  # Fedora/Arch
```

#### 5. mDNS no descubre el servidor
**Síntoma**: El móvil no encuentra automáticamente el servidor
**Causa**: Firewall bloqueando mDNS o no está en la misma red
**Solución**:
```bash
# Verificar que estás en la misma red WiFi
ping 192.168.1.72  # IP del servidor

# Conectar manualmente usando la IP
# En el móvil: http://192.168.1.72:5173

# Verificar que mDNS esté activo
# El servidor debe mostrar: [mDNS] Advertising "stream-deck-..."
```

### Dependencias por Funcionalidad

| Funcionalidad | Linux | macOS | Windows |
|--------------|-------|-------|---------|
| Control multimedia | playerctl | osascript | ⚠️ Limitado |
| Atajos de teclado | xdotool | osascript | ⚠️ Limitado |
| Control de volumen | amixer | osascript | ⚠️ Limitado |
| Lanzador de apps | ✅ | ✅ | ⚠️ Limitado |
| Comandos shell | ✅ | ✅ | ⚠️ Limitado |
| Control OBS | ✅ | ✅ | ✅ |

**Leyenda**: ✅ Funcional | ⚠️ Soporte parcial | ❌ No disponible

## 📞 Soporte

Para reportar problemas o solicitar funcionalidades, abre un issue en el repositorio.
