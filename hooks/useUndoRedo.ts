import { useCallback, useRef, useState } from 'react';

/**
 * useUndoRedo - Generic hook for managing undo/redo history
 *
 * Tracks state changes and allows reverting or reapplying actions.
 * Uses a command pattern approach with separate undo and redo stacks.
 *
 * @param initialState - The initial state value
 * @param maxHistorySize - Maximum number of history entries to keep (default: 50)
 * @returns Object with state, setState, undo, redo, canUndo, canRedo, clearHistory
 */
export interface UndoRedoState<T> {
  state: T;
  setState: (newState: T | ((prev: T) => T)) => void;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  clearHistory: () => void;
  getHistory: () => { past: T[]; future: T[] };
}

export function useUndoRedo<T>(
  initialState: T,
  maxHistorySize: number = 50
): UndoRedoState<T> {
  // Current state
  const [state, setCurrentState] = useState<T>(initialState);

  // History stacks
  const undoStackRef = useRef<T[]>([]);
  const redoStackRef = useRef<T[]>([]);

  /**
   * Set state and update history stacks
   * When a new state is set, push current state to undo stack
   * and clear the redo stack
   */
  const setState = useCallback((newStateOrFn: T | ((prev: T) => T)) => {
    setCurrentState((prevState) => {
      const nextState = typeof newStateOrFn === 'function'
        ? (newStateOrFn as (prev: T) => T)(prevState)
        : newStateOrFn;

      // Only track history if state actually changed
      if (nextState !== prevState) {
        // Push current state to undo stack
        undoStackRef.current.push(prevState);

        // Limit history size
        if (undoStackRef.current.length > maxHistorySize) {
          undoStackRef.current.shift();
        }

        // Clear redo stack when new action is performed
        redoStackRef.current = [];
      }

      return nextState;
    });
  }, [maxHistorySize]);

  /**
   * Undo the last action
   * Pops from undo stack and pushes current state to redo stack
   */
  const undo = useCallback(() => {
    setCurrentState((prevState) => {
      if (undoStackRef.current.length === 0) {
        return prevState;
      }

      // Pop from undo stack
      const previousState = undoStackRef.current.pop();
      if (previousState === undefined) {
        return prevState;
      }

      // Push current state to redo stack
      redoStackRef.current.push(prevState);

      return previousState;
    });
  }, []);

  /**
   * Redo the last undone action
   * Pops from redo stack and pushes current state to undo stack
   */
  const redo = useCallback(() => {
    setCurrentState((prevState) => {
      if (redoStackRef.current.length === 0) {
        return prevState;
      }

      // Pop from redo stack
      const nextState = redoStackRef.current.pop();
      if (nextState === undefined) {
        return prevState;
      }

      // Push current state to undo stack
      undoStackRef.current.push(prevState);

      return nextState;
    });
  }, []);

  /**
   * Clear all history
   */
  const clearHistory = useCallback(() => {
    undoStackRef.current = [];
    redoStackRef.current = [];
  }, []);

  /**
   * Get current history state (useful for debugging)
   */
  const getHistory = useCallback(() => {
    return {
      past: [...undoStackRef.current],
      future: [...redoStackRef.current],
    };
  }, []);

  return {
    state,
    setState,
    undo,
    redo,
    canUndo: undoStackRef.current.length > 0,
    canRedo: redoStackRef.current.length > 0,
    clearHistory,
    getHistory,
  };
}
