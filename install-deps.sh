#!/bin/bash

# Script de instalación de dependencias para Stream Deck Web App
# Detecta automáticamente la distribución y usa el gestor de paquetes apropiado

set -e

echo "🎛️  Stream Deck Web App - Instalador de Dependencias"
echo "======================================================"
echo ""

# Detectar distribución
detect_distro() {
    if [ -f /etc/os-release ]; then
        . /etc/os-release
        echo "$ID"
    elif command -v lsb_release >/dev/null 2>&1; then
        lsb_release -is | tr '[:upper:]' '[:lower:]'
    elif [ -f /etc/arch-release ]; then
        echo "arch"
    elif [ -f /etc/fedora-release ]; then
        echo "fedora"
    elif [ -f /etc/debian_version ]; then
        echo "debian"
    else
        echo "unknown"
    fi
}

DISTRO=$(detect_distro)
echo "📋 Distribución detectada: $DISTRO"
echo ""

# Paquetes requeridos
PACKAGES="playerctl xdotool"

# Instalar según la distribución
case "$DISTRO" in
    arch|manjaro|endeavouros|garuda)
        echo "📦 Usando pacman (Arch Linux)..."
        sudo pacman -S --noconfirm --needed $PACKAGES
        ;;
    ubuntu|debian|linuxmint|pop)
        echo "📦 Usando apt (Debian/Ubuntu)..."
        sudo apt update
        sudo apt install -y $PACKAGES
        ;;
    fedora|centos|rhel|rocky|almalinux)
        echo "📦 Usando dnf (Fedora/RHEL)..."
        sudo dnf install -y $PACKAGES
        ;;
    opensuse*|sles)
        echo "📦 Usando zypper (openSUSE)..."
        sudo zypper install -y $PACKAGES
        ;;
    *)
        echo "❌ Distribución no soportada automáticamente: $DISTRO"
        echo ""
        echo "Por favor, instala manualmente:"
        echo "  - playerctl: https://github.com/altdesktop/playerctl#installation"
        echo "  - xdotool: https://github.com/jordansissel/xdotool"
        exit 1
        ;;
esac

echo ""
echo "✅ Dependencias instaladas exitosamente"
echo ""

# Verificar instalación
echo "🔍 Verificando instalación..."
echo ""

if command -v playerctl >/dev/null 2>&1; then
    echo "✅ playerctl instalado: $(playerctl --version 2>&1 | head -1)"
else
    echo "❌ playerctl no se instaló correctamente"
fi

if command -v xdotool >/dev/null 2>&1; then
    echo "✅ xdotool instalado: $(xdotool --version 2>&1)"
else
    echo "❌ xdotool no se instaló correctamente"
fi

if command -v amixer >/dev/null 2>&1; then
    echo "✅ amixer disponible: $(amixer --version 2>&1 | head -1)"
else
    echo "⚠️  amixer no encontrado (control de volumen puede no funcionar)"
fi

echo ""
echo "🎉 ¡Listo! Stream Deck Web App está completamente funcional"
