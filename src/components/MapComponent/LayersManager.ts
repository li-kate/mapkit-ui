import Feature from 'ol/Feature';
import { asArray } from 'ol/color';
import GeoJSON from 'ol/format/GeoJSON';
import { LineString, MultiLineString, Polygon } from 'ol/geom';
import VectorLayer from 'ol/layer/Vector';
import VectorSource from 'ol/source/Vector';
import { Style, Icon, Circle as CircleStyle, Fill, Stroke } from 'ol/style';
import OLMap from 'ol/Map';
import type { FeatureLike } from 'ol/Feature';
import type { Coordinate } from 'ol/coordinate';
import type {
  GrayOutsideBoundaryOptions,
  HierarchicalConfig,
  LayerConfig,
  LayerStyle,
} from '../../constants/layersConfig';

const WEB_MERCATOR_WORLD_EXTENT = 20037508.342789244;
const MASK_Z_INDEX = 100;
const BOUNDARY_Z_INDEX = MASK_Z_INDEX + 1;

/**
 * LayerManager handles adding/removing GeoJSON vector layers on an OL map.
 * It supports:
 *  - Point layers with circle, SVG icon, or emoji styles
 *  - Line/polygon layers with stroke/fill
 *  - Hierarchical layers (parent/child visibility by zoom level)
 *  - Viewport-based feature filtering for performance
 */
export class LayerManager {
  private map: OLMap;
  private layers: Map<string, VectorLayer<VectorSource>> = new Map();
  private outsideMaskLayers: Map<string, VectorLayer<VectorSource>> = new Map();
  private rawFeatures: Map<string, Feature[]> = new Map();
  private layerConfigs: Map<string, LayerConfig> = new Map();
  private currentZoom: number = 0;
  private currentExtent: number[] = [];
  private viewportBuffer: number = 5000;
  private emojiCache: Map<string, Icon> = new Map();

  constructor(map: OLMap) {
    this.map = map;
    map.on('moveend', () => this.onViewChanged());
  }

  // ─── Public API ──────────────────────────────────────────────

  /**
   * Load a layer from a LayerConfig, fetch its GeoJSON, and add it to the map.
   */
  async addLayer(config: LayerConfig): Promise<VectorLayer<VectorSource> | null> {
    // Fetch or use inline GeoJSON
    let geojsonData: any;
    if (typeof config.data === 'string') {
      const res = await fetch(config.data);
      if (!res.ok) throw new Error(`Failed to fetch layer: ${config.id}`);
      geojsonData = await res.json();
    } else {
      geojsonData = config.data;
    }

    const features = new GeoJSON().readFeatures(geojsonData, {
      dataProjection: 'EPSG:4326',
      featureProjection: 'EPSG:3857',
    });

    // Store raw features and config for viewport/zoom filtering
    this.rawFeatures.set(config.id, features);
    this.layerConfigs.set(config.id, config);

    // Snapshot current view state
    const view = this.map.getView();
    this.currentZoom = view.getZoom() || 0;
    const size = this.map.getSize();
    this.currentExtent = size ? view.calculateExtent(size) : [];

    // Filter features for initial render
    let visibleFeatures = this.filterByViewport(features);
    if (config.hierarchy?.enabled) {
      visibleFeatures = this.filterByZoom(visibleFeatures, config.hierarchy, this.currentZoom);
    }

    const vectorSource = new VectorSource({ features: visibleFeatures });

    // Build style function
    const styleFn = this.buildStyleFunction(config);

    const vectorLayer = new VectorLayer({
      source: vectorSource,
      style: styleFn,
      properties: { layerId: config.id },
    });

    const outsideMaskLayer = this.createOutsideMaskLayer(config, features);
    if (outsideMaskLayer) {
      // The mask must be below its boundary so the LineStrings remain visible.
      outsideMaskLayer.setZIndex(MASK_Z_INDEX);
      vectorLayer.setZIndex(BOUNDARY_Z_INDEX);
      this.map.addLayer(outsideMaskLayer);
      this.outsideMaskLayers.set(config.id, outsideMaskLayer);
    }

    this.map.addLayer(vectorLayer);
    this.layers.set(config.id, vectorLayer);

    return vectorLayer;
  }

