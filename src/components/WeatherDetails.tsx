import type { WeatherDetailsProps } from '../types';
import { formatTemperature, getWeatherDescription } from '../utils';

export const WeatherDetails = ({ weather, units }: WeatherDetailsProps) => {
  const { tempC, code } = weather;
  const temp = formatTemperature(tempC, units);
  const description = getWeatherDescription(code);
  return (
    <div>
      <p>{temp}</p>
      <p>{description}</p>
    </div>
  );
};
