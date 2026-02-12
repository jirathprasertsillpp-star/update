import React from 'react';
import { Sun, Moon, Languages } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { useI18n } from '../i18n';
import { motion } from 'framer-motion';

export function SettingsToggle() {
    const { theme, toggleTheme } = useApp();
    const { t, locale, toggleLocale } = useI18n();

    return (
        <div style={{
            position: 'fixed',
            bottom: '32px',
            right: '32px',
            display: 'flex',
            gap: '12px',
            zIndex: 10000,
        }}>
            {/* Theme Toggle */}
            <motion.button
                whileHover={{ scale: 1.1, translateY: -4 }}
                whileTap={{ scale: 0.9 }}
                onClick={toggleTheme}
                className="glass-panel"
                style={{
                    width: '52px',
                    height: '52px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    color: 'var(--text-primary)',
                    borderRadius: '50%',
                    border: '1px solid var(--glass-border)',
                    boxShadow: '0 10px 30px -10px rgba(0,0,0,0.3)',
                    background: theme === 'dark' ? 'rgba(30, 41, 59, 0.8)' : 'rgba(255, 255, 255, 0.8)',
                    backdropFilter: 'blur(12px)'
                }}
            >
                {theme === 'dark' ? (
                    <Sun size={20} className="status-glow" style={{ color: '#F59E0B' }} />
                ) : (
                    <Moon size={20} style={{ color: '#6366F1' }} />
                )}
            </motion.button>

            {/* Language Toggle */}
            <motion.button
                whileHover={{ scale: 1.05, translateY: -4 }}
                whileTap={{ scale: 0.95 }}
                onClick={toggleLocale}
                className="glass-panel"
                style={{
                    height: '52px',
                    padding: '0 20px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '10px',
                    cursor: 'pointer',
                    color: 'var(--text-primary)',
                    borderRadius: '26px',
                    border: '1px solid var(--glass-border)',
                    boxShadow: '0 10px 30px -10px rgba(0,0,0,0.3)',
                    fontWeight: 800,
                    fontSize: '13px',
                    letterSpacing: '1px',
                    background: theme === 'dark' ? 'rgba(30, 41, 59, 0.8)' : 'rgba(255, 255, 255, 0.8)',
                    backdropFilter: 'blur(12px)'
                }}
            >
                <Languages size={18} style={{ color: 'var(--primary)' }} />
                <span>{t(locale === 'en' ? 'ui.english' : 'ui.thai')}</span>
            </motion.button>
        </div>
    );
}
