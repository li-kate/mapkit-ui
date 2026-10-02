import { Box, FormControlLabel, Switch, Typography } from '@mui/material';
import Panel from '../Panel/Panel';
import type { LayerConfig } from '../../constants/layersConfig';

export interface LayersPanelProps {
  isOpen: boolean;
  togglePanel: () => void;
  layers: LayerConfig[];
  enabledLayers: Record<string, boolean>;
  onToggleLayer: (id: string, value: boolean) => void;
  /** Panel header title. */
  title?: string;
  /** Section heading above the switches. */
  sectionTitle?: string;
  /** Optional helper text shown above the switches. */
  description?: string;
}

/**
 * Shared Layers panel: a list of toggle switches for the provided map layers,
 * wrapped in the shared `Panel` shell. Apps supply their own layer registry and
 * enabled-state, so the body is identical across apps while the data differs.
 */
const LayersPanel = ({
  isOpen,
  togglePanel,
  layers,
  enabledLayers,
  onToggleLayer,
  title = 'Layers',
  sectionTitle = 'Add Layers',
  description,
}: LayersPanelProps) => {
  return (
    <Panel isOpen={isOpen} togglePanel={togglePanel} title={title}>
      <Box className="layers-container">
        {description && (
          <Typography variant="body2" color="textSecondary" className="layers-description" sx={{ mb: 2 }}>
            {description}
          </Typography>
        )}

        <Box className="sidebar-section">
          <Typography variant="subtitle1" gutterBottom>
            {sectionTitle}
          </Typography>
          {layers.map((layer) => (
            <FormControlLabel
              key={layer.id}
              control={
                <Switch
                  checked={enabledLayers[layer.id] || false}
                  onChange={(e) => onToggleLayer(layer.id, e.target.checked)}
                />
              }
              label={layer.name}
            />
          ))}
        </Box>
      </Box>
    </Panel>
  );
};

export default LayersPanel;
