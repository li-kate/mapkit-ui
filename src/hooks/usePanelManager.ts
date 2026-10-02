import { useState, useCallback } from 'react';
import type { PanelConfig } from '../constants/panels';

export interface UsePanelManagerProps<Id extends string> {
  /** The panel open by default, or null for all-closed. */
  defaultPanel?: Id | null;
  isMobile: boolean;
  /** Optional registry used by `getActivePanelConfig`. */
  panelConfig?: Record<Id, PanelConfig<Id>>;
  /** Called when opening/toggling a panel on mobile, e.g. to close popups. */
  onClosePopup?: () => void;
}

/**
 * Generic single-active-panel manager shared across apps.
 *
 * Tracks which panel (by the app's own id type) is currently open and exposes
 * open/toggle/close helpers. It intentionally has no knowledge of any specific
 * app's panels — the id union and registry are provided by the caller.
 */
export const usePanelManager = <Id extends string>({
  defaultPanel = null,
  isMobile,
  panelConfig,
  onClosePopup,
}: UsePanelManagerProps<Id>) => {
  const [activePanel, setActivePanel] = useState<Id | null>(defaultPanel);

  /** Open a specific panel, closing all others. */
  const openPanel = useCallback((panel: Id) => {
    if (isMobile && onClosePopup) {
      onClosePopup();
    }
    setActivePanel(panel);
  }, [isMobile, onClosePopup]);

  /** Toggle a panel (close if open, open if closed). */
  const togglePanel = useCallback((panel: Id) => {
    if (isMobile && onClosePopup) {
      onClosePopup();
    }
    setActivePanel(prev => (prev === panel ? null : panel));
  }, [isMobile, onClosePopup]);

  /** Close all panels. */
  const closeAllPanels = useCallback(() => {
    setActivePanel(null);
  }, []);

  /** Check if a specific panel is open. */
  const isPanelOpen = useCallback((panel: Id) => {
    return activePanel === panel;
  }, [activePanel]);

  /** Get the current active panel config, if a registry was provided. */
  const getActivePanelConfig = useCallback(() => {
    if (!activePanel || !panelConfig) return null;
    return panelConfig[activePanel] ?? null;
  }, [activePanel, panelConfig]);

  return {
    activePanel,
    openPanel,
    togglePanel,
    closeAllPanels,
    isPanelOpen,
    getActivePanelConfig,
  };
};
