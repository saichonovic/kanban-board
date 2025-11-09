"use client";

import { useState, useCallback, useEffect } from "react";
import { UserSettings } from "@/lib/types";

const DEFAULT_SETTINGS: UserSettings = {
  theme: "light",
  defaultColumnWidth: 384, // w-96 in Tailwind = 24rem = 384px
  notificationEmail: false,
  notificationInApp: true,
  emailDigestFrequency: "daily",
};

const SETTINGS_STORAGE_KEY = "kanban_user_settings";

export function useSettings() {
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load settings from localStorage on mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const stored = localStorage.getItem(SETTINGS_STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored);
          setSettings({ ...DEFAULT_SETTINGS, ...parsed });
        }
      } catch (error) {
        console.error("Failed to load settings from localStorage:", error);
      }
      setIsLoaded(true);
    }
  }, []);

  // Save settings to localStorage whenever they change
  const updateSettings = useCallback((updates: Partial<UserSettings>) => {
    setSettings((prev) => {
      const newSettings = { ...prev, ...updates };
      if (typeof window !== "undefined") {
        try {
          localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(newSettings));
        } catch (error) {
          console.error("Failed to save settings to localStorage:", error);
        }
      }
      return newSettings;
    });
  }, []);

  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
    if (typeof window !== "undefined") {
      try {
        localStorage.removeItem(SETTINGS_STORAGE_KEY);
      } catch (error) {
        console.error("Failed to reset settings:", error);
      }
    }
  }, []);

  return {
    settings,
    updateSettings,
    resetSettings,
    isLoaded,
  };
}
