export const formatTemp = (val: number | undefined): string => {
  if (val === undefined || val === null) return 'N/A';
  // Assuming input is Celsius, convert to Fahrenheit
  const c = val;
  const f = (c * (9 / 5)) + 32;
  return `${f.toFixed(1)}°F / ${c.toFixed(1)}°C`;
};

export const formatHumidity = (val: number | undefined): string => {
  return val !== undefined ? `${val.toFixed(1)}%` : 'N/A';
};

export const formatWind = (val: number | undefined): string => {
  return val !== undefined ? `${val.toFixed(1)} meters per sec` : 'N/A';
};

export const formatDateTime = (isoString: string | undefined): string => {
  if (!isoString) return 'N/A';
  const date = new Date(isoString);
  return new Intl.DateTimeFormat('en-US', {
    hour: 'numeric', minute: 'numeric',
    month: 'short', day: 'numeric', year: 'numeric'
  }).format(date);
};
