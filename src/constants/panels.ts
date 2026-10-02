import type { ReactNode } from 'react';

/**
 * Generic panel registry primitives shared across apps.
 *
 * Each app defines its own set of panel ids (a string union) and provides a
 * registry of `PanelConfig` describing each panel's title, icon, and ordering.
 * The shared `usePanelManager` hook and `PanelToggleButtons` component are
 * generic over that id type, so apps fully own which panels exist while sharing
 * the management + toggle-button behavior.
 */
export interface PanelConfig<Id extends string = string> {
  id: Id;
  title: string;
  order: number;
  icon: ReactNode;
  closeOnMobile?: boolean;
}

/**
 * Sort an app's panel registry by its `order` field.
 */
export const getSortedPanels = <Id extends string>(
  panelConfig: Record<Id, PanelConfig<Id>>,
): PanelConfig<Id>[] => {
  return Object.values<PanelConfig<Id>>(panelConfig).sort((a, b) => a.order - b.order);
};
