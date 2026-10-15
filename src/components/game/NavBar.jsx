import React, { useState, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Home, Layers, BookOpen, Swords, User, Trophy, Settings, Menu, X } from 'lucide-react';
import { useLocale } from '@/i18n/LocaleProvider';
import { useDialogAccessibility } from '@/hooks/useDialogAccessibility';

const navItems = [
  { path: '/', label: 'Home', icon: Home },
  { path: '/collection', label: 'Collection', icon: Layers },
  { path: '/decks', label: 'Decks', icon: BookOpen },
  { path: '/match', label: 'Battle', icon: Swords },
  { path: '/profile', label: 'Profile', icon: User },
  { path: '/leaderboard', label: 'Ranks', icon: Trophy },
  { path: '/settings', label: 'Settings', icon: Settings },
];

export default function NavBar() {
  const { t } = useLocale();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuRef = useRef(null);
  useDialogAccessibility(menuRef, () => setMobileOpen(false), mobileOpen);

  return (
    <>
      {/* Desktop Nav */}
      <nav className="hidden md:flex fixed top-0 left-0 right-0 z-40 h-16 items-center px-6 bg-black/40 backdrop-blur-xl border-b border-white/[0.04]">
        <Link to="/" className="flex items-center gap-2 mr-8">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-nexus-cyan to-nexus-violet flex items-center justify-center">
            <span className="text-sm font-display font-bold text-white">{t("N")}</span>
          </div>
          <span className="font-display font-bold text-lg tracking-wider text-foreground">{t("NEXUS")}</span>
        </Link>

        <div className="flex items-center gap-1">
          {navItems.map(item => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`
                  relative flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-body transition-colors
                  ${isActive ? 'text-nexus-cyan' : 'text-muted-foreground hover:text-foreground'}
                `}
              >
                {isActive && (
                  <motion.div
                    layoutId="nav-indicator"
                    className="absolute inset-0 bg-nexus-cyan/[0.08] rounded-lg border border-nexus-cyan/20"
                    transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                  />
                )}
                <Icon className="w-4 h-4 relative z-10" />
                <span className="relative z-10">{t(item.label)}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Mobile Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-black/60 backdrop-blur-xl border-t border-white/[0.04] safe-area-pb">
        <div className="flex items-center justify-around px-2 py-2">
          {navItems.slice(0, 5).map(item => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`
                  flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-lg text-[10px] font-body transition-colors
                  ${isActive ? 'text-nexus-cyan' : 'text-muted-foreground'}
                `}
              >
                <Icon className="w-5 h-5" />
                <span>{t(item.label)}</span>
              </Link>
            );
          })}
          <button
            onClick={() => setMobileOpen(true)}
            className="flex flex-col items-center gap-0.5 px-3 py-1.5 text-[10px] font-body text-muted-foreground"
          >
            <Menu className="w-5 h-5" />
            <span>{t("More")}</span>
          </button>
        </div>
      </nav>

      {/* Mobile More Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            className="fixed inset-0 z-50 md:hidden"
            ref={menuRef}
            role="dialog"
            aria-modal="true"
            aria-label={t('Menu')}
            tabIndex={-1}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="absolute inset-0 bg-black/80 backdrop-blur-md" onClick={() => setMobileOpen(false)} />
            <motion.div
              className="absolute bottom-0 left-0 right-0 bg-card border-t border-white/[0.06] rounded-t-2xl p-6"
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            >
              <div className="flex justify-between items-center mb-4">
                <span className="font-display text-sm text-foreground">{t("Menu")}</span>
                <button type="button" data-dialog-initial-focus aria-label={t('Close menu')} onClick={() => setMobileOpen(false)}>
                  <X className="w-5 h-5 text-muted-foreground" />
                </button>
              </div>
              <div className="space-y-1">
                {navItems.slice(5).map(item => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-3 px-4 py-3 rounded-lg text-foreground hover:bg-white/5 transition-colors font-body"
                    >
                      <Icon className="w-5 h-5 text-muted-foreground" />
                      <span>{t(item.label)}</span>
                    </Link>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
