import { formatTemp, formatHumidity, formatWind, formatDateTime } from './formatters';

/**
 * Configuration for field formatting in popups
 * This allows easy customization of how different fields are displayed
 */
interface FieldFormatConfig {
  /** Function to format the value, or a string for simple field name mapping */
  formatter?: (value: any) => string;
  /** Label to display (defaults to field name) */
  label?: string;
  /** Whether to hide this field if value is null/undefined */
  hideIfEmpty?: boolean;
}

/**
 * Central registry of field formatters
 * Add new formatters here to make them available to all layers
 */
export const FIELD_FORMATTERS: Record<string, FieldFormatConfig> = {
  // Temperature fields
  temperature: {
    formatter: formatTemp,
    label: 'Temperature',
  },
  feels_like: {
    formatter: formatTemp,
    label: 'Feels Like',
  },
  temp_min: {
    formatter: formatTemp,
    label: 'Min Temperature',
  },
  temp_max: {
    formatter: formatTemp,
    label: 'Max Temperature',
  },

  // Humidity
  humidity: {
    formatter: formatHumidity,
    label: 'Humidity',
  },

  // Wind
  wind_speed: {
    formatter: formatWind,
    label: 'Wind Speed',
  },

  // Time fields
  timestamp: {
    formatter: formatDateTime,
    label: 'Time',
  },
  last_updated: {
    formatter: formatDateTime,
    label: 'Last Updated',
  },

  // Common fields
  stop_name: {
    label: 'Stop Name',
    hideIfEmpty: true,
  },
  stop_id: {
    label: 'Stop ID',
    hideIfEmpty: true,
  },
  name: {
    label: 'Name',
    hideIfEmpty: true,
  },
  id: {
    label: 'ID',
    hideIfEmpty: true,
  },
};

/**
 * Default formatter that handles basic field display
 * If a field has a registered formatter, use it
 * Otherwise, display the raw value with proper formatting
 */
export const formatFieldValue = (key: string, value: any): string => {
  // Handle null/undefined
  if (value === null || value === undefined) {
    return 'N/A';
  }

  // Check if we have a registered formatter for this field
  const formatterConfig = FIELD_FORMATTERS[key];
  if (formatterConfig?.formatter) {
    try {
      return formatterConfig.formatter(value);
    } catch (error) {
      console.warn(`Error formatting field ${key}:`, error);
      return String(value);
    }
  }

  // Handle arrays
  if (Array.isArray(value)) {
    return value.length > 0 ? value.join(', ') : 'Empty';
  }

  // Handle objects
  if (typeof value === 'object') {
    return JSON.stringify(value);
  }

  // Handle numbers with proper decimal places
  if (typeof value === 'number') {
    return Number.isInteger(value) ? value.toString() : value.toFixed(2);
  }

  // Handle boolean
  if (typeof value === 'boolean') {
    return value ? 'Yes' : 'No';
  }

  // Default: convert to string
  return String(value);
};

/**
 * Creates a popup formatter function for a layer
 * This is the main function you'll use in your layer configs
 */
export const createPopupFormatter = (
  fields?: string[] | Record<string, string>,
  customFormat?: (props: Record<string, any>) => string
) => {
  // If custom formatter is provided, use it directly
  if (customFormat) {
    return customFormat;
  }

  // If fields array is provided, create a formatted popup
  if (Array.isArray(fields)) {
    return (props: Record<string, any>) => {
      const lines: string[] = [];

      fields.forEach(field => {
        const config = FIELD_FORMATTERS[field];
        const label = config?.label || field.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
        const value = props[field];

        // Skip if value is empty and hideIfEmpty is true
        if (config?.hideIfEmpty && (value === null || value === undefined || value === '')) {
          return;
        }

        const formattedValue = formatFieldValue(field, value);
        lines.push(`<strong>${label}:</strong> ${formattedValue}`);
      });

      return lines.length > 0
        ? `<div class="popup-content">${lines.join('<br/>')}</div>`
        : '<div class="popup-content">No data available</div>';
    };
  }

  // If fields object is provided (field -> label mapping)
  if (fields && typeof fields === 'object') {
    return (props: Record<string, any>) => {
      const lines: string[] = [];

      Object.entries(fields).forEach(([field, label]) => {
        const value = props[field];
        const config = FIELD_FORMATTERS[field];

        // Skip if value is empty and hideIfEmpty is true
        if (config?.hideIfEmpty && (value === null || value === undefined || value === '')) {
          return;
        }

        const formattedValue = formatFieldValue(field, value);
        lines.push(`<strong>${label}:</strong> ${formattedValue}`);
      });

      return lines.length > 0
        ? `<div class="popup-content">${lines.join('<br/>')}</div>`
        : '<div class="popup-content">No data available</div>';
    };
  }

  // Default formatter that shows all non-geometry properties
  return (props: Record<string, any>) => {
    const lines: string[] = [];

    Object.entries(props).forEach(([key, value]) => {
      // Skip geometry and internal properties
      if (key === 'geometry' || key.startsWith('_')) {
        return;
      }

      const formattedValue = formatFieldValue(key, value);
      const label = FIELD_FORMATTERS[key]?.label || key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
      lines.push(`<strong>${label}:</strong> ${formattedValue}`);
    });

    return lines.length > 0
      ? `<div class="popup-content">${lines.join('<br/>')}</div>`
      : '<div class="popup-content">No properties available</div>';
  };
};
