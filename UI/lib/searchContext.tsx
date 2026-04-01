import React, { createContext, useContext, useState, ReactNode } from 'react';

interface SearchResult {
  totalMentions: number;
  sentiment: {
    positive: number;
    negative: number;
    neutral: number;
  };
  timeframe: string;
  keywords: string[];
  sources: number;
  languages: string[];
}

interface GlobalSearchResult {
  query: string;
  totalMentions: number;
  sentiment: {
    positive: number;
    negative: number;
    neutral: number;
  };
  timestamp: Date;
  [key: string]: any;
}

export type RegionType = 'global' | 'africa' | 'eastAfrica' | 'rwanda';

interface SearchContextType {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  searchResults: SearchResult | null;
  setSearchResults: (results: SearchResult | null) => void;
  globalSearchResult: GlobalSearchResult | null;
  setGlobalSearchResult: (result: GlobalSearchResult | null) => void;
  isSearching: boolean;
  setIsSearching: (searching: boolean) => void;
  selectedRegion: RegionType;
  setSelectedRegion: (region: RegionType) => void;
}

const SearchContext = createContext<SearchContextType | undefined>(undefined);

export const useSearch = () => {
  const context = useContext(SearchContext);
  if (context === undefined) {
    throw new Error('useSearch must be used within a SearchProvider');
  }
  return context;
};

interface SearchProviderProps {
  children: ReactNode;
}

export const SearchProvider: React.FC<SearchProviderProps> = ({ children }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult | null>(null);
  const [globalSearchResult, setGlobalSearchResult] = useState<GlobalSearchResult | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedRegion, setSelectedRegion] = useState<RegionType>('global');

  return (
    <SearchContext.Provider
      value={{
        searchQuery,
        setSearchQuery,
        searchResults,
        setSearchResults,
        globalSearchResult,
        setGlobalSearchResult,
        isSearching,
        setIsSearching,
        selectedRegion,
        setSelectedRegion,
      }}
    >
      {children}
    </SearchContext.Provider>
  );
}; 