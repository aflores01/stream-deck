import { execSync } from 'node:child_process';
import { platform } from 'node:os';

interface DependencyCheck {
  name: string;
  command: string;
  required: boolean;
  purpose: string;
  installed: boolean;
  version?: string;
}

export function checkDependencies(): DependencyCheck[] {
  const osPlatform = platform();
  const dependencies: DependencyCheck[] = [];

  if (osPlatform === 'linux') {
    // playerctl - para control multimedia
    const playerctl = checkCommand('playerctl', '--version', true, 'Control multimedia (play/pause/next/previous)');
    dependencies.push(playerctl);

    // xdotool - para atajos de teclado
    const xdotool = checkCommand('xdotool', '--version', true, 'Keyboard shortcuts and macros');
    dependencies.push(xdotool);

    // amixer - para control de volumen
    const amixer = checkCommand('amixer', '--version', true, 'Volume control');
    dependencies.push(amixer);
  } else if (osPlatform === 'darwin') {
    // macOS usa osascript que viene preinstalado
    const osascript = checkCommand('osascript', '-V', true, 'Multimedia and volume control');
    dependencies.push(osascript);
  }

  return dependencies;
}

function checkCommand(
  name: string,
  versionFlag: string,
  required: boolean,
  purpose: string
): DependencyCheck {
  try {
    const output = execSync(`${name} ${versionFlag} 2>&1`, { encoding: 'utf-8' });
    return {
      name,
      command: name,
      required,
      purpose,
      installed: true,
      version: output.trim().split('\n')[0],
    };
  } catch (error) {
    return {
      name,
      command: name,
      required,
      purpose,
      installed: false,
    };
  }
}

export function printDependencyReport(dependencies: DependencyCheck[]): void {
  const osPlatform = platform();
  
  console.log('');
  console.log('📋 Dependencias del Sistema:');
  console.log('─'.repeat(50));
  
  let allInstalled = true;
  const missing: string[] = [];

  for (const dep of dependencies) {
    const status = dep.installed ? '✅' : '❌';
    const version = dep.version ? ` (${dep.version})` : '';
    console.log(`${status} ${dep.name}${version}`);
    console.log(`   └─ ${dep.purpose}`);
    
    if (!dep.installed) {
      allInstalled = false;
      missing.push(dep.name);
    }
  }

  console.log('─'.repeat(50));

  if (!allInstalled) {
    console.log('');
    console.log('⚠️  Algunas dependencias no están instaladas.');
    console.log('   Ejecuta: ./install-deps.sh');
    console.log('   O consulta: INSTALL.md');
    console.log('');
    
    if (osPlatform === 'linux') {
      if (missing.includes('playerctl')) {
        console.log('   • playerctl: Control multimedia no estará disponible');
      }
      if (missing.includes('xdotool')) {
        console.log('   • xdotool: Atajos de teclado no estarán disponibles');
      }
      if (missing.includes('amixer')) {
        console.log('   • amixer: Control de volumen no estará disponible');
      }
      console.log('');
      console.log('   Instalar con:');
      console.log('   • Arch: sudo pacman -S playerctl xdotool alsa-utils');
      console.log('   • Ubuntu: sudo apt install playerctl xdotool alsa-utils');
      console.log('   • Fedora: sudo dnf install playerctl xdotool alsa-utils');
    }
  } else {
    console.log('');
    console.log('✅ Todas las dependencias están instaladas');
  }
  
  console.log('');
}
