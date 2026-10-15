import React from 'react';
import { motion } from 'framer-motion';
import { Bell, Info, Languages, Monitor, Palette, Volume2 } from 'lucide-react';
import PageShell from '@/components/game/PageShell';
import GlassPanel from '@/components/game/GlassPanel';
import { Switch } from '@/components/ui/switch';
import { useNexusSettings } from '@/components/game/SettingsProvider';
import { useLocale } from '@/i18n/LocaleProvider';

function SettingRow({ icon: Icon, label, description, children }) {
  const { t } = useLocale();
  return (
    <div className="flex items-center justify-between gap-4 py-4 border-b border-white/[0.03] last:border-0">
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <div className="p-2 rounded-lg bg-white/[0.03] text-muted-foreground shrink-0"><Icon className="w-4 h-4" /></div>
        <div className="min-w-0">
          <div className="text-sm font-body text-foreground">{t(label)}</div>
          {description && <div className="text-xs text-muted-foreground font-body mt-0.5">{t(description)}</div>}
        </div>
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

function UnavailableSetting({ icon: Icon, title, description }) {
  const { t } = useLocale();
  return (
    <GlassPanel className="p-6">
      <h3 className="text-sm font-display font-bold text-foreground mb-2 flex items-center gap-2"><Icon className="w-4 h-4 text-muted-foreground" />{t(title)}</h3>
      <p className="text-xs text-muted-foreground font-body leading-relaxed">{t(description)}</p>
    </GlassPanel>
  );
}

export default function SettingsPage() {
  const { t, locale, setLocale } = useLocale();
  const { settings, updateSetting } = useNexusSettings();

  return (
    <PageShell title="Settings" subtitle="Customize this local game experience">
      <div className="max-w-2xl mx-auto space-y-6">
        <GlassPanel className="p-6">
          <SettingRow icon={Languages} label="Language" description="Choose the language used across the game.">
          <select id="locale-select" aria-label={t("Language")} value={locale} onChange={event => setLocale(event.target.value)} className="w-full sm:w-56 rounded-lg border border-white/10 bg-background px-3 py-2 text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nexus-cyan">
            <option value="en">English</option>
            <option value="tr">Türkçe</option>
          </select>
          </SettingRow>
        </GlassPanel>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <GlassPanel className="p-6" glow glowColor="violet">
            <h3 className="text-sm font-display font-bold text-foreground mb-2 flex items-center gap-2"><Palette className="w-4 h-4 text-nexus-violet" />{t("Visual Effects")}</h3>
            <SettingRow icon={Monitor} label="Particle Effects" description="Floating particle animations in backgrounds">
              <Switch aria-label={t('Particle Effects')} checked={settings.particleEffects} onCheckedChange={value => updateSetting('particleEffects', value)} />
            </SettingRow>
            <SettingRow icon={Monitor} label="Glow Effects" description="Rarity-based card glow and lighting">
              <Switch aria-label={t('Glow Effects')} checked={settings.glowEffects} onCheckedChange={value => updateSetting('glowEffects', value)} />
            </SettingRow>
            <SettingRow icon={Monitor} label="Card Animations" description="3D tilt, hover, and card movement">
              <Switch aria-label={t('Card Animations')} checked={settings.cardAnimations} onCheckedChange={value => updateSetting('cardAnimations', value)} />
            </SettingRow>
            <SettingRow icon={Monitor} label="Reduced Motion" description="Reduce motion across animated pages">
              <Switch aria-label={t('Reduced Motion')} checked={settings.reducedMotion} onCheckedChange={value => updateSetting('reducedMotion', value)} />
            </SettingRow>
            <p className="text-[10px] text-muted-foreground/70 font-body mt-3">{t("Visual preferences are saved in this browser.")}</p>
          </GlassPanel>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <UnavailableSetting icon={Volume2} title="Audio" description="The current prototype has no music, voice, or sound-effect playback. Audio controls will be added when the game has sound assets." />
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <UnavailableSetting icon={Bell} title="Notifications" description="Push notifications and match invites require an online service, which is not connected in this local prototype." />
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <GlassPanel className="p-6">
            <h3 className="text-sm font-display font-bold text-foreground mb-3 flex items-center gap-2"><Info className="w-4 h-4 text-muted-foreground" />{t("About")}</h3>
            <div className="space-y-2 text-xs text-muted-foreground font-body">
              <div className="flex justify-between"><span>{t("Project stage")}</span><span className="text-foreground font-display">{t("Playable prototype")}</span></div>
              <div className="flex justify-between"><span>{t("Match mode")}</span><span className="text-nexus-cyan font-display">{t("Local vs AI")}</span></div>
              <div className="flex justify-between"><span>{t("Engine")}</span><span className="text-foreground font-display">{t("Nexus Game Engine")}</span></div>
            </div>
          </GlassPanel>
        </motion.div>
      </div>
    </PageShell>
  );
}
