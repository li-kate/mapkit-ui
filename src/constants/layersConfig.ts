export type GeometryType =
  | 'Point'
  | 'MultiPoint'
  | 'LineString'
  | 'MultiLineString'
  | 'Polygon';

export interface LayerStyle {
  stroke?: string;
  fill?: string;
  radius?: number;
  emoji?: string;
  iconScale?: number;
  iconSrc?: string;
  lineWidth?: number;
  lineDash?: number[];
}

/**
 * Controls the optional mask drawn outside closed LineString boundaries.
 *
 * Open lines are never treated as boundaries. When a layer contains more than
 * one closed line, each line becomes an unmasked area (provided the areas do
 * not overlap or nest).
 */
export interface GrayOutsideBoundaryOptions {
  /** Fill color for the area outside the closed boundaries. */
  color?: string;
  /** Fill opacity from 0 (transparent) through 1 (opaque). */
  opacity?: number;
}

export interface HierarchicalConfig {
  enabled: boolean;
  parentType: string;
  childType: string;
  parentZoomThreshold: number;
  childZoomThreshold: number;
  typeField: string;
  parentStyle?: LayerStyle;
  childStyle?: LayerStyle;
}

export interface LayerConfig {
  id: string;
  name: string;
  geometryType: GeometryType;
  data: object | string;
  style: LayerStyle;
  popupColumns?: string[];
  popupFormatter?: (props: Record<string, any>) => string;
  isPickable?: boolean;
  defaultEnabled?: boolean;
  hierarchy?: HierarchicalConfig;
  /**
   * Draw a translucent mask outside this layer's closed LineStrings.
   * `true` uses the default gray; pass options to customize its appearance.
   */
  grayOutsideBoundary?: boolean | GrayOutsideBoundaryOptions;
}
