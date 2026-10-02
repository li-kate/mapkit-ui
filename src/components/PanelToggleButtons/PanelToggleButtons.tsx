import { type ReactNode, useEffect, useState } from 'react';
import { getSortedPanels, type PanelConfig } from '../../constants/panels';
import './PanelToggleButtons.css';

/**
 * A button injected into the toggle bar in addition to the registry-driven
 * panel buttons (e.g. Cool Routes' "routes" button). On mobile it is inserted
 * after the first panel button; on desktop it is appended after all panels.
 */
export interface ExtraToggleButton {
  key: string;
  icon: ReactNode;
  isActive?: boolean;
  onClick: () => void;
  ariaLabel: string;
  title?: string;
}

export interface PanelToggleButtonsProps<Id extends string> {
  /** The app's panel registry — drives which buttons render and their order. */
  panels: Record<Id, PanelConfig<Id>>;
  activePanel: Id | null;
  onTogglePanel: (panel: Id) => void;
  /** Optional app-specific buttons (e.g. a route button). */
  extraButtons?: ExtraToggleButton[];
  /** Desktop-only horizontal offset applied while a panel is open. */
  openOffset?: string;
}

/**
 * Shared, registry-driven panel toggle buttons.
 *
 * Renders one button per panel in the app's registry, plus any `extraButtons`.
 * Layout switches between a desktop vertical rail and a mobile bottom bar. Apps
 * customize which buttons appear purely through the `panels` registry and
 * `extraButtons`, keeping the markup/behavior shared.
 */
const PanelToggleButtons = <Id extends string>({
  panels,
  activePanel,
  onTogglePanel,
  extraButtons = [],
  openOffset = '350px',
}: PanelToggleButtonsProps<Id>) => {
  const [isDesktop, setIsDesktop] = useState(window.innerWidth > 768);

  useEffect(() => {
    const handleResize = () => setIsDesktop(window.innerWidth > 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const offset = activePanel ? openOffset : '0';
  const sortedPanels = getSortedPanels(panels);

  const renderPanelButton = (panel: PanelConfig<Id>) => (
    <button
      key={panel.id}
      className={`sidebar-toggle-button ${isDesktop ? 'desktop' : 'mobile'} ${activePanel === panel.id ? 'active' : ''}`}
      onClick={() => onTogglePanel(panel.id)}
      aria-label={`Open ${panel.title}`}
      title={panel.title}
    >
      {panel.icon}
    </button>
  );

  const renderExtraButton = (btn: ExtraToggleButton) => (
    <button
      key={btn.key}
      className={`route-toggle-button ${isDesktop ? 'desktop' : 'mobile'} ${btn.isActive ? 'active' : ''}`}
      onClick={btn.onClick}
      aria-label={btn.ariaLabel}
      title={btn.title}
    >
      {btn.icon}
    </button>
  );

  const renderButtons = () => {
    if (isDesktop) {
      // Desktop: all panel buttons, then any extra buttons.
      return [
        ...sortedPanels.map(renderPanelButton),
        ...extraButtons.map(renderExtraButton),
      ];
    }

    // Mobile: first panel, then extra buttons, then remaining panels.
    const buttons: ReactNode[] = [];

    if (sortedPanels.length > 0) {
      buttons.push(renderPanelButton(sortedPanels[0]));
    }

    extraButtons.forEach(btn => buttons.push(renderExtraButton(btn)));

    for (let i = 1; i < sortedPanels.length; i++) {
      buttons.push(renderPanelButton(sortedPanels[i]));
    }

    return buttons;
  };

  return (
    <div
      className={`toggle-buttons-container ${isDesktop ? 'desktop' : 'mobile'}`}
      style={{
        transition: 'transform 300ms ease-out',
        ...(isDesktop ? { transform: `translateX(${offset})` } : {}),
      }}
    >
      {renderButtons()}
    </div>
  );
};

export default PanelToggleButtons;
