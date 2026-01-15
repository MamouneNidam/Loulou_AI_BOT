import type { WeatherData } from '../../hooks';
import './WeatherWidget.css';

interface WeatherWidgetProps {
  weather: WeatherData | null;
}

export const WeatherWidget = ({ weather }: WeatherWidgetProps) => {
  if (!weather) {
    return (
      <div className="weather-widget">
        <div className="weather-placeholder">
          <span className="placeholder-icon">🌍</span>
          <p>Dis-moi où tu es pour voir la météo !</p>
        </div>
      </div>
    );
  }

  return (
    <div className="weather-widget">
      <div className="weather-main">
        <span className="weather-temp">{weather.temperature}</span>
        <div className="weather-details">
          <span className="weather-condition">{weather.condition}</span>
          <span className="weather-location">{weather.city}</span>
        </div>
      </div>
      <div className="weather-wind">
        <span>Vent : {weather.wind}</span>
      </div>
    </div>
  );
};
