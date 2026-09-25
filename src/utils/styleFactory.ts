import { Circle as CircleStyle, Fill, Icon, Stroke, Style } from 'ol/style';
import type { LayerStyle } from '../constants/layersConfig';

export const createLayerStyle = (styleConfig: LayerStyle): Style => {
  return new Style({
    image: styleConfig.radius
      ? new CircleStyle({
          radius: styleConfig.radius,
          fill: new Fill({ color: styleConfig.fill }),
          stroke: new Stroke({ color: styleConfig.stroke, width: 1 }),
        })
      : styleConfig.iconSrc
      ? new Icon({
          src: styleConfig.iconSrc,
          scale: styleConfig.iconScale || 1,
          anchor: [0.5, 0.5],
        })
      : undefined,
    fill: styleConfig.fill ? new Fill({ color: styleConfig.fill }) : undefined,
    stroke: styleConfig.stroke
      ? new Stroke({
          color: styleConfig.stroke,
          width: styleConfig.lineWidth || 2,
          lineDash: styleConfig.lineDash,
        })
      : undefined,
  });
};
