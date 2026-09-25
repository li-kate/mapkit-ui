import { Box, FormControl, FormControlLabel, Radio, RadioGroup, styled, Typography } from '@mui/material';
import { useEffect, useState } from 'react';
import { DEFAULT_MAP_STYLE, type MapStyle, orderedMapStyles, thumbnailUrls } from '../../constants/mapStyles';

interface MapDisplaySettingProps {
  defaultStyle?: MapStyle;
  onChange?: (style: MapStyle) => void;
}

const ThumbnailContainer = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  margin: theme.spacing(1, 0),
  padding: theme.spacing(1),
  borderRadius: theme.shape.borderRadius,
  cursor: 'pointer',
  transition: 'all 0.2s',
  '&:hover': {
    backgroundColor: theme.palette.action.hover,
  },
  '&.selected': {
    backgroundColor: theme.palette.action.selected,
    border: `1px solid ${theme.palette.primary.main}`,
  },
}));

const ThumbnailImage = styled('img')({
  width: '100%',
  height: '80px',
  objectFit: 'cover',
  borderRadius: '4px',
  border: '1px solid #ddd',
});

const MapDisplaySetting = ({ defaultStyle = DEFAULT_MAP_STYLE, onChange }: MapDisplaySettingProps) => {
  const [selectedStyle, setSelectedStyle] = useState<MapStyle>(defaultStyle);

  useEffect(() => {
    setSelectedStyle(defaultStyle);
  }, [defaultStyle]);

  const handleStyleChange = (style: MapStyle) => {
    setSelectedStyle(style);
    onChange?.(style);
  };

  return (
    <Box className="sidebar-section">
      <FormControl component="fieldset" fullWidth>
        <RadioGroup
          aria-label="map style"
          name="map-style"
          value={selectedStyle}
          sx={{ gap: 1 }}
        >
        {orderedMapStyles.map((style) => (
          <ThumbnailContainer
            key={style}
            className={selectedStyle === style ? 'selected' : ''}
            onClick={() => handleStyleChange(style)}
          >
            <ThumbnailImage src={thumbnailUrls[style]} alt={`${style} map style preview`} />
            <FormControlLabel
              value={style}
              control={<Radio size="small" />}
              label={
                <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                  <Typography variant="body2" sx={{ textTransform: 'capitalize' }}>
                    {style}
                  </Typography>
                </Box>
              }
              sx={{ width: '100%', ml: 0.5, mt: 1 }}
            />
          </ThumbnailContainer>
        ))}
        </RadioGroup>
      </FormControl>
    </Box>
  );
};

export default MapDisplaySetting;
