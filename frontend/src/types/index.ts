export interface Message {
  id: string;
  content: string;
  sender: 'user' | 'bot';
  timestamp: Date;
  outfitSuggestion?: OutfitSuggestion;
}

export interface OutfitSuggestion {
  id: string;
  name: string;
  items: ClothingItem[];
  occasion: string;
  weather: string;
  date?: Date;
  saved?: boolean;
  spritesheet?: string;
}

export interface ClothingItem {
  id: string;
  name: string;
  type: 'top' | 'bottom' | 'shoes' | 'accessory' | 'outerwear';
  color: string;
  imageUrl?: string;
  brand?: string;
}

export interface WeatherInfo {
  temperature: number;
  condition: 'sunny' | 'cloudy' | 'rainy' | 'snowy' | 'windy';
  location: string;
  humidity?: number;
  windSpeed?: number;
  forecast?: WeatherForecast[];
}

export interface WeatherForecast {
  day: string;
  temperature: number;
  condition: WeatherInfo['condition'];
}

export interface UserPreferences {
  style: 'casual' | 'formal' | 'sporty' | 'elegant' | 'streetwear';
  favoriteColors: string[];
}

export interface WardrobeItem extends ClothingItem {
  addedAt: Date;
  timesWorn: number;
  lastWorn?: Date;
  favorite?: boolean;
}

export interface CalendarOutfit {
  date: Date;
  outfit: OutfitSuggestion;
  notes?: string;
}

export interface InspirationLook {
  id: string;
  name: string;
  imageUrl: string;
  tags: string[];
  saved?: boolean;
}
