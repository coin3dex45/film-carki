'use client';

import type { Genre } from '@/core/types/movie';

interface UseFilterLogicParams {
  selectedGenres: number[];
  setSelectedGenres: (genres: number[] | ((prev: number[]) => number[])) => void;
  includeMovies: boolean;
  includeTVShows: boolean;
}

export const useFilterLogic = (params: UseFilterLogicParams) => {
  const { selectedGenres, setSelectedGenres, includeMovies, includeTVShows } = params;

  const toggleGenre = (genreId: number) => {
    if (genreId === -1) {
      setSelectedGenres([]);
      return;
    }
    
    setSelectedGenres((prev: number[]) => 
      prev.includes(genreId) 
        ? prev.filter((id: number) => id !== genreId)
        : [...prev, genreId]
    );
  };

  const canSpin = includeMovies || includeTVShows;

  return { toggleGenre, canSpin };
};