  /**
   * Remove a layer from the map and clean up all references.
   */
  removeLayer(layerId: string): void {
    const outsideMaskLayer = this.outsideMaskLayers.get(layerId);
    if (outsideMaskLayer) {
      this.map.removeLayer(outsideMaskLayer);
      this.outsideMaskLayers.delete(layerId);
    }

    const layer = this.layers.get(layerId);
    if (layer) {
      this.map.removeLayer(layer);
      this.layers.delete(layerId);
      this.rawFeatures.delete(layerId);
      this.layerConfigs.delete(layerId);
    }
  }

  hasLayer(layerId: string): boolean {
    return this.layers.has(layerId);
  }

  getLayer(layerId: string): VectorLayer<VectorSource> | undefined {
    return this.layers.get(layerId);
  }

  // ─── Style Building ──────────────────────────────────────────

  /**
   * Returns an OL style function for the given layer config.
   * Handles hierarchy (parent/child styles) and falls back to the base style.
   */
  private buildStyleFunction(config: LayerConfig): (feature: FeatureLike) => Style {
    // Pre-build the base style so we don't recreate it every render
    const baseStyle = this.createOLStyle(config.style, config.geometryType);

    return (feature: FeatureLike): Style => {
      const hierarchy = config.hierarchy;
      if (hierarchy?.enabled) {
        const featureType = (feature as any).get(hierarchy.typeField);
        if (featureType === hierarchy.parentType && hierarchy.parentStyle) {
          return this.createOLStyle(hierarchy.parentStyle, 'Point');
        }
        if (featureType === hierarchy.childType && hierarchy.childStyle) {
          return this.createOLStyle(hierarchy.childStyle, 'Point');
        }
      }
      return baseStyle;
    };
  }

  /**
   * Convert a LayerStyle config object into an OL Style.
   * Uses geometryType to decide between point styles and line/polygon styles.
   */
  private createOLStyle(styleConfig: LayerStyle, geometryType: string): Style {
    // Emoji icon (for hierarchy child styles, etc.)
    if (styleConfig.emoji) {
      return new Style({
        image: this.createEmojiIcon(styleConfig.emoji, styleConfig.iconScale || 0.8),
      });
    }

    // SVG / image icon
    if (styleConfig.iconSrc) {
      return new Style({
        image: new Icon({
          src: styleConfig.iconSrc,
          scale: styleConfig.iconScale || 0.5,
          anchor: [0.5, 0.5],        // center on the point
          anchorXUnits: 'fraction',
          anchorYUnits: 'fraction',
        }),
      });
    }

    // Point with explicit radius → circle marker
    if (geometryType === 'Point' && styleConfig.radius) {
      return new Style({
        image: new CircleStyle({
          radius: styleConfig.radius,
          fill: new Fill({ color: styleConfig.fill || '#FFD700' }),
          stroke: new Stroke({ color: styleConfig.stroke || '#FFFFFF', width: 1 }),
        }),
      });
    }

    // Line / Polygon / fallback
    return new Style({
      stroke: styleConfig.stroke
        ? new Stroke({
            color: styleConfig.stroke,
            width: styleConfig.lineWidth || 1,
            lineDash: styleConfig.lineDash,
          })
        : undefined,
      fill: styleConfig.fill
        ? new Fill({ color: styleConfig.fill })
        : undefined,
    });
  }

  /**
   * Builds one world-sized polygon with each closed LineString as a hole. This
   * is an "outside" mask: the holes, rather than the boundaries, are filled.
   */
  private createOutsideMaskLayer(
    config: LayerConfig,
    features: Feature[]
  ): VectorLayer<VectorSource> | null {
    const options = this.getGrayOutsideBoundaryOptions(config.grayOutsideBoundary);
    if (!options) return null;

    const rings = features.flatMap((feature) => this.getClosedLineRings(feature));
    if (!rings.length) return null;

    const worldRing: Coordinate[] = [
      [-WEB_MERCATOR_WORLD_EXTENT, -WEB_MERCATOR_WORLD_EXTENT],
      [WEB_MERCATOR_WORLD_EXTENT, -WEB_MERCATOR_WORLD_EXTENT],
      [WEB_MERCATOR_WORLD_EXTENT, WEB_MERCATOR_WORLD_EXTENT],
      [-WEB_MERCATOR_WORLD_EXTENT, WEB_MERCATOR_WORLD_EXTENT],
      [-WEB_MERCATOR_WORLD_EXTENT, -WEB_MERCATOR_WORLD_EXTENT],
    ];
    const maskFeature = new Feature({ geometry: new Polygon([worldRing, ...rings]) });
    const maskLayer = new VectorLayer({
      source: new VectorSource({ features: [maskFeature] }),
      style: new Style({ fill: new Fill({ color: this.toColor(options.color, options.opacity) }) }),
      properties: { isOutsideBoundaryMask: true },
    });

    return maskLayer;
  }

