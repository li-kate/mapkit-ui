// Public API for @li-kate/react-mapkit-ui — the shared base map and frontend
// building blocks used by the Cool Routes and Haqathon apps.

// Base map component (layered-composition friendly via its imperative handle).
export { default as MapComponent } from './components/MapComponent/MapComponent';
export type {
  MapComponentProps,
  MapHandle,
  PopupPickHandler,
} from './components/MapComponent/MapComponent';

// Generic GeoJSON layer manager (used internally by MapComponent, exported for
// advanced consumers that manage layers imperatively).
export { LayerManager } from './components/MapComponent/LayersManager';

// Map style picker UI.
export { default as MapDisplaySetting } from './components/MapDisplaySetting/MapDisplaySetting';

// Top navigation bar (left logo / center links / optional right logo).
export { default as NavBar } from './components/NavBar/NavBar';
export type { NavBarProps, NavBarLink, NavBarLogo } from './components/NavBar/NavBar';

// Shared About-page sections (team grid + member modal, acknowledgements,
// contact/privacy info). The app-specific narrative/inspiration sections stay
// in each app; only these common sections are shared.
export { default as TeamSection } from './components/AboutSections/TeamSection';
export type { TeamSectionProps } from './components/AboutSections/TeamSection';
export { default as AcknowledgementsSection } from './components/AboutSections/AcknowledgementsSection';
export type { AcknowledgementsSectionProps } from './components/AboutSections/AcknowledgementsSection';
export { default as InfoSection } from './components/AboutSections/InfoSection';
export type { InfoSectionProps } from './components/AboutSections/InfoSection';
export type { TeamMember } from './components/AboutSections/types';

// Shared slide-out panel shell (header, close "×", drag/snap, responsive).
export { default as Panel } from './components/Panel/Panel';
export type { PanelProps } from './components/Panel/Panel';

// Ready-made Layers and Settings panel bodies (wrapped in Panel).
export { default as LayersPanel } from './components/LayersPanel/LayersPanel';
export type { LayersPanelProps } from './components/LayersPanel/LayersPanel';
export { default as MapSettingsPanel } from './components/MapSettingsPanel/MapSettingsPanel';
export type { MapSettingsPanelProps } from './components/MapSettingsPanel/MapSettingsPanel';

// Registry-driven panel toggle buttons (desktop rail / mobile bottom bar).
export { default as PanelToggleButtons } from './components/PanelToggleButtons/PanelToggleButtons';
export type {
  PanelToggleButtonsProps,
  ExtraToggleButton,
} from './components/PanelToggleButtons/PanelToggleButtons';

// Single-active-panel manager hook (generic over the app's panel-id type).
export { usePanelManager } from './hooks/usePanelManager';
export type { UsePanelManagerProps } from './hooks/usePanelManager';

// Panel registry primitives.
export { getSortedPanels } from './constants/panels';
export type { PanelConfig } from './constants/panels';

// Map styles / base-layer helpers.
export {
  DEFAULT_MAP_STYLE,
  orderedMapStyles,
  thumbnailUrls,
  tileUrls,
  getMapLayerOrSource,
  isVectorStyle,
  createBaseLayer,
} from './constants/mapStyles';
export type { MapStyle } from './constants/mapStyles';

// Layer configuration types.
export type {
  GeometryType,
  LayerStyle,
  LayerConfig,
  HierarchicalConfig,
  GrayOutsideBoundaryOptions,
} from './constants/layersConfig';

// Style + popup utilities.
export { createLayerStyle } from './utils/styleFactory';
export {
  createPopupFormatter,
  formatFieldValue,
  FIELD_FORMATTERS,
} from './utils/popupFormatter';
export {
  formatTemp,
  formatHumidity,
  formatWind,
  formatDateTime,
} from './utils/formatters';
