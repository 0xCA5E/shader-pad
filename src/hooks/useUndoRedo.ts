import { useState, useRef, useCallback } from 'react';

const MAX_HISTORY = 200;
const DEBOUNCE_MS = 250;

interface HistoryState {
  past: string[];
  present: string;
  future: string[];
}

export function useUndoRedo(initialValue: string) {
  const [history, setHistory] = useState<HistoryState>({
    past: [],
    present: initialValue,
    future: [],
  });
  
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSavedRef = useRef(initialValue);

  const setValue = useCallback((newValue: string, immediate = false) => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    const doUpdate = () => {
      setHistory(prev => {
        if (newValue === prev.present) return prev;
        
        const newPast = [...prev.past, prev.present].slice(-MAX_HISTORY);
        lastSavedRef.current = newValue;
        
        return {
          past: newPast,
          present: newValue,
          future: [],
        };
      });
    };

    if (immediate) {
      doUpdate();
    } else {
      setHistory(prev => ({ ...prev, present: newValue }));
      debounceRef.current = setTimeout(doUpdate, DEBOUNCE_MS);
    }
  }, []);

  const undo = useCallback(() => {
    setHistory(prev => {
      if (prev.past.length === 0) return prev;
      
      const newPast = prev.past.slice(0, -1);
      const newPresent = prev.past[prev.past.length - 1];
      
      return {
        past: newPast,
        present: newPresent,
        future: [prev.present, ...prev.future],
      };
    });
  }, []);

  const redo = useCallback(() => {
    setHistory(prev => {
      if (prev.future.length === 0) return prev;
      
      const [newPresent, ...newFuture] = prev.future;
      
      return {
        past: [...prev.past, prev.present],
        present: newPresent,
        future: newFuture,
      };
    });
  }, []);

  const reset = useCallback((value: string) => {
    lastSavedRef.current = value;
    setHistory({
      past: [],
      present: value,
      future: [],
    });
  }, []);

  return {
    value: history.present,
    setValue,
    undo,
    redo,
    reset,
    canUndo: history.past.length > 0,
    canRedo: history.future.length > 0,
  };
}
