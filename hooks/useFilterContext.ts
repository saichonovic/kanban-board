'use client';

import { useState, useCallback, useEffect } from 'react';
import {
  FilterCriteria,
  FilterState,
  SavedFilter,
  FilterGroup,
  FilterOperator,
} from '@/lib/types';

const FILTER_STORAGE_KEY = 'kanban-filter-state';

export function useFilterContext() {
  const [filterState, setFilterState] = useState<FilterState>({
    activeFilters: [],
    operator: 'AND',
    savedFilters: [],
    isOpen: false,
  });

  const [isLoading, setIsLoading] = useState(true);

  // Load filter state from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem(FILTER_STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setFilterState(parsed);
      } catch (error) {
        console.error('Failed to parse saved filter state:', error);
      }
    }
    setIsLoading(false);
  }, []);

  // Save filter state to localStorage whenever it changes
  useEffect(() => {
    if (!isLoading) {
      localStorage.setItem(FILTER_STORAGE_KEY, JSON.stringify(filterState));
    }
  }, [filterState, isLoading]);

  const addFilter = useCallback((filter: FilterCriteria) => {
    setFilterState((prev) => ({
      ...prev,
      activeFilters: [...prev.activeFilters, filter],
    }));
  }, []);

  const removeFilter = useCallback((index: number) => {
    setFilterState((prev) => ({
      ...prev,
      activeFilters: prev.activeFilters.filter((_, i) => i !== index),
    }));
  }, []);

  const clearFilters = useCallback(() => {
    setFilterState((prev) => ({
      ...prev,
      activeFilters: [],
      currentFilterId: undefined,
    }));
  }, []);

  const setOperator = useCallback((operator: FilterOperator) => {
    setFilterState((prev) => ({
      ...prev,
      operator,
    }));
  }, []);

  const toggleFilterPanel = useCallback(() => {
    setFilterState((prev) => ({
      ...prev,
      isOpen: !prev.isOpen,
    }));
  }, []);

  const closeFilterPanel = useCallback(() => {
    setFilterState((prev) => ({
      ...prev,
      isOpen: false,
    }));
  }, []);

  const addSavedFilter = useCallback((filter: SavedFilter) => {
    setFilterState((prev) => ({
      ...prev,
      savedFilters: [...prev.savedFilters, filter],
    }));
  }, []);

  const removeSavedFilter = useCallback((filterId: string) => {
    setFilterState((prev) => ({
      ...prev,
      savedFilters: prev.savedFilters.filter((f) => f.id !== filterId),
      currentFilterId:
        prev.currentFilterId === filterId ? undefined : prev.currentFilterId,
    }));
  }, []);

  const setSavedFilters = useCallback((filters: SavedFilter[]) => {
    setFilterState((prev) => ({
      ...prev,
      savedFilters: filters,
    }));
  }, []);

  const applySavedFilter = useCallback((filterId: string) => {
    const filter = filterState.savedFilters.find((f) => f.id === filterId);
    if (filter) {
      // Convert filter group to individual criteria
      const criteria = flattenFilterGroup(filter.filterData);
      setFilterState((prev) => ({
        ...prev,
        activeFilters: criteria,
        operator: filter.filterData.operator,
        currentFilterId: filterId,
      }));
    }
  }, [filterState.savedFilters]);

  const getFilterGroup = useCallback((): FilterGroup | null => {
    if (filterState.activeFilters.length === 0) {
      return null;
    }

    return {
      operator: filterState.operator,
      criteria: filterState.activeFilters,
    };
  }, [filterState.activeFilters, filterState.operator]);

  return {
    filterState,
    isLoading,
    addFilter,
    removeFilter,
    clearFilters,
    setOperator,
    toggleFilterPanel,
    closeFilterPanel,
    addSavedFilter,
    removeSavedFilter,
    setSavedFilters,
    applySavedFilter,
    getFilterGroup,
  };
}

/**
 * Flatten a nested filter group into a flat array of criteria
 */
function flattenFilterGroup(group: FilterGroup): FilterCriteria[] {
  let criteria = [...group.criteria];

  if (group.children) {
    for (const child of group.children) {
      criteria = criteria.concat(flattenFilterGroup(child));
    }
  }

  return criteria;
}
