import OSM from 'ol/source/OSM';
import XYZ from 'ol/source/XYZ';
import type BaseLayer from 'ol/layer/Base';
import LayerGroup from 'ol/layer/Group';
import TileLayer from 'ol/layer/Tile';
import * as olms from 'ol-mapbox-style';
import type TileSource from 'ol/source/Tile';
import type { TileCoord } from 'ol/tilecoord';

export type MapStyle = 'MapTiler Basic' | 'satellite' | 'OSM Bright' | 'dark' | 'Positron (light)';

export const DEFAULT_MAP_STYLE: MapStyle = 'OSM Bright';

const STADIA_API_KEY = import.meta.env.VITE_STADIA_API_KEY ?? '';

// Order of styles for display purposes
export const orderedMapStyles: MapStyle[] = [
  'OSM Bright',
  'MapTiler Basic',
  'satellite',
  'dark',
  'Positron (light)',
];

export const thumbnailUrls: Record<MapStyle, string> = {
  'MapTiler Basic': 'https://a.tile.openstreetmap.org/13/4093/2725.png',
  satellite: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/13/4093/2725',
  'OSM Bright': `https://tiles.stadiamaps.com/tiles/osm_bright/13/4093/2725.png?api_key=${STADIA_API_KEY}`,
  dark: 'https://a.basemaps.cartocdn.com/dark_all/13/4093/2725.png',
  'Positron (light)': 'https://a.basemaps.cartocdn.com/light_all/13/4093/2725.png',
};

export const tileUrls: Partial<Record<MapStyle, string>> = {
  'MapTiler Basic': 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
  satellite: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
  dark: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
  'Positron (light)': 'https://cartodb-basemaps-{s}.global.ssl.fastly.net/light_all/{z}/{x}/{y}.png',
};

// Styles rendered as vector (via ol-mapbox-style) instead of raster XYZ
const vectorStyleUrls: Partial<Record<MapStyle, string>> = {
  'OSM Bright': 'https://tiles.openfreemap.org/styles/bright',
};

const subdomainStyles: MapStyle[] = ['MapTiler Basic', 'dark', 'Positron (light)'];

/**
 * Returns either a raster TileSource (for TileLayer) or a vector LayerGroup
 * (populated via ol-mapbox-style) depending on the style.
 */
export const getMapLayerOrSource = (style: MapStyle): TileSource | LayerGroup => {
  const vectorUrl = vectorStyleUrls[style];
  if (vectorUrl) {
    const group = new LayerGroup({ properties: { isBaseMap: true } });
    void olms.apply(group, vectorUrl).then(() => {
      // `forEachFeatureAtPixel` receives the vector-tile child layers, not
      // this group. Mark each one so map-click picking can ignore basemap
      // roads, buildings, and land polygons.
      group.getLayers().forEach((layer) => layer.set('isBaseMap', true));
    });
    return group;
  }

  if (style === 'MapTiler Basic') {
    return new OSM();
  }

  if (subdomainStyles.includes(style)) {
    const subdomains = ['a', 'b', 'c'];
    return new XYZ({
      tileUrlFunction: (tileCoord: TileCoord) => {
        const [z, x, y] = tileCoord;
        const s = subdomains[(x + y + z) % subdomains.length];
        return tileUrls[style]!
          .replace('{s}', s)
          .replace('{z}', z.toString())
          .replace('{x}', x.toString())
          .replace('{y}', y.toString())
          .replace('{r}', '');
      },
    });
  }

  return new XYZ({ url: tileUrls[style]! });
};

export const isVectorStyle = (style: MapStyle): boolean => style in vectorStyleUrls;

// Returns a full BaseLayer (TileLayer or LayerGroup) ready to drop into map.getLayers()
export const createBaseLayer = (style: MapStyle): BaseLayer => {
  const sourceOrGroup = getMapLayerOrSource(style);
  if (sourceOrGroup instanceof LayerGroup) {
    return sourceOrGroup;
  }
  return new TileLayer({ source: sourceOrGroup });
};
