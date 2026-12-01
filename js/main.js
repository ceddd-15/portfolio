/**
 * Main ES Module Entry Point
 * Initializes idea.mp4 preloader, procedural liquid purple-chrome background,
 * data-driven UI rendering, interactive mechanics, and modal/preview controllers.
 */

import { initLiquidBackground } from './liquid-bg.js';
import { renderAll } from './render.js';
import { initPreloader, initInteractions } from './interactions.js';
import {
  initModals,
  openInspectModal,
  openCvModal,
  copyTextToClipboard,
} from './modals.js';

function bootstrapPortfolio() {
  initPreloader();
  initLiquidBackground('liquid-bg-canvas');
  renderAll();
  initModals();
  initInteractions({
    onOpenProject: (projectIndex, initialTab) => openInspectModal(projectIndex, initialTab),
    onOpenCv: () => openCvModal(),
    onCopyText: (text, label) => copyTextToClipboard(text, label),
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrapPortfolio);
} else {
  bootstrapPortfolio();
}
