import { type ReactNode } from 'react';
import { Box, Typography } from '@mui/material';
import Panel from '../Panel/Panel';
import MapDisplaySetting from '../MapDisplaySetting/MapDisplaySetting';
import type { MapStyle } from '../../constants/mapStyles';

export interface MapSettingsPanelProps {
  isOpen: boolean;
  togglePanel: () => void;
  defaultStyle: MapStyle;
  onMapStyleChange: (style: MapStyle) => void;
  /** Panel header title. */
  title?: string;
  /** Section heading above the map-style picker. */
  mapStyleLabel?: string;
  /**
   * App-specific settings rendered above the Map Style section (e.g. Cool
   * Routes' distance/temperature unit toggles). Omit for a map-style-only
   * settings panel (haqathon).
   */
  children?: ReactNode;
}

/**
 * Shared Settings panel built around the map-style picker, wrapped in the
 * shared `Panel` shell. Apps may inject extra settings controls via `children`,
 * so a map-style-only settings panel and a richer one share the same body.
 */
const MapSettingsPanel = ({
  isOpen,
  togglePanel,
  defaultStyle,
  onMapStyleChange,
  title = 'Settings',
  mapStyleLabel = 'Map Style',
  children,
}: MapSettingsPanelProps) => {
  return (
    <Panel isOpen={isOpen} togglePanel={togglePanel} title={title}>
      {children}

      <Box className="sidebar-section">
        <Typography variant="subtitle1" gutterBottom>
          {mapStyleLabel}
        </Typography>
        <MapDisplaySetting
          defaultStyle={defaultStyle}
          onChange={(style) => {
            onMapStyleChange(style);
          }}
        />
      </Box>
    </Panel>
  );
};

export default MapSettingsPanel;
