import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Volume2, VolumeX, Music, Mic, Monitor, Palette, Bell, Shield, Info, Swords } from 'lucide-react';
import PageShell from '@/components/game/PageShell';
import GlassPanel from '@/components/game/GlassPanel';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';

function SettingRow({ icon: Icon, label, description, children }) {
  return (
    <div className="flex items-center justify-between gap-4 py-4 border-b border-white/[0.03] last:border-0">
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <div className="p-2 rounded-lg bg-white/[0.03] text-muted-foreground flex-shrink-0">
          <Icon className="w-4 h-4" />
        </div>
        <div className="min-w-0">
          <div className="text-sm font-body text-foreground">{label}</div>
          {description && <div className="text-xs text-muted-foreground font-body mt-0.5">{description}</div>}
        </div>
      </div>
      <div className="flex-shrink-0">{children}</div>
    </div>
  );
}

export default function SettingsPage() {
  const [masterVolume, setMasterVolume] = useState([70]);
  const [musicVolume, setMusicVolume] = useState([50]);
  const [sfxVolume, setSfxVolume] = useState([80]);
  const [voiceVolume, setVoiceVolume] = useState([60]);
  const [musicEnabled, setMusicEnabled] = useState(true);
  const [sfxEnabled, setSfxEnabled] = useState(true);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [particleEffects, setParticleEffects] = useState(true);
  const [glowEffects, setGlowEffects] = useState(true);
  const [cardAnimations, setCardAnimations] = useState(true);
  const [notifications, setNotifications] = useState(true);
  const [matchNotifs, setMatchNotifs] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);

  return (
    <PageShell title="Settings" subtitle="Customize your Nexus experience">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Audio */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <GlassPanel className="p-6" glow glowColor="cyan">
            <h3 className="text-sm font-display font-bold text-foreground mb-2 flex items-center gap-2">
              <Volume2 className="w-4 h-4 text-nexus-cyan" />
              Audio
            </h3>
            <div className="space-y-0">
              <SettingRow icon={Volume2} label="Master Volume" description={`${masterVolume[0]}%`}>
                <div className="w-32">
                  <Slider value={masterVolume} onValueChange={setMasterVolume} max={100} step={1} />
                </div>
              </SettingRow>
              <SettingRow icon={Music} label="Background Music" description={musicEnabled ? `${musicVolume[0]}%` : 'Disabled'}>
                <div className="flex items-center gap-3">
                  {musicEnabled && (
                    <div className="w-20">
                      <Slider value={musicVolume} onValueChange={setMusicVolume} max={100} step={1} />
                    </div>
                  )}
                  <Switch checked={musicEnabled} onCheckedChange={setMusicEnabled} />
                </div>
              </SettingRow>
              <SettingRow icon={Volume2} label="Sound Effects" description={sfxEnabled ? `${sfxVolume[0]}%` : 'Disabled'}>
                <div className="flex items-center gap-3">
                  {sfxEnabled && (
                    <div className="w-20">
                      <Slider value={sfxVolume} onValueChange={setSfxVolume} max={100} step={1} />
                    </div>
                  )}
                  <Switch checked={sfxEnabled} onCheckedChange={setSfxEnabled} />
                </div>
              </SettingRow>
              <SettingRow icon={Mic} label="Voice Lines" description={voiceEnabled ? `${voiceVolume[0]}%` : 'Disabled'}>
                <div className="flex items-center gap-3">
                  {voiceEnabled && (
                    <div className="w-20">
                      <Slider value={voiceVolume} onValueChange={setVoiceVolume} max={100} step={1} />
                    </div>
                  )}
                  <Switch checked={voiceEnabled} onCheckedChange={setVoiceEnabled} />
                </div>
              </SettingRow>
            </div>
          </GlassPanel>
        </motion.div>

        {/* Visual */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <GlassPanel className="p-6" glow glowColor="violet">
            <h3 className="text-sm font-display font-bold text-foreground mb-2 flex items-center gap-2">
              <Palette className="w-4 h-4 text-nexus-violet" />
              Visual Effects
            </h3>
            <div className="space-y-0">
              <SettingRow icon={Monitor} label="Particle Effects" description="Floating particle animations in backgrounds">
                <Switch checked={particleEffects} onCheckedChange={setParticleEffects} />
              </SettingRow>
              <SettingRow icon={Monitor} label="Glow Effects" description="Rarity-based glow and lighting effects">
                <Switch checked={glowEffects} onCheckedChange={setGlowEffects} />
              </SettingRow>
              <SettingRow icon={Monitor} label="Card Animations" description="3D tilt, hover, and transition animations">
                <Switch checked={cardAnimations} onCheckedChange={setCardAnimations} />
              </SettingRow>
              <SettingRow icon={Monitor} label="Reduced Motion" description="Minimize animations for accessibility">
                <Switch checked={reducedMotion} onCheckedChange={setReducedMotion} />
              </SettingRow>
            </div>
          </GlassPanel>
        </motion.div>

        {/* Notifications */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <GlassPanel className="p-6" glow glowColor="gold">
            <h3 className="text-sm font-display font-bold text-foreground mb-2 flex items-center gap-2">
              <Bell className="w-4 h-4 text-nexus-gold" />
              Notifications
            </h3>
            <div className="space-y-0">
              <SettingRow icon={Bell} label="Push Notifications" description="Receive game updates and alerts">
                <Switch checked={notifications} onCheckedChange={setNotifications} />
              </SettingRow>
              <SettingRow icon={Swords} label="Match Alerts" description="Notifications for match invites and results">
                <Switch checked={matchNotifs} onCheckedChange={setMatchNotifs} />
              </SettingRow>
            </div>
          </GlassPanel>
        </motion.div>

        {/* Game Info */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <GlassPanel className="p-6">
            <h3 className="text-sm font-display font-bold text-foreground mb-2 flex items-center gap-2">
              <Info className="w-4 h-4 text-muted-foreground" />
              About
            </h3>
            <div className="space-y-2 text-xs text-muted-foreground font-body">
              <div className="flex justify-between">
                <span>Version</span>
                <span className="text-foreground font-display">1.0.0</span>
              </div>
              <div className="flex justify-between">
                <span>Season</span>
                <span className="text-nexus-cyan font-display">Season 4</span>
              </div>
              <div className="flex justify-between">
                <span>Engine</span>
                <span className="text-foreground font-display">Nexus Core v2</span>
              </div>
            </div>
          </GlassPanel>
        </motion.div>
      </div>
    </PageShell>
  );
}