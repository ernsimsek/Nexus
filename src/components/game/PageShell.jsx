import React from 'react';
import { motion } from 'framer-motion';
import NavBar from './NavBar';
import { useLocale } from '@/i18n/LocaleProvider';

export default function PageShell({ children, title, subtitle }) {
  const { t } = useLocale();
  return (
    <div className="min-h-screen bg-background relative">
      <NavBar />
      <main className="pt-20 pb-24 md:pb-8 px-4 md:px-8 max-w-7xl mx-auto">
        {title && (
          <motion.div
            className="mb-8"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <h1 className="text-2xl md:text-3xl font-display font-bold text-foreground tracking-wide">{t(title)}</h1>
            {subtitle && <p className="text-sm text-muted-foreground font-body mt-1">{t(subtitle)}</p>}
          </motion.div>
        )}
        {children}
      </main>
    </div>
  );
}
