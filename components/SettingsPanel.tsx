"use client";

import { UserSettings } from "@/lib/types";
import { Modal } from "./Modal";
import { Bell, Moon, Sun, Monitor } from "lucide-react";
import { useTheme } from "@/lib/theme-context";

interface SettingsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  settings: UserSettings;
  onSettingsChange: (updates: Partial<UserSettings>) => void;
  onReset: () => void;
}

export function SettingsPanel({
  isOpen,
  onClose,
  settings,
  onSettingsChange,
  onReset,
}: SettingsPanelProps) {
  const { setTheme } = useTheme();
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Settings" size="md">
      <div className="space-y-6">
        {/* Theme Settings */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Sun size={18} className="text-gray-700 dark:text-gray-300" />
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
              Theme
            </h3>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {[
              { value: "light" as const, label: "Light", icon: Sun },
              { value: "dark" as const, label: "Dark", icon: Moon },
              { value: "system" as const, label: "System", icon: Monitor },
            ].map(({ value, label, icon: Icon }) => (
              <button
                key={value}
                onClick={() => {
                  onSettingsChange({ theme: value });
                  setTheme(value);
                }}
                className={`flex items-center justify-center flex-col gap-2 p-3 rounded-lg border-2 transition-smooth
                  ${
                    settings.theme === value
                      ? "border-purple-500 bg-purple-50 dark:bg-purple-900/20"
                      : "border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600"
                  }`}
              >
                <Icon size={20} />
                <span className="text-xs font-medium">{label}</span>
              </button>
            ))}
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
            Choose how the board appears
          </p>
        </div>

        {/* Column Width Settings */}
        <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
          <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-3">
            Default Column Width
          </label>
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <input
                type="range"
                min="300"
                max="500"
                step="20"
                value={settings.defaultColumnWidth}
                onChange={(e) =>
                  onSettingsChange({ defaultColumnWidth: parseInt(e.target.value) })
                }
                className="flex-1 h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer"
              />
              <span className="text-sm font-medium text-gray-900 dark:text-white w-14">
                {settings.defaultColumnWidth}px
              </span>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Adjust the width of your columns (300px - 500px)
            </p>
          </div>
        </div>

        {/* Notification Settings */}
        <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
          <div className="flex items-center gap-2 mb-4">
            <Bell size={18} className="text-gray-700 dark:text-gray-300" />
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
              Notifications
            </h3>
          </div>

          {/* In-App Notifications */}
          <div className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-gray-900/30 mb-3">
            <div>
              <p className="text-sm font-medium text-gray-900 dark:text-white">
                In-App Notifications
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Show notifications in the app
              </p>
            </div>
            <button
              onClick={() =>
                onSettingsChange({ notificationInApp: !settings.notificationInApp })
              }
              className={`relative w-12 h-7 rounded-full transition-smooth ${
                settings.notificationInApp ? "bg-green-500" : "bg-gray-300 dark:bg-gray-600"
              }`}
            >
              <div
                className={`absolute top-1 left-1 w-5 h-5 bg-white rounded-full transition-transform ${
                  settings.notificationInApp ? "translate-x-5" : ""
                }`}
              />
            </button>
          </div>

          {/* Email Notifications */}
          <div className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-gray-900/30 mb-3">
            <div>
              <p className="text-sm font-medium text-gray-900 dark:text-white">
                Email Notifications
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Receive email updates
              </p>
            </div>
            <button
              onClick={() =>
                onSettingsChange({ notificationEmail: !settings.notificationEmail })
              }
              className={`relative w-12 h-7 rounded-full transition-smooth ${
                settings.notificationEmail ? "bg-green-500" : "bg-gray-300 dark:bg-gray-600"
              }`}
            >
              <div
                className={`absolute top-1 left-1 w-5 h-5 bg-white rounded-full transition-transform ${
                  settings.notificationEmail ? "translate-x-5" : ""
                }`}
              />
            </button>
          </div>

          {/* Email Digest Frequency */}
          {settings.notificationEmail && (
            <div className="mt-3">
              <label className="block text-sm font-medium text-gray-900 dark:text-white mb-2">
                Email Digest Frequency
              </label>
              <select
                value={settings.emailDigestFrequency}
                onChange={(e) =>
                  onSettingsChange({
                    emailDigestFrequency: e.target.value as
                      | "immediate"
                      | "daily"
                      | "weekly"
                      | "never",
                  })
                }
                className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700
                           bg-white dark:bg-gray-800 text-gray-900 dark:text-white
                           focus:outline-none focus:ring-2 focus:ring-purple-500
                           dark:focus:ring-purple-400 text-sm"
              >
                <option value="immediate">Immediate</option>
                <option value="daily">Daily Digest</option>
                <option value="weekly">Weekly Digest</option>
                <option value="never">Never</option>
              </select>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="border-t border-gray-200 dark:border-gray-700 pt-4 flex gap-2">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-700
                       text-white font-medium transition-smooth"
          >
            Done
          </button>
          <button
            onClick={onReset}
            className="flex-1 px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700
                       text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-900/50
                       font-medium transition-smooth"
          >
            Reset
          </button>
        </div>
      </div>
    </Modal>
  );
}
