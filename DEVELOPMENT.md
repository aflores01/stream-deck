# Guía de Desarrollo

Esta guía está dirigida a desarrolladores que quieran contribuir o extender Stream Deck Web App.

## Arquitectura

El proyecto está organizado como un monorepo con tres paquetes principales:

### `packages/shared`
Tipos TypeScript y constantes compartidas entre servidor y cliente.

**Estructura:**
```
shared/
├── src/
│   ├── protocol.ts    # Tipos del protocolo WebSocket
│   └── index.ts       # Exportaciones
└── package.json
```

**Cómo agregar nuevos tipos:**
1. Edita `src/protocol.ts`
2. Agrega los tipos necesarios (Control, Action, Message, etc.)
3. Exporta desde `src/index.ts`
4. Los cambios están disponibles inmediatamente en server y client

### `packages/server`
Backend Node.js con Fastify y WebSocket.

**Estructura:**
```
server/
├── src/
│   ├── index.ts           # Entry point
│   ├── config.ts          # Configuración
│   ├── websocket.ts       # Gestión de conexiones WebSocket
│   ├── handler.ts         # Manejador de mensajes
│   ├── actions.ts         # Motor de acciones
│   ├── discovery.ts       # Servicio mDNS
│   ├── profiles.ts        # Gestión de perfiles
│   └── connectors/
│       └── obs.ts         # Conector OBS Studio
└── package.json
```

**Cómo agregar una nueva acción:**

1. **Definir el tipo en shared:**
   ```typescript
   // packages/shared/src/protocol.ts
   export type ActionType = 
     | 'tu.nueva.accion'
     | ... // otros tipos
   ```

2. **Implementar en actions.ts:**
   ```typescript
   // packages/server/src/actions.ts
   case 'tu.nueva.accion':
     return await this.executeTuNuevaAccion(config);

   private async executeTuNuevaAccion(config: Record<string, unknown>): Promise<ActionResult> {
     // Tu lógica aquí
     return { success: true };
   }
   ```

3. **Agregar al PropertyEditor (si necesita configuración):**
   ```typescript
   // packages/client/src/components/editor/PropertyEditor.tsx
   { type: 'tu.nueva.accion', label: 'Tu Nueva Acción', category: 'Categoría' }
   ```

**Cómo agregar un nuevo conector:**

1. Crea el archivo en `src/connectors/`
2. Implementa la lógica de conexión y acciones
3. Integra en `actions.ts` y `index.ts` (endpoints API si es necesario)

### `packages/client`
Frontend React con PWA.

**Estructura:**
```
client/
├── src/
│   ├── App.tsx              # Componente principal
│   ├── main.tsx             # Entry point
│   ├── index.css            # Estilos globales
│   ├── components/
│   │   ├── ControlButton.tsx
│   │   ├── ControlSlider.tsx
│   │   ├── LayoutGrid.tsx
│   │   ├── PageIndicator.tsx
│   │   ├── ServerBrowser.tsx
│   │   ├── ProfileManager.tsx
│   │   ├── ThemeToggle.tsx
│   │   ├── ProfileExporter.tsx
│   │   └── editor/
│   │       ├── LayoutEditor.tsx
│   │       ├── DraggableControl.tsx
│   │       ├── DroppableGrid.tsx
│   │       ├── ControlPicker.tsx
│   │       ├── PropertyEditor.tsx
│   │       └── PageManager.tsx
│   ├── hooks/
│   │   └── useWebSocket.ts
│   └── stores/
│       ├── stores.ts
│       ├── themeStore.ts
│       └── editorStore.ts
└── package.json
```

**Cómo agregar un nuevo tipo de control:**

1. **Definir el tipo en shared:**
   ```typescript
   // packages/shared/src/protocol.ts
   export interface TuNuevoControl extends ControlBase {
     type: 'tu-nuevo-tipo';
     // propiedades específicas
   }
   ```

