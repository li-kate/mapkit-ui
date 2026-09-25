import Map from 'ol/Map';
import View from 'ol/View';
import Overlay from 'ol/Overlay';
import { defaults as defaultControls } from 'ol/control';
import Zoom from 'ol/control/Zoom';
import type BaseLayer from 'ol/layer/Base';
import VectorLayer from 'ol/layer/Vector';
import { fromLonLat, toLonLat, transform } from 'ol/proj';
import { getCenter } from 'ol/extent';
import 'ol/ol.css';
import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
} from 'react';
import type { LayerConfig } from '../../constants/layersConfig';
import { DEFAULT_MAP_STYLE, createBaseLayer, type MapStyle } from '../../constants/mapStyles';
import { LayerManager } from './LayersManager';
import './MapComponent.css';

/**
 * Imperative handle exposed to consumers so they can compose their own layers
 * (routes, markers, GPS dot, etc.) on top of the base map without the base map
 * needing to know about those app-specific concerns.
 */
export interface MapHandle {
  /** The underlying OpenLayers map instance, once initialized. */
  getMap: () => Map | null;
  /** Programmatically move/zoom the view. */
  setCenter: (center: [number, number], zoom?: number) => void;
  /** Hide the feature popup, if shown. */
  closePopup: () => void;
}

/**
 * Optional hook for adding an "action" (e.g. a pick button) to a feature popup.
 * When provided and the clicked layer is `isPickable`, the returned HTML is
 * appended to the popup and the click is dispatched back with the coordinate.
 */
export interface PopupPickHandler {
  /** Extra HTML appended below the formatted popup body. */
  renderAction: (coords: { lat: number; lng: number }) => string;
  /** CSS selector for the action element inside the rendered HTML. */
  actionSelector: string;
  /** Called when the action element is clicked. */
  onAction: (coords: { lat: number; lng: number }) => void;
}

export interface MapComponentProps {
  center?: [number, number];
  zoom?: number;
  mapStyle?: MapStyle;
  /** Declarative GeoJSON layers rendered and managed by the base map. */
  layers?: LayerConfig[];
  /** Optional popup action wiring (kept app-agnostic via callbacks). */
  popupPickHandler?: PopupPickHandler;
  /** Fired when the map finishes moving; reports the new center in lon/lat. */
  onViewportChange?: (center: { lat: number; lng: number }) => void;
  /** Fired once the OL map instance has been created. */
  onMapReady?: (map: Map) => void;
  /** Rendered inside the map container (e.g. app-specific overlay buttons). */
  children?: React.ReactNode;
}

const DEFAULT_CENTER: [number, number] = [33.749, -84.388];

