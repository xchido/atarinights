import { create } from 'zustand';

interface AppState {
  // Search & Filter
  searchQuery: string;
  selectedRegion: string;
  selectedAgePolicy: string;
  showFoodOnly: boolean;
  showPinballOnly: boolean;
  showFreePlayOnly: boolean;
  showOpenNow: boolean;
  sortBy: 'name' | 'region';
  viewMode: 'grid' | 'list';

  // Map
  hoveredVenueId: number | null;
  selectedVenueId: number | null;
  showMap: boolean;

  // Audio
  audioEnabled: boolean;

  // Splash
  splashDismissed: boolean;

  // Easter eggs
  konamiActivated: boolean;
  staffPicksVisible: boolean;

  // Actions
  setSearchQuery: (q: string) => void;
  setSelectedRegion: (r: string) => void;
  setSelectedAgePolicy: (a: string) => void;
  toggleFoodOnly: () => void;
  togglePinballOnly: () => void;
  toggleFreePlayOnly: () => void;
  toggleOpenNow: () => void;
  setSortBy: (s: 'name' | 'region') => void;
  setViewMode: (m: 'grid' | 'list') => void;
  setHoveredVenueId: (id: number | null) => void;
  setSelectedVenueId: (id: number | null) => void;
  toggleMap: () => void;
  toggleAudio: () => void;
  dismissSplash: () => void;
  activateKonami: () => void;
  resetFilters: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  searchQuery: '',
  selectedRegion: 'All',
  selectedAgePolicy: 'All',
  showFoodOnly: false,
  showPinballOnly: false,
  showFreePlayOnly: false,
  showOpenNow: false,
  sortBy: 'name',
  viewMode: 'grid',
  hoveredVenueId: null,
  selectedVenueId: null,
  showMap: true,
  audioEnabled: false,
  splashDismissed: !!sessionStorage.getItem('splashDismissed'),
  konamiActivated: false,
  staffPicksVisible: false,

  setSearchQuery: (q) => set({ searchQuery: q }),
  setSelectedRegion: (r) => set({ selectedRegion: r }),
  setSelectedAgePolicy: (a) => set({ selectedAgePolicy: a }),
  toggleFoodOnly: () => set((s) => ({ showFoodOnly: !s.showFoodOnly })),
  togglePinballOnly: () => set((s) => ({ showPinballOnly: !s.showPinballOnly })),
  toggleFreePlayOnly: () => set((s) => ({ showFreePlayOnly: !s.showFreePlayOnly })),
  toggleOpenNow: () => set((s) => ({ showOpenNow: !s.showOpenNow })),
  setSortBy: (s) => set({ sortBy: s }),
  setViewMode: (m) => set({ viewMode: m }),
  setHoveredVenueId: (id) => set({ hoveredVenueId: id }),
  setSelectedVenueId: (id) => set({ selectedVenueId: id }),
  toggleMap: () => set((s) => ({ showMap: !s.showMap })),
  toggleAudio: () => set((s) => ({ audioEnabled: !s.audioEnabled })),
  dismissSplash: () => {
    sessionStorage.setItem('splashDismissed', 'true');
    set({ splashDismissed: true });
  },
  activateKonami: () => set({ konamiActivated: true, staffPicksVisible: true }),
  resetFilters: () => set({
    searchQuery: '',
    selectedRegion: 'All',
    selectedAgePolicy: 'All',
    showFoodOnly: false,
    showPinballOnly: false,
    showFreePlayOnly: false,
    showOpenNow: false,
  }),
}));