2. **Crear el componente:**
   ```typescript
   // packages/client/src/components/TuNuevoControl.tsx
   export function TuNuevoControl({ control, onChange }: Props) {
     // Tu implementación
   }
   ```

3. **Integrar en LayoutGrid:**
   ```typescript
   // packages/client/src/components/LayoutGrid.tsx
   case 'tu-nuevo-tipo':
     return (
       <TuNuevoControl
         key={control.id}
         control={control}
         onChange={handleTuControlChange}
       />
     );
   ```

4. **Agregar al editor (si es necesario):**
   ```typescript
   // packages/client/src/components/editor/ControlPicker.tsx
   {
     type: 'tu-nuevo-tipo',
     label: 'Tu Nuevo Control',
     icon: '🎛️',
     description: 'Descripción',
   }
   ```

## Protocolo WebSocket

### Mensajes Cliente → Servidor

```typescript
// Control de botones
{ type: 'button:press', controlId: string }
{ type: 'button:release', controlId: string }

// Control de sliders
{ type: 'slider:change', controlId: string, value: number }

// Gestión de perfiles
{ type: 'profile:list' }
{ type: 'profile:load', profileId: string }
{ type: 'profile:save', profile: Profile }
{ type: 'profile:delete', profileId: string }

// Navegación
{ type: 'page:switch', pageIndex: number }

// Información
{ type: 'server:info' }
{ type: 'layout:request' }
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

// Errores
{ type: 'error', code: string, message: string }
```

## Desarrollo Local

### Requisitos
- Node.js 18+
- npm 10+
- (Linux) xdotool para atajos de teclado
- (Linux) playerctl para control multimedia

### Comandos

```bash
# Instalar dependencias
npm install

# Desarrollo (ambos)
npm run dev

# Solo servidor (con hot reload)
npm run dev:server

# Solo cliente (con hot reload)
npm run dev:client

# Build de producción
npm run build

# Limpiar builds
npm run clean
```

### Variables de Entorno

**Servidor (.env):**
```bash
PORT=3849
HOST=0.0.0.0
INSTANCE_NAME=stream-deck
DATA_DIR=./data
```

**Cliente (.env):**
```bash
VITE_SERVER_URL=ws://localhost:3849/ws
```

## Testing

### Probar el servidor
```bash
# Health check
curl http://localhost:3849/

# Info del servidor
curl http://localhost:3849/api/info

# Conectar OBS
curl -X POST http://localhost:3849/api/obs/connect \
  -H "Content-Type: application/json" \
  -d '{"host":"localhost","port":4455,"password":""}'
```

### Probar WebSocket
```javascript
const ws = new WebSocket('ws://localhost:3849/ws');
ws.onopen = () => {
  ws.send(JSON.stringify({ type: 'server:info' }));
};
ws.onmessage = (event) => {
  console.log(JSON.parse(event.data));
};
```

## Estructura de Datos

### Profile
```typescript
{
  id: string;
  name: string;
  description: string;
  pages: Page[];
  createdAt: string;
  updatedAt: string;
}
```

### Page
```typescript
{
  id: string;
  name: string;
  controls: Control[];
}
```

### Control
```typescript
{
  id: string;
  type: 'button' | 'slider' | 'knob' | 'display';
  label: string;
  position: { x: number, y: number };
  size: { width: number, height: number };
  style: {
    backgroundColor?: string;
    textColor?: string;
    iconUrl?: string;
  };
  actionId: string;
  actionConfig: Record<string, unknown>;
}
```

## Contribuciones

1. Fork el repositorio
2. Crea una rama para tu feature (`git checkout -b feature/nueva-funcionalidad`)
3. Commit tus cambios (`git commit -m 'Agregar nueva funcionalidad'`)
4. Push a la rama (`git push origin feature/nueva-funcionalidad`)
5. Abre un Pull Request

## Licencia

MIT