const MapComponent = forwardRef<MapHandle, MapComponentProps>(function MapComponent(
  {
    center = DEFAULT_CENTER,
    zoom = 13,
    mapStyle = DEFAULT_MAP_STYLE,
    layers = [],
    popupPickHandler,
    onViewportChange,
    onMapReady,
    children,
  },
  ref
) {
  const mapRef = useRef<Map | null>(null);
  const mapElRef = useRef<HTMLDivElement | null>(null);
  const baseLayerRef = useRef<BaseLayer | null>(null);
  const isFirstStyleRun = useRef(true);
  const overlayRef = useRef<Overlay | null>(null);
  const popupElRef = useRef<HTMLDivElement | null>(null);
  const layerManagerRef = useRef<LayerManager | null>(null);
  const vectorLayersRef = useRef<Record<string, VectorLayer>>({});

  useImperativeHandle(ref, () => ({
    getMap: () => mapRef.current,
    setCenter: (c, z) => {
      const map = mapRef.current;
      if (!map) return;
      map.getView().animate({ center: fromLonLat([c[1], c[0]]), zoom: z, duration: 500 });
    },
    closePopup: () => overlayRef.current?.setPosition(undefined),
  }), []);

  // Initialize the map once.
  useEffect(() => {
    if (!mapElRef.current) return;

    const baseLayer = createBaseLayer(mapStyle);
    baseLayerRef.current = baseLayer;

    const map = new Map({
      target: mapElRef.current,
      layers: [baseLayer],
      view: new View({
        center: fromLonLat([center[1], center[0]]),
        zoom,
      }),
      controls: defaultControls().extend([new Zoom()]),
    });

    mapRef.current = map;
    layerManagerRef.current = new LayerManager(map);
    onMapReady?.(map);

    return () => {
      map.setTarget(undefined);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Recenter when `center` changes.
  useEffect(() => {
    if (!mapRef.current || !center) return;
    mapRef.current.getView().animate({
      center: fromLonLat([center[1], center[0]]),
      zoom,
      duration: 500,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [center]);

  // Swap the base layer when the style changes.
  useEffect(() => {
    if (isFirstStyleRun.current) {
      isFirstStyleRun.current = false;
      return;
    }
    const map = mapRef.current;
    const oldBaseLayer = baseLayerRef.current;
    if (!map || !oldBaseLayer) return;

    const newBaseLayer = createBaseLayer(mapStyle);
    const layersCollection = map.getLayers();
    const index = layersCollection.getArray().indexOf(oldBaseLayer);

    if (index !== -1) {
      layersCollection.setAt(index, newBaseLayer);
    } else {
      layersCollection.insertAt(0, newBaseLayer);
    }

    oldBaseLayer.dispose();
    baseLayerRef.current = newBaseLayer;
  }, [mapStyle]);

  // Manage declarative GeoJSON layers via the LayerManager.
  useEffect(() => {
    const lm = layerManagerRef.current;
    if (!lm) return;

    const activeIds = new Set(layers.map((l) => l.id));

    Object.keys(vectorLayersRef.current).forEach((id) => {
      if (!activeIds.has(id)) {
        lm.removeLayer(id);
        delete vectorLayersRef.current[id];
      }
    });

    let cancelled = false;

    const addNewLayers = async () => {
      for (const layerConfig of layers) {
        if (cancelled) return;

        if (vectorLayersRef.current[layerConfig.id] && lm.hasLayer(layerConfig.id)) {
          continue;
        }
        if (vectorLayersRef.current[layerConfig.id] && !lm.hasLayer(layerConfig.id)) {
          delete vectorLayersRef.current[layerConfig.id];
        }

        try {
          const olLayer = await lm.addLayer(layerConfig);
          if (cancelled) {
            lm.removeLayer(layerConfig.id);
            return;
          }
          if (olLayer) {
            vectorLayersRef.current[layerConfig.id] = olLayer;
          }
        } catch (error) {
          console.error(`Error loading layer ${layerConfig.id}`, error);
        }
      }
    };

    addNewLayers();

    return () => {
      cancelled = true;
    };
  }, [layers]);

  // Popup overlay lifecycle.
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (!popupElRef.current) {
      const div = document.createElement('div');
      div.className = 'ol-popup';
      document.body.appendChild(div);
      popupElRef.current = div;
    }

    const overlay = new Overlay({
      element: popupElRef.current,
      positioning: 'bottom-center',
      stopEvent: true,
      offset: [0, -10],
    });
    map.addOverlay(overlay);
    overlayRef.current = overlay;

    return () => {
      if (overlayRef.current) {
        map.removeOverlay(overlayRef.current);
        overlayRef.current = null;
      }
      if (popupElRef.current?.parentNode) {
        popupElRef.current.parentNode.removeChild(popupElRef.current);
        popupElRef.current = null;
      }
    };
  }, [mapRef.current]);

  // Feature click → popup, and hover → pointer cursor. Only configured
  // (managed) layers participate, so basemap roads/polygons are ignored.
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const configuredLayers = () => Object.values(vectorLayersRef.current || {});

    const handleClick = (evt: any) => {
      let found = false;
      map.forEachFeatureAtPixel(
        evt.pixel,
        (feature: any, layer: any) => {
          found = true;
          const geometry = feature.getGeometry();
          if (!geometry) return;

          const props = feature.getProperties();
          const { geometry: _g, ...rest } = props;

          const layerId = Object.entries(vectorLayersRef.current || {}).find(
            ([, l]) => l === layer
          )?.[0];
          const layerConfig = layers.find((l) => l.id === layerId);

          if (!popupElRef.current || !overlayRef.current) return;

          if (layerConfig?.popupFormatter) {
            let popupHtml = layerConfig.popupFormatter(rest);

            if (layerConfig.isPickable && popupPickHandler) {
              const featureCoords =
                geometry.getType() === 'Point'
                  ? geometry.getCoordinates()
                  : getCenter(geometry.getExtent());
              const lonLat = transform(featureCoords, 'EPSG:3857', 'EPSG:4326');
              const coords = { lat: lonLat[1], lng: lonLat[0] };

              popupHtml = `
                <div class="popup-content-wrapper">
                  <div class="popup-main-body">${popupHtml}</div>
                  ${popupPickHandler.renderAction(coords)}
                </div>
              `;
              popupElRef.current.innerHTML = popupHtml;

              const actionEl = popupElRef.current.querySelector(popupPickHandler.actionSelector);
              if (actionEl) {
                const fresh = actionEl.cloneNode(true);
                actionEl.parentNode?.replaceChild(fresh, actionEl);
                fresh.addEventListener('click', (e: Event) => {
                  e.preventDefault();
                  e.stopPropagation();
                  popupPickHandler.onAction(coords);
                  overlayRef.current?.setPosition(undefined);
                });
              }
            } else {
              popupElRef.current.innerHTML = popupHtml;
            }

            overlayRef.current.setPosition(evt.coordinate);
          } else {
            overlayRef.current.setPosition(undefined);
          }
        },
        {
          hitTolerance: 5,
          layerFilter: (layer) => configuredLayers().includes(layer as any),
        }
      );

      if (!found) overlayRef.current?.setPosition(undefined);
    };

    const handlePointerMove = (evt: any) => {
      if (evt.dragging) return;
      let showPointer = false;
      map.forEachFeatureAtPixel(
        evt.pixel,
        (_feature: any, layer: any) => {
          const layerId = layer?.get?.('layerId');
          const layerConfig = layers.find((l) => l.id === layerId);
          if (layerConfig?.popupFormatter) showPointer = true;
        },
        {
          hitTolerance: 5,
          layerFilter: (layer) => configuredLayers().includes(layer as any),
        }
      );
      const target = map.getTargetElement();
      if (target) target.style.cursor = showPointer ? 'pointer' : '';
    };

    map.on('singleclick', handleClick);
    map.on('pointermove', handlePointerMove);
    return () => {
      map.un('singleclick', handleClick);
      map.un('pointermove', handlePointerMove);
    };
  }, [layers, popupPickHandler]);

  // Report viewport changes.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !onViewportChange) return;

    const handleMoveEnd = () => {
      const centerCoord = map.getView().getCenter();
      if (!centerCoord) return;
      const [lon, lat] = toLonLat(centerCoord);
      onViewportChange({ lat, lng: lon });
    };

    map.on('moveend', handleMoveEnd);
    handleMoveEnd();
    return () => {
      map.un('moveend', handleMoveEnd);
    };
  }, [onViewportChange]);

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <div ref={mapElRef} id="map" />
      {children}
    </div>
  );
});

export default MapComponent;
