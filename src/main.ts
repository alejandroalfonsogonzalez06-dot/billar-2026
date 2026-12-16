import { registerSW } from 'virtual:pwa-register';
import './ignite/main.ts';

// The official game page: opening the site starts the IGNITE table directly.
// PWA: installs the service worker so the game works offline and updates itself.
registerSW({ immediate: true });
