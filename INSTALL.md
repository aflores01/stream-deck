# Instalación de Dependencias

Este documento proporciona instrucciones detalladas para instalar las dependencias requeridas por Stream Deck Web App.

## ⚡ Instalación Rápida (Linux)

El método más fácil es usar el script de instalación automática:

```bash
chmod +x install-deps.sh
./install-deps.sh
```

El script detectará automáticamente tu distribución Linux e instalará las dependencias necesarias.

## 📋 Instalación Manual por Distribución

### Arch Linux / Manjaro / EndeavourOS

```bash
sudo pacman -S --needed playerctl xdotool alsa-utils
```

### Ubuntu / Debian / Linux Mint / Pop!_OS

```bash
sudo apt update
sudo apt install playerctl xdotool alsa-utils
```

### Fedora

```bash
sudo dnf install playerctl xdotool alsa-utils
```

### openSUSE

```bash
sudo zypper install playerctl xdotool alsa-utils
```

## 🔍 Verificación de Instalación

Después de instalar, verifica que todas las dependencias estén disponibles:

```bash
# Verificar playerctl
playerctl --version

# Verificar xdotool
xdotool --version

# Verificar amixer
amixer --version
```

Deberías ver información de versión para cada comando.

## 🎯 Dependencias por Funcionalidad

### playerctl
**Usado para**: Control multimedia (play, pause, next, previous)
**Reproductores compatibles**: Spotify, VLC, Chrome, Firefox, Rhythmbox, y cualquier reproductor que soporte MPRIS

**Verificar funcionamiento**:
```bash
# Ver estado del reproductor activo
playerctl status

# Listar todos los reproductores activos
playerctl -l

# Probar control
playerctl play-pause
playerctl next
playerctl previous
```

### xdotool
**Usado para**: Atajos de teclado y macros
**Nota**: Requiere sesión X11 (no funciona en Wayland puro)

**Verificar funcionamiento**:
```bash
# Probar simulación de teclas
xdotool key Return
xdotool key ctrl+c
```

### amixer
**Usado para**: Control de volumen del sistema
**Incluido en**: alsa-utils (usualmente viene preinstalado)

**Verificar funcionamiento**:
```bash
# Listar tarjetas de audio
cat /proc/asound/cards

# Ver volumen actual (tarjeta 0)
amixer -c 0 get Master

# Subir volumen
amixer -c 0 set Master 5%+

# Bajar volumen
amixer -c 0 set Master 5%-

# Mute/unmute
amixer -c 0 set Master toggle
```

## 🐧 Notas por Distribución

### Arch Linux
- Todas las dependencias están en los repositorios oficiales
- Instalación directa con pacman

### Ubuntu / Debian
- Requiere Ubuntu 18.04+ o Debian 10+ para playerctl
- En versiones anteriores, puedes compilar playerctl desde fuentes

### Fedora
- Todas las dependencias disponibles en repositorios oficiales
- Instalación directa con dnf

### Wayland vs X11
- **xdotool** solo funciona en sesiones X11
- Si usas Wayland (Gnome por defecto en Fedora 35+, Ubuntu 22.04+):
  - Los atajos de teclado pueden no funcionar
  - Considera usar X11 o esperar soporte para Wayland
  - Puedes cambiar a X11 en la pantalla de login

## 🍎 macOS

macOS no requiere dependencias adicionales. El sistema usa:
- `osascript` para control multimedia y volumen
- Viene preinstalado en macOS

## 🪟 Windows

Windows está en desarrollo. Funcionalidad limitada:
- Control multimedia: No disponible nativamente
- Atajos de teclado: No disponible nativamente
- Control de volumen: No disponible nativamente

## 🆘 Solución de Problemas

### playerctl no funciona
```bash
# Verificar que hay un reproductor activo
playerctl status

# Si no hay reproductor, abre Spotify/VLC/Chrome con música
# Luego intenta de nuevo
playerctl play-pause
```

### xdotool no funciona
```bash
# Verificar que estás en sesión X11
echo $XDG_SESSION_TYPE

# Si muestra "wayland", necesitas X11
# Cierra sesión y selecciona "Gnome on Xorg" o similar en la pantalla de login
```

### amixer no encuentra Master
```bash
# Listar tarjetas de audio
cat /proc/asound/cards

# Probar diferentes tarjetas
amixer -c 0 get Master
amixer -c 1 get Master
amixer -c 2 get Master

# El código de Stream Deck tiene fallback automático
```

## ✅ Checklist de Instalación

Antes de usar Stream Deck Web App, verifica:

- [ ] Node.js 18+ instalado (`node --version`)
- [ ] npm instalado (`npm --version`)
- [ ] playerctl instalado (`playerctl --version`)
- [ ] xdotool instalado (`xdotool --version`)
- [ ] amixer disponible (`amixer --version`)
- [ ] Sesión X11 activa (para xdotool)
- [ ] Reproductor MPRIS activo (Spotify, VLC, Chrome, etc.)

## 📚 Recursos Adicionales

- [playerctl en GitHub](https://github.com/altdesktop/playerctl)
- [xdotool en GitHub](https://github.com/jordansissel/xdotool)
- [ALSA Project](https://www.alsa-project.org/)
- [MPRIS D-Bus Interface Specification](https://specifications.freedesktop.org/mpris-spec/latest/)

## 🎉 ¡Listo!

Una vez instaladas todas las dependencias, puedes iniciar Stream Deck Web App:

```bash
npm run dev
```

Y acceder desde tu móvil en `http://TU_IP:5173`
