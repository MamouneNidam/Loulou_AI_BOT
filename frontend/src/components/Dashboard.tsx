import { useState } from 'react';
import {
  WeatherWidget,
  CalendarWidget,
  WardrobeWidget,
  InspirationsWidget,
  OutfitOfDayWidget,
  ChatWidget,
} from './widgets';
import {
  mockWeather,
  mockOutfitSuggestions,
  mockWardrobe,
  mockCalendarOutfits,
  mockInspirations,
} from '../data/mockData';
import type { OutfitSuggestion } from '../types';
import './Dashboard.css';

export const Dashboard = () => {
  const [currentOutfit, setCurrentOutfit] = useState<OutfitSuggestion>(mockOutfitSuggestions[0]);
  const [outfitIndex, setOutfitIndex] = useState(0);

  const handleRefreshOutfit = () => {
    const nextIndex = (outfitIndex + 1) % mockOutfitSuggestions.length;
    setOutfitIndex(nextIndex);
    setCurrentOutfit(mockOutfitSuggestions[nextIndex]);
  };

  const handleOutfitSuggestion = (outfit: OutfitSuggestion) => {
    setCurrentOutfit(outfit);
  };

  return (
    <main className="dashboard">
      {/* Hero Section - Outfit du jour */}
      <section className="section-hero">
        <OutfitOfDayWidget
          outfit={currentOutfit}
          onRefresh={handleRefreshOutfit}
        />
      </section>

      {/* Section principale - 2 colonnes */}
      <section className="section-main">
        <div className="main-left">
          <ChatWidget onOutfitSuggestion={handleOutfitSuggestion} />
        </div>
        <div className="main-right">
          <WeatherWidget weather={mockWeather} />
          <CalendarWidget outfits={mockCalendarOutfits} />
        </div>
      </section>

      {/* Section secondaire */}
      <section className="section-secondary">
        <WardrobeWidget items={mockWardrobe} />
        <InspirationsWidget inspirations={mockInspirations} />
      </section>
    </main>
  );
};
