// Public API for @li-kate/mapkit-ui — the shared base map and frontend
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
