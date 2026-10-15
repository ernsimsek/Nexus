import React, { createContext, useContext, useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { DEFAULT_SETTINGS, loadSettings, saveSettings } from '@/game/session/settingsStorage';

const SettingsContext = createContext({ settings: DEFAULT_SETTINGS, updateSetting: (_key, _value) => {} });

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(loadSettings);

  useEffect(() => { saveSettings(settings); }, [settings]);

  useEffect(() => {
    document.documentElement.dataset.particles = settings.particleEffects ? 'on' : 'off';
  }, [settings.particleEffects]);

  const updateSetting = (key, value) => {
    if (!(key in DEFAULT_SETTINGS) || typeof value !== 'boolean') return;
    setSettings(current => ({
      ...current,
      particleEffects: key === 'particleEffects' ? value : current.particleEffects,
      glowEffects: key === 'glowEffects' ? value : current.glowEffects,
      cardAnimations: key === 'cardAnimations' ? value : current.cardAnimations,
      reducedMotion: key === 'reducedMotion' ? value : current.reducedMotion,
    }));
  };

  return (
    <SettingsContext.Provider value={{ settings, updateSetting }}>
      <MotionConfig reducedMotion={settings.reducedMotion ? 'always' : 'user'}>
        {children}
      </MotionConfig>
    </SettingsContext.Provider>
  );
}

export function useNexusSettings() {
  return useContext(SettingsContext);
}
