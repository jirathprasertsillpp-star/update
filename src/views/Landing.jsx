import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Sparkles, ShieldCheck, Globe } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { useI18n } from '../i18n';

export function Landing({ onStart }) {
    const { theme } = useApp();
    const { t } = useI18n();

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.15,
                delayChildren: 0.5
            }
        }
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 30, filter: 'blur(10px)' },
        visible: {
            opacity: 1,
            y: 0,
            filter: 'blur(0px)',
            transition: { duration: 1, ease: [0.16, 1, 0.3, 1] }
        }
    };

    const pofText = "POF".split("");
    const pacificText = "PACIFIC".split("");

    const isDark = theme === 'dark';

    return (
        <div
            style={{
                height: '100vh',
                width: '100vw',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative',
                overflow: 'hidden',
                background: isDark ? '#020617' : '#F8FAFC'
            }}
        >
            <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                style={{
                    textAlign: 'center',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    maxWidth: '1200px',
                    width: '100%',
                    padding: '0 40px',
                    zIndex: 10
                }}
            >
                {/* Enterprise Badge */}
                <motion.div
                    variants={itemVariants}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        padding: '8px 20px',
                        background: 'rgba(99, 102, 241, 0.1)',
                        border: '1px solid rgba(99, 102, 241, 0.2)',
                        borderRadius: '100px',
                        marginBottom: '40px'
                    }}
                >
                    <Sparkles size={16} color="var(--primary)" />
                    <span style={{ fontSize: '12px', fontWeight: 800, color: 'var(--primary)', letterSpacing: '2px', textTransform: 'uppercase' }}>
                        {t('landing.subtitle')}
                    </span>
                </motion.div>

                {/* Main Hero Header */}
                <div style={{ marginBottom: '24px' }}>
                    <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', fontSize: 'clamp(56px, 12vw, 160px)', fontWeight: 900, letterSpacing: '-0.06em', lineHeight: 0.9 }}>
                        <div style={{ display: 'flex' }}>
                            {pofText.map((char, i) => (
                                <motion.span
                                    key={i}
                                    variants={itemVariants}
                                    className="logo-gradient"
                                >
                                    {char}
                                </motion.span>
                            ))}
                        </div>
                        <div style={{ display: 'flex' }}>
                            {pacificText.map((char, i) => (
                                <motion.span
                                    key={i}
                                    variants={itemVariants}
                                    style={{ color: isDark ? '#F8FAFC' : '#0F172A' }}
                                >
                                    {char}
                                </motion.span>
                            ))}
                        </div>
                    </div>
                </div>

                <motion.p
                    variants={itemVariants}
                    style={{
                        fontSize: 'clamp(18px, 2vw, 24px)',
                        color: 'var(--text-secondary)',
                        maxWidth: '700px',
                        fontWeight: 500,
                        lineHeight: 1.5,
                        marginBottom: '60px',
                        letterSpacing: '-0.01em'
                    }}
                >
                    {t('landing.tagline')}
                </motion.p>

                <motion.div variants={itemVariants}>
                    <motion.button
                        className="btn btn-primary"
                        onClick={onStart}
                        whileHover={{ scale: 1.05, translateY: -5 }}
                        whileTap={{ scale: 0.95 }}
                        style={{
                            padding: '24px 70px',
                            fontSize: '18px',
                            borderRadius: '24px',
                            gap: '16px',
                            fontWeight: 900,
                            letterSpacing: '1px',
                            boxShadow: '0 25px 50px -12px rgba(99, 102, 241, 0.4)'
                        }}
                    >
                        <Play size={22} fill="currentColor" />
                        {t('landing.launch')}
                    </motion.button>
                </motion.div>

                {/* Bottom Stats / Trust Bar */}
                <motion.div
                    variants={itemVariants}
                    style={{
                        marginTop: '100px',
                        display: 'flex',
                        gap: '60px',
                        alignItems: 'center',
                        opacity: 0.6
                    }}
                >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <ShieldCheck size={18} color="var(--text-secondary)" />
                        <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px' }}>PCI DSS Secure</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <Globe size={18} color="var(--text-secondary)" />
                        <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px' }}>Global Sync v3.8</span>
                    </div>
                </motion.div>
            </motion.div>

            {/* Decor Elements */}
            <div style={{ position: 'absolute', bottom: '-10%', left: '-5%', width: '40vw', height: '40vw', background: 'var(--primary)', filter: 'blur(150px)', opacity: 0.1, borderRadius: '50%', pointerEvents: 'none' }} />
            <div style={{ position: 'absolute', top: '-10%', right: '-5%', width: '40vw', height: '40vw', background: 'var(--secondary)', filter: 'blur(150px)', opacity: 0.1, borderRadius: '50%', pointerEvents: 'none' }} />
        </div>
    );
}