  private getGrayOutsideBoundaryOptions(
    setting: LayerConfig['grayOutsideBoundary']
  ): GrayOutsideBoundaryOptions | null {
    if (!setting) return null;
    return setting === true ? {} : setting;
  }

  private getClosedLineRings(feature: Feature): Coordinate[][] {
    const geometry = feature.getGeometry();
    if (geometry instanceof LineString) {
      const coordinates = geometry.getCoordinates();
      return this.isClosedRing(coordinates) ? [coordinates] : [];
    }
    if (geometry instanceof MultiLineString) {
      return geometry.getCoordinates().filter((coordinates) => this.isClosedRing(coordinates));
    }
    return [];
  }

  private isClosedRing(coordinates: Coordinate[]): boolean {
    if (coordinates.length < 4) return false;
    const first = coordinates[0];
    const last = coordinates[coordinates.length - 1];
    return first[0] === last[0] && first[1] === last[1];
  }

  private toColor(color = '#6B7280', opacity = 0.45): number[] {
    const normalizedOpacity = Math.min(1, Math.max(0, opacity));
    const [red, green, blue] = asArray(color);
    return [red, green, blue, normalizedOpacity];
  }

  private createEmojiIcon(emoji: string, scale: number): Icon {
    const cacheKey = `${emoji}_${scale}`;
    if (this.emojiCache.has(cacheKey)) {
      return this.emojiCache.get(cacheKey)!;
    }

    const canvas = document.createElement('canvas');
    const size = 48;
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    if (ctx) {
      ctx.clearRect(0, 0, size, size);
      ctx.font = `${size * 0.8}px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(emoji, size / 2, size / 2);
    }

    const icon = new Icon({
      img: canvas,
      scale,
      anchor: [0.5, 0.5],
      anchorXUnits: 'fraction',
      anchorYUnits: 'fraction',
    });

    this.emojiCache.set(cacheKey, icon);
    return icon;
  }

  // ─── Viewport & Zoom Filtering ───────────────────────────────

  /**
   * Called on every map moveend — re-filters features for all managed layers.
   */
  private onViewChanged(): void {
    const view = this.map.getView();
    this.currentZoom = view.getZoom() || 0;
    const size = this.map.getSize();
    this.currentExtent = size ? view.calculateExtent(size) : [];

    this.layers.forEach((_layer, layerId) => {
      const raw = this.rawFeatures.get(layerId);
      const config = this.layerConfigs.get(layerId);
      if (!raw || !config) return;

      let filtered = this.filterByViewport(raw);
      if (config.hierarchy?.enabled) {
        filtered = this.filterByZoom(filtered, config.hierarchy, this.currentZoom);
      }

      const source = _layer.getSource();
      if (source) {
        source.clear();
        source.addFeatures(filtered);
      }
    });
  }

  private filterByViewport(features: Feature[]): Feature[] {
    if (this.currentExtent.length !== 4) return features;

    const buf = this.viewportBuffer;
    const ext = [
      this.currentExtent[0] - buf,
      this.currentExtent[1] - buf,
      this.currentExtent[2] + buf,
      this.currentExtent[3] + buf,
    ];

    return features.filter((f) => {
      const geom = f.getGeometry();
      if (!geom) return false;
      const e = geom.getExtent();
      return e[0] <= ext[2] && e[2] >= ext[0] && e[1] <= ext[3] && e[3] >= ext[1];
    });
  }

  private filterByZoom(
    features: Feature[],
    hierarchy: HierarchicalConfig,
    zoom: number
  ): Feature[] {
    if (zoom < hierarchy.parentZoomThreshold) {
      return [];
    }
    if (zoom < hierarchy.childZoomThreshold) {
      return features.filter((f) => f.get(hierarchy.typeField) === hierarchy.parentType);
    }
    return features;
  }
}
