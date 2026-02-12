import React from 'react';
import ReactDOM from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Search, RefreshCcw, Edit3, Check, X, ChevronRight, ChevronLeft, List, Cpu, Clock,
    Layers, Zap, Send, ExternalLink, Shield, Gauge, Save, AlertCircle,
    ChevronDown, ArrowUpRight, Target, HardHat, TrendingUp, Activity, PlayCircle,
    Calendar, FileText, Ruler, Palette, Box, ArrowRightCircle, Terminal, Command,
    Hash, User, Users, Package, CalendarClock, AlertTriangle, Settings, RefreshCw, Play,
    BarChart2, CheckCircle, Lock, Plus, Trash2
} from 'lucide-react';
import { salesOrders, getStationById, getMachineById, getPlanRowsForSO, machines, stations, getSalesOrderById } from '../data/db';
import { useI18n } from '../i18n';
import { useProduction } from '../contexts/ProductionContext';
import { useNotification } from '../contexts/NotificationContext';

export function OutputTable({ viewMode = 'today', onSOSelect, user }) {
    const { t } = useI18n();
    const { orders, plans, updatePlan, addPlan, removePlan, setOrders, releasePlans, checkSOCompletion, executionStatus, startExecution, completeExecution } = useProduction();
    const { addNotification } = useNotification();

    const isOwner = user?.role === 'OWNER';
    const isManager = user?.role === 'MANAGER';
    const isOperator = user?.role === 'OPERATOR';
    const canEdit = isOwner || isManager;

    const [activeSubTab, setActiveSubTab] = React.useState(user?.role === 'OWNER' ? 'SUMMARY' : 'SETUP');
    const [searchTerm, setSearchTerm] = React.useState('');
    const [editingId, setEditingId] = React.useState(null);
    const [expandedId, setExpandedId] = React.useState(1);
    const [localOrders, setLocalOrders] = React.useState([]);
    const [localPlans, setLocalPlans] = React.useState([]);
    const [isLoaded, setIsLoaded] = React.useState(false);
    const [openDropdownId, setOpenDropdownId] = React.useState(null);
    const [theme, setTheme] = React.useState('dark');
    const [selectedSO, setSelectedSO] = React.useState(null);
    const [selectedMachine, setSelectedMachine] = React.useState(null);
    const [detailTab, setDetailTab] = React.useState('overview');

    // Machine Specifications (Lifted for shared access)
    const machineSpecs = {
        'SL-01': { process: 'Slit + ปรุ', speed: '80 m/min', width: '1000', color: '-', station: 'Station 1', colorKey: '#FEE2E2', health: 98, maintenance: '10 Days ago' },
        'SL-02': { process: 'Slit', speed: '100 m/min', width: '1000', color: '-', station: 'Station 1', colorKey: '#FEE2E2', health: 95, maintenance: '2 Weeks ago' },
        'RW-01': { process: 'Rewinding', speed: '90 m/min', width: '1000', color: '-', station: 'Station 1', colorKey: '#FEE2E2', health: 92, maintenance: '5 Days ago' },
        'SL-03': { process: 'Slit', speed: '80 m/min', width: '1000', color: '-', station: 'Station 1', colorKey: '#FEE2E2', health: 88, maintenance: '1 Month ago' },
        'RW-02': { process: 'Rewinding', speed: '95 m/min', width: '1000', color: '-', station: 'Station 1', colorKey: '#FEE2E2', health: 96, maintenance: '3 Days ago' },
        'PR-01': { process: 'Printing', speed: '180 m/min', width: '1010', color: '8', station: 'Station 2', colorKey: '#FED7AA', health: 90, maintenance: '1 Week ago' },
        'PR-02': { process: 'Printing', speed: '180 m/min', width: '1010', color: '8', station: 'Station 2', colorKey: '#FED7AA', health: 85, maintenance: '3 Weeks ago' },
        'PR-03': { process: 'Printing', speed: '80 m/min', width: '850', color: '10', station: 'Station 2', colorKey: '#FED7AA', health: 99, maintenance: 'Yesterday' },
        'PR-04': { process: 'Printing', speed: '150 m/min', width: '1010', color: '6', station: 'Station 2', colorKey: '#FED7AA', health: 94, maintenance: '2 Weeks ago' },
        'PR-05': { process: 'Printing', speed: '120 m/min', width: '900', color: '8', station: 'Station 2', colorKey: '#FED7AA', health: 91, maintenance: '1 Month ago' },
        'FD-01': { process: 'ซิลตะเข็บ + ปรุ', speed: '6 m/min', width: '500', color: '-', station: 'Station 3', colorKey: '#FDBA74', health: 93, maintenance: '4 Days ago' },
        'FD-02': { process: 'ซิลตะเข็บ + ปรุ', speed: '6 m/min', width: '500', color: '-', station: 'Station 3', colorKey: '#FDBA74', health: 97, maintenance: '1 Week ago' },
        'FD-03': { process: 'ซิลตะเข็บ', speed: '6 m/min', width: '700', color: '-', station: 'Station 3', colorKey: '#FDBA74', health: 89, maintenance: '2 Weeks ago' },
        'FD-04': { process: 'ซิลตะเข็บ', speed: '8 m/min', width: '600', color: '-', station: 'Station 3', colorKey: '#FDBA74', health: 80, maintenance: 'Yesterday' },
        'CT-01': { process: 'ตัดเปิด 2 ด้าน', speed: '100 pcs/min', width: '280', color: '-', station: 'Station 4', colorKey: '#FFEDD5', health: 95, maintenance: '1 Week ago' },
        'DC-01': { process: 'Die-Cutting', speed: '110 pcs/min', width: '300', color: '-', station: 'Station 4', colorKey: '#FFEDD5', health: 92, maintenance: '3 Days ago' },
        'DC-02': { process: 'Die-Cutting', speed: '110 pcs/min', width: '300', color: '-', station: 'Station 4', colorKey: '#FFEDD5', health: 98, maintenance: '5 Days ago' },
        'DC-03': { process: 'Die-Cutting', speed: '115 pcs/min', width: '350', color: '-', station: 'Station 4', colorKey: '#FFEDD5', health: 96, maintenance: '1 Week ago' },
        'CT-02': { process: 'ตัดเปิด 2 ด้าน', speed: '105 pcs/min', width: '300', color: '-', station: 'Station 4', colorKey: '#FFEDD5', health: 94, maintenance: '2 Weeks ago' }
    };
    const [planManagerMode, setPlanManagerMode] = React.useState('grouped'); // 'grouped' or 'master'
    const [masterConfig, setMasterConfig] = React.useState([
        { key: 'Shift_1_Start', value: '8:00', description: 'เริ่มกะเช้า', category: 'SHIFT' },
        { key: 'Shift_1_End', value: '20:00', description: 'จบกะ', category: 'SHIFT' },
        { key: 'Shift_2_Start', value: '20:30', description: 'เริ่มกะมืด', category: 'SHIFT' },
        { key: 'Shift_2_End', value: '7:30', description: 'จบกะดึก', category: 'SHIFT' },
        { key: 'Lunch_Start', value: '12:00', description: 'พักเที่ยง', category: 'BREAK' },
        { key: 'Lunch_End', value: '13:00', description: 'จบพัก', category: 'BREAK' },
        { key: 'WIP_S1_to_S2', value: '30 m', description: 'จบตัด(1) -> พิมพ์(2) [ขนย้าย/คิว]', category: 'WIP' },
        { key: 'WIP_S2_to_S3', value: '120 m', description: 'จบพิมพ์(2) -> พับ(3) [รอหมึกแห้ง - สำคัญ]', category: 'WIP' },
        { key: 'WIP_S3_to_S4', value: '15 m', description: 'จบพับ(3) -> ตัดท้าย(4) [รอกาวแห้ง]', category: 'WIP' },
        { key: 'WIP_Final', value: '0 m', description: 'จบกระบวนการ (Pack ลงกล่องได้เลย)', category: 'WIP' },
        { key: 'WIP_change_normal_to_high', value: '30 m', description: 'Normal -> High Priority (Buffer Time)', category: 'PRIORITY' },
    ]);

    // Sync local state with context
    React.useEffect(() => {
        setLocalOrders(orders);
        setLocalPlans(plans);
    }, [orders, plans]);

    // Sync with global theme (bottom-left toggle)
    React.useEffect(() => {
        const checkTheme = () => {
            const isDark = document.documentElement.classList.contains('dark') ||
                document.body.classList.contains('dark-mode') ||
                document.documentElement.getAttribute('data-theme') === 'dark';
            setTheme(isDark ? 'dark' : 'light');
        };
        checkTheme();
        const observer = new MutationObserver(checkTheme);
        observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme'] });
        observer.observe(document.body, { attributes: true, attributeFilter: ['class'] });
        return () => observer.disconnect();
    }, []);

    // Track completed SOs to notify Manager/Owner
    const [lastCompletedSO, setLastCompletedSO] = React.useState(null);

    React.useEffect(() => {
        localOrders.forEach(so => {
            if (checkSOCompletion(so.so_id) && lastCompletedSO !== so.so_id) {
                // If it wasn't completed before, notify!
                // This is a simple version, ideally we'd track previous state properly
                // But for now, we'll use a ref or similar if we wanted to be robust.
                // Let's just trigger a notification if we find a completed one not in our "seen" list
                addNotification({
                    type: 'success',
                    title: 'Order Fully Completed',
                    message: `SO ${so.so_number} is finished! Click to see summary.`,
                    onClick: () => setActiveSubTab('SUMMARY')
                });
                setLastCompletedSO(so.so_id);
            }
        });
    }, [executionStatus, localOrders]);

    // --- ULTRA PREMIUM THEME SYSTEMS ---
    const themes = {
        dark: {
            bg: '#020617',
            fontFamily: "'Outfit', 'JetBrains Mono', monospace",
            card: {
                background: 'rgba(15, 23, 42, 0.8)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255, 255, 255, 0.05)',
                borderRadius: '24px',
                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
                position: 'relative',
                overflow: 'hidden'
            },
            tableHeader: {
                background: 'rgba(15, 23, 42, 0.9)',
                color: '#94A3B8',
                fontSize: '12px',
                fontWeight: 800,
                textTransform: 'uppercase',
                letterSpacing: '0.15em',
                borderBottom: '1px solid rgba(255,255,255,0.05)',
            },
            tableRow: {
                borderBottom: '1px solid rgba(255,255,255,0.03)',
                color: '#F1F5F9',
                hoverBg: 'rgba(99, 102, 241, 0.1)',
                oddBg: 'rgba(255, 255, 255, 0.01)'
            },
            input: {
                background: 'rgba(0, 0, 0, 0.4)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                color: '#818cf8',
                borderRadius: '12px',
                fontSize: '13px',
                focusBorder: '#818cf8'
            },
            text: '#F8FAFC',
            textSecondary: '#94A3B8',
            primary: '#818cf8',
            accent: '#34D399',
            danger: '#FB7185',
            columnDivider: '1px solid rgba(255,255,255,0.03)',
            shadow: '0 4px 30px rgba(0,0,0,0.4)'
        },
        light: {
            bg: '#F8FAFC',
            fontFamily: "'Outfit', 'Inter', sans-serif",
            card: {
                background: 'rgba(255, 255, 255, 0.8)',
                border: '1px solid rgba(255, 255, 255, 1)',
                borderRadius: '24px',
                boxShadow: '0 20px 50px -12px rgba(0, 0, 0, 0.08)'
            },
            tableHeader: {
                background: '#F1F5F9',
                color: '#475569',
                fontSize: '12px',
                fontWeight: 800,
                textTransform: 'uppercase',
                letterSpacing: '0.1em',
                borderBottom: '1px solid #E2E8F0',
            },
            tableRow: {
                borderBottom: '1px solid #F1F5F9',
                color: '#0F172A',
                hoverBg: '#F1F5F9',
                oddBg: '#FFFFFF'
            },
            input: {
                background: '#FFFFFF',
                border: '1px solid #E2E8F0',
                color: '#0F172A',
                borderRadius: '12px',
                fontSize: '14px',
                focusBorder: '#6366f1'
            },
            text: '#0F172A',
            textSecondary: '#64748B',
            primary: '#6366f1',
            accent: '#10b981',
            danger: '#EF4444',
            columnDivider: '1px solid #F1F5F9',
            shadow: '0 4px 15px rgba(0,0,0,0.05)'
        }
    };

    const currentTheme = themes[theme];

    // Theme-Aware Dropdown with Portal to break out of overflow
    const CustomDropdown = ({ options, value, onChange, placeholder = "Select...", id, isOpen, onToggle, title = "Select Item", icon: Icon }) => {
        const buttonRef = React.useRef(null);
        const [coords, setCoords] = React.useState({ top: 0, left: 0, width: 0 });

        const updatePosition = React.useCallback(() => {
            if (buttonRef.current && isOpen) {
                const rect = buttonRef.current.getBoundingClientRect();
                setCoords({
                    top: rect.bottom + 4,
                    left: rect.left,
                    width: rect.width
                });
            }
        }, [isOpen]);

        React.useEffect(() => {
            if (isOpen) {
                updatePosition();
                window.addEventListener('scroll', updatePosition, true);
                window.addEventListener('resize', updatePosition);
            }
            return () => {
                window.removeEventListener('scroll', updatePosition, true);
                window.removeEventListener('resize', updatePosition);
            };
        }, [isOpen, updatePosition]);

        React.useEffect(() => {
            if (!isOpen) return;
            const handleClick = (e) => {
                if (buttonRef.current && buttonRef.current.contains(e.target)) return;
                const menuEl = document.getElementById(`dropdown-menu-${id}`);
                if (menuEl && menuEl.contains(e.target)) return;
                onToggle(null);
            };
            setTimeout(() => window.addEventListener('click', handleClick), 0);
            return () => window.removeEventListener('click', handleClick);
        }, [isOpen, onToggle, id]);

        const selected = options.find(opt => opt.value === value);
        const displayText = selected ? selected.label : placeholder;
        const isPlaceholder = !selected;

        const style = theme === 'dark' ? {
            bg: isOpen ? 'rgba(56, 189, 248, 0.1)' : 'rgba(0,0,0,0.3)',
            border: isOpen ? currentTheme.primary : '#334155',
            text: isPlaceholder ? '#64748B' : '#F8FAFC',
            radius: '4px'
        } : {
            bg: isOpen ? '#EFF6FF' : '#FFFFFF',
            border: isOpen ? currentTheme.primary : '#E2E8F0',
            text: isPlaceholder ? '#94A3B8' : '#0F172A',
            radius: '8px'
        };

        return (
            <>
                <button
                    ref={buttonRef}
                    type="button"
                    onClick={(e) => { e.stopPropagation(); onToggle(isOpen ? null : id); }}
                    style={{
                        width: '100%', padding: '10px 14px', fontSize: '13px', fontWeight: 500, display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer',
                        borderRadius: style.radius, border: `1px solid ${style.border}`, background: style.bg, color: style.text,
                        outline: 'none', transition: 'all 0.2s', fontFamily: currentTheme.fontFamily,
                        boxShadow: isOpen ? `0 0 0 2px ${currentTheme.primary}40` : 'none'
                    }}
                >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', overflow: 'hidden' }}>
                        {Icon && <Icon size={14} color={isOpen ? currentTheme.primary : currentTheme.textSecondary} />}
                        <span style={{ textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>{displayText}</span>
                    </div>
                    <ChevronDown size={14} style={{ opacity: 0.5, transform: isOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
                </button>
                {isOpen && ReactDOM.createPortal(
                    <AnimatePresence>
                        <motion.div
                            key={`dropdown-${id}`}
                            id={`dropdown-menu-${id}`}
                            initial={{ opacity: 0, y: -5, scale: 0.98 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -5, scale: 0.98 }}
                            transition={{ duration: 0.15, ease: 'easeOut' }}
                            style={{
                                position: 'fixed', top: coords.top, left: coords.left, width: coords.width,
                                minWidth: '200px',
                                background: theme === 'dark' ? '#0F172A' : '#FFFFFF',
                                border: `1px solid ${theme === 'dark' ? '#334155' : '#E2E8F0'}`,
                                borderRadius: style.radius,
                                boxShadow: theme === 'dark' ? '0 10px 40px rgba(0,0,0,0.5)' : '0 10px 40px rgba(0,0,0,0.1)',
                                zIndex: 9999, overflow: 'hidden'
                            }}
                        >
                            <div style={{ padding: '8px 12px', background: theme === 'dark' ? 'rgba(56, 189, 248, 0.1)' : '#F1F5F9', borderBottom: `1px solid ${theme === 'dark' ? 'rgba(255,255,255,0.05)' : '#E2E8F0'}`, fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', color: currentTheme.textSecondary, letterSpacing: '0.1em', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                {Icon && <Icon size={12} />} {title}
                            </div>
                            <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
                                {options.map((opt) => (
                                    <button key={opt.value} onClick={(e) => { e.stopPropagation(); onChange(opt.value); onToggle(null); }} style={{
                                        width: '100%', padding: '12px 14px', fontSize: '13px', textAlign: 'left', border: 'none',
                                        background: selected?.value === opt.value ? (theme === 'dark' ? 'rgba(56, 189, 246, 0.15)' : '#EFF6FF') : 'transparent',
                                        color: selected?.value === opt.value ? currentTheme.primary : currentTheme.text,
                                        cursor: 'pointer', borderBottom: `1px solid ${theme === 'dark' ? '#1E293B' : '#F1F5F9'}`,
                                        display: 'flex', alignItems: 'center', gap: '10px', fontFamily: currentTheme.fontFamily,
                                        transition: 'background 0.2s'
                                    }}>
                                        <div style={{
                                            width: '16px', height: '16px', borderRadius: '4px', border: `1px solid ${selected?.value === opt.value ? currentTheme.primary : (theme === 'dark' ? '#334155' : '#CBD5E1')}`,
                                            display: 'flex', alignItems: 'center', justifyContent: 'center', background: selected?.value === opt.value ? currentTheme.primary : 'transparent'
                                        }}>
                                            {selected?.value === opt.value && <Check size={10} color="#fff" />}
                                        </div>
                                        <span>{opt.label}</span>
                                        {selected?.value === opt.value && <span style={{ fontSize: '10px', marginLeft: 'auto', opacity: 0.7, border: `1px solid ${currentTheme.primary}`, padding: '2px 4px', borderRadius: '4px' }}>ACTIVE</span>}
                                    </button>
                                ))}
                            </div>
                        </motion.div>
                    </AnimatePresence>,
                    document.body
                )}
            </>
        );
    };

    // ==================== MASTER HYBRID DATE PICKER ====================
    // ==================== MASTER HYBRID DATE PICKER (V4 - ULTRA STABLE) ====================
    const MasterHybridDatePicker = ({ value, onChange, id, isOpen, onToggle }) => {
        const containerRef = React.useRef(null);
        const [coords, setCoords] = React.useState({ top: 0, left: 0 });
        const [inputValue, setInputValue] = React.useState('');
        const [viewDate, setViewDate] = React.useState(value ? new Date(value) : new Date());

        const thaiMonths = ["มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษา", "พฤษภาคม", "มิถุนายน", "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม"];
        const toBE = (date) => (date ? date.getFullYear() + 543 : '');
        const fromBE = (yearBE) => yearBE - 543;

        // Sync input display with value
        React.useEffect(() => {
            if (value) {
                const d = new Date(value);
                const dd = String(d.getDate()).padStart(2, '0');
                const mm = String(d.getMonth() + 1).padStart(2, '0');
                const yyyyBE = toBE(d);
                setInputValue(`${dd}/${mm}/${yyyyBE}`);
            }
        }, [value]);

        // Position tracking with safety
        const updatePosition = () => {
            if (containerRef.current && isOpen) {
                const rect = containerRef.current.getBoundingClientRect();
                const scrollY = window.scrollY || window.pageYOffset;
                // Position below input
                setCoords({ top: rect.bottom + 10, left: rect.left });
            }
        };

        React.useEffect(() => {
            if (isOpen) {
                updatePosition();
                window.addEventListener('scroll', updatePosition, true);
                window.addEventListener('resize', updatePosition);

                const handleGlobalClick = (e) => {
                    const portal = document.getElementById(`cal-portal-${id}`);
                    if (containerRef.current && containerRef.current.contains(e.target)) return;
                    if (portal && portal.contains(e.target)) return;
                    onToggle(null);
                };

                setTimeout(() => window.addEventListener('mousedown', handleGlobalClick), 0);
                return () => {
                    window.removeEventListener('scroll', updatePosition, true);
                    window.removeEventListener('resize', updatePosition);
                    window.removeEventListener('mousedown', handleGlobalClick);
                };
            }
        }, [isOpen, onToggle, id]);

        const handleInput = (e) => {
            let v = e.target.value.replace(/[^0-9]/g, '');
            if (v.length > 8) v = v.substring(0, 8);

            let fmt = v;
            if (v.length > 2) fmt = v.substring(0, 2) + '/' + v.substring(2);
            if (v.length > 4) fmt = v.substring(0, 2) + '/' + v.substring(2, 4) + '/' + v.substring(4);
            setInputValue(fmt);

            if (v.length === 8) {
                const d = parseInt(v.substring(0, 2));
                const m = parseInt(v.substring(2, 4)) - 1;
                const yBE = parseInt(v.substring(4, 8));
                const yAD = fromBE(yBE);
                const newD = new Date(yAD, m, d);
                if (!isNaN(newD.getTime()) && newD.getDate() === d) {
                    onChange(newD);
                    setViewDate(newD);
                }
            }
        };

        const renderCalendar = () => {
            const yearAD = viewDate.getFullYear();
            const month = viewDate.getMonth();
            const firstDay = new Date(yearAD, month, 1).getDay();
            const daysInMonth = new Date(yearAD, month + 1, 0).getDate();
            const days = [];

            for (let i = 0; i < firstDay; i++) days.push(null);
            for (let i = 1; i <= daysInMonth; i++) days.push(new Date(yearAD, month, i));

            const headerStyle = {
                display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px',
                borderBottom: `1px solid ${theme === 'dark' ? 'rgba(56, 189, 248, 0.1)' : '#F1F5F9'}`,
                background: theme === 'dark' ? 'rgba(15, 23, 42, 0.6)' : '#FFF'
            };

            return (
                <div style={{ padding: '0', userSelect: 'none' }}>
                    <div style={headerStyle}>
                        <motion.button
                            whileHover={{ scale: 1.1, background: 'rgba(56, 189, 248, 0.1)' }} whileTap={{ scale: 0.9 }}
                            onClick={(e) => { e.stopPropagation(); setViewDate(new Date(yearAD, month - 1, 1)); }}
                            style={{ background: 'transparent', border: 'none', color: currentTheme.primary, padding: '6px', cursor: 'pointer', borderRadius: '8px', display: 'flex' }}
                        >
                            <ChevronLeft size={18} />
                        </motion.button>
                        <div style={{ textAlign: 'center' }}>
                            <div style={{ fontWeight: 900, fontSize: '13px', color: currentTheme.text, letterSpacing: '0.5px' }}>{thaiMonths[month]}</div>
                            <div style={{ fontSize: '11px', color: currentTheme.textSecondary, fontWeight: 700, fontFamily: 'monospace' }}> {toBE(viewDate)}</div>
                        </div>
                        <motion.button
                            whileHover={{ scale: 1.1, background: 'rgba(56, 189, 248, 0.1)' }} whileTap={{ scale: 0.9 }}
                            onClick={(e) => { e.stopPropagation(); setViewDate(new Date(yearAD, month + 1, 1)); }}
                            style={{ background: 'transparent', border: 'none', color: currentTheme.primary, padding: '6px', cursor: 'pointer', borderRadius: '8px', display: 'flex' }}
                        >
                            <ChevronRight size={18} />
                        </motion.button>
                    </div>

                    <div style={{ padding: '12px' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', marginBottom: '8px' }}>
                            {['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'].map(d => (
                                <div key={d} style={{ fontSize: '10px', color: currentTheme.textSecondary, textAlign: 'center', fontWeight: 800 }}>{d}</div>
                            ))}
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '4px' }}>
                            {days.map((d, i) => {
                                if (!d) return <div key={`empty-${i}`} style={{ height: '32px' }} />;

                                const isToday = d.toDateString() === new Date().toDateString();
                                const isSelected = value && new Date(value).toDateString() === d.toDateString();

                                return (
                                    <motion.div
                                        key={i}
                                        whileHover={{ scale: 1.1, background: isSelected ? currentTheme.primary : (theme === 'dark' ? 'rgba(56, 189, 248, 0.1)' : '#F1F5F9') }}
                                        whileTap={{ scale: 0.9 }}
                                        onClick={(e) => { e.stopPropagation(); onChange(d); onToggle(null); }}
                                        style={{
                                            height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            cursor: 'pointer', borderRadius: '8px', fontSize: '12px', fontWeight: 800,
                                            background: isSelected ? currentTheme.primary : 'transparent',
                                            color: isSelected ? '#FFF' : (isToday ? currentTheme.primary : currentTheme.text),
                                            border: isToday && !isSelected ? `1px solid ${currentTheme.primary}40` : 'none',
                                            transition: 'background 0.2s, color 0.2s'
                                        }}
                                    >
                                        {d.getDate()}
                                    </motion.div>
                                );
                            })}
                        </div>
                    </div>

                    <div style={{ padding: '8px 12px', borderTop: `1px solid ${theme === 'dark' ? 'rgba(255,255,255,0.05)' : '#F1F5F9'}`, textAlign: 'center' }}>
                        <button
                            onClick={(e) => { e.stopPropagation(); onChange(new Date()); onToggle(null); }}
                            style={{ background: 'transparent', border: 'none', color: currentTheme.primary, fontSize: '11px', fontWeight: 800, cursor: 'pointer', textTransform: 'uppercase' }}
                        >
                            Today / วันนี้
                        </button>
                    </div>
                </div>
            );
        };

        return (
            <div ref={containerRef} style={{ position: 'relative' }}>
                <div style={{
                    display: 'flex', alignItems: 'center', background: theme === 'dark' ? 'rgba(0,0,0,0.2)' : '#FFFFFF',
                    border: `1px solid ${isOpen ? currentTheme.primary : (theme === 'dark' ? 'rgba(56, 189, 248, 0.2)' : '#E2E8F0')}`,
                    borderRadius: '8px', padding: '6px 12px', gap: '12px', transition: 'all 0.2s',
                    boxShadow: isOpen ? `0 0 0 3px ${currentTheme.primary}20` : 'none'
                }}>
                    <input
                        type="text" value={inputValue} onChange={handleInput} placeholder="DD/MM/YYYY"
                        style={{ background: 'none', border: 'none', outline: 'none', color: currentTheme.text, fontSize: '13px', width: '90px', fontWeight: 800, fontFamily: 'monospace' }}
                    />
                    <motion.div
                        whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                        onClick={() => onToggle(isOpen ? null : id)}
                        style={{ display: 'flex', cursor: 'pointer', color: isOpen ? currentTheme.primary : currentTheme.textSecondary }}
                    >
                        <Calendar size={16} />
                    </motion.div>
                </div>
                {isOpen && ReactDOM.createPortal(
                    <motion.div
                        id={`cal-portal-${id}`}
                        initial={{ opacity: 0, scale: 0.9, y: -10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        style={{
                            position: 'fixed', top: coords.top, left: coords.left, width: '280px', zIndex: 999999,
                            background: theme === 'dark' ? '#0B1221' : '#FFFFFF',
                            border: `1px solid ${theme === 'dark' ? 'rgba(56, 189, 248, 0.4)' : '#E2E8F0'}`,
                            borderRadius: '16px',
                            boxShadow: theme === 'dark' ? '0 10px 40px rgba(0,0,0,0.8)' : '0 10px 30px rgba(0,0,0,0.1)',
                            overflow: 'hidden', backdropFilter: 'blur(10px)'
                        }}
                    >
                        {renderCalendar()}
                    </motion.div>,
                    document.body
                )}
            </div>
        );
    };

    // ==================== SO DETAIL MODAL ====================
    // ==================== EXTREMELY DETAILED SO VIEW ====================
    const renderSODetailModal = () => {
        if (!selectedSO) return null;

        const plans = localPlans.filter(p => p.so_id === selectedSO.so_id).sort((a, b) => a.sequence - b.sequence);
        const isHigh = selectedSO.priority === 'HIGH';

        return ReactDOM.createPortal(
            <AnimatePresence>
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={() => setSelectedSO(null)}
                    style={{
                        position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(12px)',
                        zIndex: 10000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px'
                    }}
                >
                    <motion.div
                        initial={{ scale: 0.95, y: 30 }}
                        animate={{ scale: 1, y: 0 }}
                        exit={{ scale: 0.95, y: 30 }}
                        onClick={(e) => e.stopPropagation()}
                        style={{
                            ...currentTheme.card,
                            width: '100%', maxWidth: '1400px', height: '90vh', overflow: 'hidden',
                            display: 'flex', flexDirection: 'column',
                            border: `1px solid ${currentTheme.primary}40`,
                            boxShadow: `0 0 60px ${currentTheme.primary}20`
                        }}
                    >
                        {/* Modal Header */}
                        <div style={{
                            padding: '32px', borderBottom: currentTheme.tableRow.borderBottom,
                            background: theme === 'dark' ? 'linear-gradient(90deg, #0B1221 0%, rgba(15,23,42,0.5) 100%)' : '#F8FAFC',
                            display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                        }}>
                            <div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                                    <div style={{
                                        width: '64px', height: '64px', borderRadius: '16px',
                                        background: isHigh ? 'rgba(239, 68, 68, 0.1)' : 'rgba(56, 189, 248, 0.1)',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        border: `1px solid ${isHigh ? currentTheme.danger : currentTheme.primary}`,
                                        boxShadow: `0 0 20px ${isHigh ? currentTheme.danger : currentTheme.primary}40`
                                    }}>
                                        <Layers size={32} color={isHigh ? currentTheme.danger : currentTheme.primary} />
                                    </div>
                                    <div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                                            <h2 style={{ margin: 0, fontSize: '28px', fontWeight: 800, color: currentTheme.text, letterSpacing: '-1px' }}>{selectedSO.so_number}</h2>
                                            {isHigh && (
                                                <span style={{
                                                    padding: '4px 12px', borderRadius: '20px',
                                                    background: currentTheme.danger, color: '#FFF',
                                                    fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px'
                                                }}>
                                                    URGENT
                                                </span>
                                            )}
                                        </div>
                                        <p style={{ margin: 0, fontSize: '15px', color: currentTheme.textSecondary, fontWeight: 500 }}>
                                            {selectedSO.customer_name} • Created {new Date(selectedSO.created_at).toLocaleDateString('th-TH')}
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <button onClick={() => setSelectedSO(null)} style={{
                                width: '40px', height: '40px', borderRadius: '12px', border: `1px solid ${theme === 'dark' ? '#334155' : '#E2E8F0'}`,
                                background: 'transparent', color: currentTheme.textSecondary, cursor: 'pointer',
                                display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s'
                            }}>
                                <X size={20} />
                            </button>
                        </div>

                        {/* Content Scroll Area */}
                        <div style={{ flex: 1, overflowY: 'auto', padding: '40px', scrollBehavior: 'smooth' }}>
                            <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'grid', gap: '40px' }}>

                                {/* Section 1: Key Metrics */}
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px' }}>
                                    {[
                                        { l: 'Total Quantity', v: selectedSO.total_qty?.toLocaleString(), u: 'Pcs', i: Layers, c: currentTheme.primary },
                                        { l: 'Due Date', v: new Date(selectedSO.customer_due_date).toLocaleDateString('th-TH', { day: 'numeric', month: 'short' }), u: 'Deadline', i: CalendarClock, c: isHigh ? currentTheme.danger : currentTheme.text },
                                        { l: 'Production Status', v: 'In Progress', u: `${plans.length} Steps`, i: Activity, c: currentTheme.accent },
                                        { l: 'Priority', v: selectedSO.priority, u: 'Level', i: Shield, c: isHigh ? currentTheme.danger : currentTheme.success }
                                    ].map((m, i) => (
                                        <div key={i} style={{
                                            background: theme === 'dark' ? 'rgba(30, 41, 59, 0.4)' : '#FFF',
                                            border: `1px solid ${theme === 'dark' ? '#334155' : '#E2E8F0'}`,
                                            borderRadius: '16px', padding: '20px',
                                            display: 'flex', flexDirection: 'column', gap: '12px'
                                        }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                <span style={{ fontSize: '12px', fontWeight: 700, color: currentTheme.textSecondary, textTransform: 'uppercase' }}>{m.l}</span>
                                                <m.i size={16} color={m.c} />
                                            </div>
                                            <div>
                                                <div style={{ fontSize: '24px', fontWeight: 800, color: m.c }}>{m.v}</div>
                                                <div style={{ fontSize: '12px', color: currentTheme.textSecondary, fontWeight: 600 }}>{m.u}</div>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                {/* Section 2: Detailed Specs */}
                                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '32px' }}>
                                    {/* Product Specifications */}
                                    <div style={{
                                        background: theme === 'dark' ? 'rgba(30, 41, 59, 0.4)' : '#FFF',
                                        border: `1px solid ${theme === 'dark' ? '#334155' : '#E2E8F0'}`,
                                        borderRadius: '20px', padding: '32px'
                                    }}>
                                        <h3 style={{ margin: '0 0 24px 0', fontSize: '18px', fontWeight: 800, color: currentTheme.text, display: 'flex', alignItems: 'center', gap: '10px' }}>
                                            <Package size={20} color={currentTheme.primary} /> Product Specifications
                                        </h3>

                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', rowGap: '24px' }}>
                                            <div className="spec-item">
                                                <label style={{ display: 'block', fontSize: '11px', textTransform: 'uppercase', color: currentTheme.textSecondary, fontWeight: 700, marginBottom: '6px' }}>Item Name</label>
                                                <div style={{ fontSize: '16px', color: currentTheme.text, fontWeight: 600 }}>{selectedSO.item_name}</div>
                                            </div>
                                            <div className="spec-item">
                                                <label style={{ display: 'block', fontSize: '11px', textTransform: 'uppercase', color: currentTheme.textSecondary, fontWeight: 700, marginBottom: '6px' }}>Finished Size (WxL)</label>
                                                <div style={{ fontSize: '16px', color: currentTheme.text, fontWeight: 600 }}>{selectedSO.final_size || '-'}</div>
                                            </div>
                                            <div className="spec-item">
                                                <label style={{ display: 'block', fontSize: '11px', textTransform: 'uppercase', color: currentTheme.textSecondary, fontWeight: 700, marginBottom: '6px' }}>Width (mm)</label>
                                                <div style={{ fontSize: '16px', color: currentTheme.text, fontWeight: 600 }}>{selectedSO.width || selectedSO.width_thick?.split('/')[0] || '-'}</div>
                                            </div>
                                            <div className="spec-item">
                                                <label style={{ display: 'block', fontSize: '11px', textTransform: 'uppercase', color: currentTheme.textSecondary, fontWeight: 700, marginBottom: '6px' }}>Thickness (mic)</label>
                                                <div style={{ fontSize: '16px', color: currentTheme.text, fontWeight: 600 }}>{selectedSO.thickness || selectedSO.width_thick?.split('/')[1] || '-'}</div>
                                            </div>
                                            <div className="spec-item">
                                                <label style={{ display: 'block', fontSize: '11px', textTransform: 'uppercase', color: currentTheme.textSecondary, fontWeight: 700, marginBottom: '6px' }}>Print Colors</label>
                                                <div style={{ fontSize: '16px', color: currentTheme.text, fontWeight: 600 }}>{selectedSO.colors || '-'}</div>
                                            </div>
                                            <div className="spec-item">
                                                <label style={{ display: 'block', fontSize: '11px', textTransform: 'uppercase', color: currentTheme.textSecondary, fontWeight: 700, marginBottom: '6px' }}>Combination</label>
                                                <div style={{ fontSize: '16px', color: currentTheme.text, fontWeight: 600 }}>{selectedSO.combination || '-'}</div>
                                            </div>
                                            <div className="spec-item">
                                                <label style={{ display: 'block', fontSize: '11px', textTransform: 'uppercase', color: currentTheme.textSecondary, fontWeight: 700, marginBottom: '6px' }}>Folding Type</label>
                                                <div style={{ fontSize: '16px', color: currentTheme.text, fontWeight: 600 }}>{selectedSO.folding_type || '-'}</div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Remarks & Requirements */}
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                        <div style={{
                                            background: theme === 'dark' ? 'rgba(30, 41, 59, 0.4)' : '#FFF',
                                            border: `1px solid ${theme === 'dark' ? '#334155' : '#E2E8F0'}`,
                                            borderRadius: '20px', padding: '24px', flex: 1
                                        }}>
                                            <h3 style={{ margin: '0 0 20px 0', fontSize: '16px', fontWeight: 800, color: currentTheme.text, display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                <FileText size={18} color={currentTheme.accent} /> Production Remarks
                                            </h3>
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                                {[selectedSO.remark_1, selectedSO.remark_2, selectedSO.remark_3].filter(Boolean).map((rem, i) => (
                                                    <div key={i} style={{
                                                        padding: '12px 16px', borderRadius: '8px',
                                                        background: theme === 'dark' ? 'rgba(0,0,0,0.2)' : '#F1F5F9',
                                                        borderLeft: `3px solid ${currentTheme.accent}`,
                                                        fontSize: '13px', color: currentTheme.text
                                                    }}>
                                                        {rem}
                                                    </div>
                                                ))}
                                                {[selectedSO.remark_1, selectedSO.remark_2, selectedSO.remark_3].every(r => !r) && (
                                                    <div style={{ color: currentTheme.textSecondary, fontStyle: 'italic', fontSize: '13px' }}>No specific remarks</div>
                                                )}
                                            </div>
                                        </div>

                                        {isHigh && selectedSO.urgent_reason && (
                                            <div style={{
                                                background: theme === 'dark' ? 'rgba(239, 68, 68, 0.1)' : '#EFF6FF',
                                                border: `1px solid ${currentTheme.danger}`,
                                                borderRadius: '20px', padding: '24px'
                                            }}>
                                                <h3 style={{ margin: '0 0 12px 0', fontSize: '16px', fontWeight: 800, color: currentTheme.danger, display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                    <AlertTriangle size={18} /> Urgent Reason
                                                </h3>
                                                <div style={{ fontSize: '14px', color: currentTheme.text, lineHeight: 1.5 }}>
                                                    {selectedSO.urgent_reason}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Section 3: Routing Plan */}
                                <div style={{
                                    background: theme === 'dark' ? 'rgba(30, 41, 59, 0.4)' : '#FFF',
                                    border: `1px solid ${theme === 'dark' ? '#334155' : '#E2E8F0'}`,
                                    borderRadius: '20px', padding: '32px'
                                }}>
                                    <h3 style={{ margin: '0 0 24px 0', fontSize: '18px', fontWeight: 800, color: currentTheme.text, display: 'flex', alignItems: 'center', gap: '10px' }}>
                                        <Cpu size={20} color={currentTheme.primary} /> Production Routing Timeline
                                    </h3>

                                    <div style={{ display: 'grid', gridTemplateColumns: `repeat(${Math.max(plans.length, 1)}, 1fr)`, gap: '20px', position: 'relative' }}>
                                        {/* Connector Line */}
                                        {plans.length > 1 && (
                                            <div style={{
                                                position: 'absolute', top: '24px', left: '50px', right: '50px', height: '4px',
                                                background: theme === 'dark' ? '#334155' : '#E2E8F0', zIndex: 0
                                            }} />
                                        )}

                                        {plans.map((plan, idx) => {
                                            const machine = getMachineById(plan.machine_id);
                                            const station = getStationById(plan.station_id);
                                            return (
                                                <div key={plan.plan_id} style={{ position: 'relative', zIndex: 1 }}>
                                                    <div style={{
                                                        width: '48px', height: '48px', margin: '0 auto 16px', borderRadius: '50%',
                                                        background: idx === 0 ? currentTheme.primary : (theme === 'dark' ? '#1E293B' : '#FFF'),
                                                        border: `4px solid ${theme === 'dark' ? '#0F172A' : '#FFF'}`,
                                                        boxShadow: `0 0 0 4px ${idx === 0 ? currentTheme.primary : (theme === 'dark' ? '#334155' : '#E2E8F0')}`,
                                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                        fontSize: '18px', fontWeight: 800, color: idx === 0 ? '#FFF' : currentTheme.textSecondary
                                                    }}>
                                                        {idx + 1}
                                                    </div>

                                                    <div style={{
                                                        background: theme === 'dark' ? 'rgba(15, 23, 42, 0.6)' : '#F8FAFC',
                                                        border: `1px solid ${theme === 'dark' ? '#334155' : '#E2E8F0'}`,
                                                        borderRadius: '12px', padding: '16px', textAlign: 'center'
                                                    }}>
                                                        <div style={{ fontSize: '14px', fontWeight: 800, color: currentTheme.text, marginBottom: '4px' }}>
                                                            {station?.station_name}
                                                        </div>
                                                        <div style={{ fontSize: '12px', color: currentTheme.primary, fontWeight: 600, marginBottom: '12px' }}>
                                                            {machine?.machine_code}
                                                        </div>
                                                        <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', fontSize: '11px', color: currentTheme.textSecondary }}>
                                                            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                                <Clock size={10} /> {plan.run_time_minutes}m
                                                            </div>
                                                            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                                <Layers size={10} /> {plan.total_qty.toLocaleString()}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })}

                                        {plans.length === 0 && (
                                            <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '40px', color: currentTheme.textSecondary }}>
                                                No routing steps defined for this order yet.
                                            </div>
                                        )}
                                    </div>
                                </div>

                            </div>
                        </div>
                    </motion.div>
                </motion.div>
            </AnimatePresence>,
            document.body
        );
    };

    React.useEffect(() => {
        setIsLoaded(false);
        const timer = setTimeout(() => {
            setLocalOrders(Array.isArray(salesOrders) ? [...salesOrders] : []);
            const allPlans = salesOrders.flatMap(so => getPlanRowsForSO(so.so_id));
            setLocalPlans(allPlans);
            setIsLoaded(true);
        }, 500);
        return () => clearTimeout(timer);
    }, [viewMode]);

    const [localMachineStatus, setLocalMachineStatus] = React.useState({});

    const handleStartPlan = (planId) => {
        // This simulates sending to Operator system and updating Summary
        startExecution(planId, 'SYSTEM_AUTO');
        addNotification({
            type: 'info',
            title: 'Operator Feed Updated',
            message: 'Real-time production data is now syncing with User Operator terminal.'
        });
    };

    const handlePlanUpdate = (planId, field, value) => {
        updatePlan(planId, { [field]: value });
        setLocalPlans(prev => prev.map(p => p.plan_id === planId ? { ...p, [field]: value } : p));
    };

    const handleAddSiblingPlan = (sourcePlan) => {
        const newPlan = {
            plan_id: Date.now() + Math.random(),
            so_id: sourcePlan.so_id, station_id: sourcePlan.station_id,
            machine_id: machines.find(m => m.station_id === sourcePlan.station_id)?.machine_id || 1,
            sequence: sourcePlan.sequence + 0.1, setup: 15, run: 480, co: 10,
            planned_start: new Date(), planned_end: new Date(), total_qty: 1000,
            setup_time_minutes: 15,
            run_time_minutes: 480,
            changeover_time_minutes: 10
        };

        // Add to context
        addPlan(newPlan);

        // Update local state for UI
        const updatedPlans = [...localPlans, newPlan];
        const soPlans = updatedPlans.filter(p => p.so_id === sourcePlan.so_id);
        soPlans.sort((a, b) => a.sequence - b.sequence);
        soPlans.forEach((p, idx) => p.sequence = idx + 1);
        setLocalPlans(prev => {
            const otherPlans = prev.filter(p => p.so_id !== sourcePlan.so_id);
            return [...otherPlans, ...soPlans];
        });
    };

    const handleRemovePlan = (planId) => {
        removePlan(planId);
        setLocalPlans(prev => prev.filter(p => p.plan_id !== planId));
    };

    const filteredOrders = React.useMemo(() => {
        if (!isLoaded) return [];
        const targetDateStr = viewMode === 'tomorrow' ? '2026-02-11' : '2026-02-10';
        const search = searchTerm.toLowerCase();

        return localOrders.filter(so => {
            if (!so) return false;

            // Search Logic: SO Number, Customer, or Assigned Machine
            const associatedPlans = localPlans.filter(p => p.so_id === so.so_id);
            const matchesMachine = associatedPlans.some(p => {
                const m = getMachineById(p.machine_id);
                return m && m.machine_code.toLowerCase().includes(search);
            });

            const matchesSearch = (so.so_number || '').toLowerCase().includes(search) ||
                (so.customer_name || '').toLowerCase().includes(search) ||
                matchesMachine;

            if (viewMode === 'all') return matchesSearch;
            try { return matchesSearch && new Date(so.customer_due_date).toISOString().split('T')[0] === targetDateStr; } catch (e) { return matchesSearch; }
        });
    }, [localOrders, localPlans, searchTerm, viewMode, isLoaded]);

    const getMachineForStation = (so, stationId) => {
        if (!so) return '-';
        const plan = localPlans.find(p => p.so_id === so.so_id && p.station_id === stationId);
        if (!plan) return '-';
        const machine = getMachineById(plan.machine_id);
        return machine ? machine.machine_code : '-';
    };

    // --- VIEW RENDERERS ---

    const [activeCalendar, setActiveCalendar] = React.useState(null);

    const handleStartDateChange = (soId, date) => {
        setLocalOrders(prev => prev.map(so =>
            so.so_id === soId ? { ...so, start_date: date } : so
        ));

        // Sync with plans
        setLocalPlans(prev => prev.map(p =>
            p.so_id === soId ? { ...p, planned_start: date } : p
        ));

        addNotification({
            type: 'success',
            title: 'Schedule Synchronized',
            message: `Start date for SO ${getSalesOrderById(soId)?.so_number} and all associated plans updated.`
        });
    };

    const renderSODataView = () => {
        const columns = [
            { l: 'TIMESTAMP', i: Clock, w: '100px' },
            { l: '# SO NO.', i: Hash, w: '160px' },
            { l: 'ISSUE DATE', i: Calendar, w: '110px' },
            { l: 'ลูกค้า', i: User, w: '200px' },
            { l: 'ITEM NAME', i: Package, w: '200px' },
            { l: 'DUE DATE', i: CalendarClock, w: '110px' },
            { l: 'WIDTH (MM)', i: Ruler, w: '100px' },
            { l: 'THICKNESS', i: Layers, w: '100px' }
        ];

        return (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} style={currentTheme.card} className={theme === 'dark' ? 'tech-border' : ''}>
                {theme === 'dark' && <div style={{ position: 'absolute', top: 0, left: 0, width: '4px', height: '100%', background: currentTheme.primary, boxShadow: `0 0 20px ${currentTheme.primary}` }}></div>}
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: 0, fontFamily: currentTheme.fontFamily }}>
                        <thead>
                            <tr style={currentTheme.tableHeader}>
                                {columns.map((h, i) => (
                                    <th key={i} style={{ padding: '16px 20px', textAlign: 'left', whiteSpace: 'nowrap', borderRight: currentTheme.columnDivider, minWidth: h.w }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <h.i size={14} color={currentTheme.textSecondary} />
                                            <span style={{ fontSize: '11px', fontWeight: 800 }}>{h.l}</span>
                                        </div>
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {filteredOrders.map((so, idx) => {
                                const isHigh = so.priority === 'HIGH';

                                return (
                                    <motion.tr
                                        key={so.so_id}
                                        whileHover={{ background: currentTheme.tableRow.hoverBg }}
                                        style={{
                                            background: idx % 2 === 0 ? 'transparent' : currentTheme.tableRow.oddBg,
                                            transition: 'all 0.2s', position: 'relative'
                                        }}
                                    >
                                        <td style={{ padding: '14px 20px', fontSize: '12px', color: currentTheme.textSecondary, borderBottom: currentTheme.tableRow.borderBottom, borderRight: currentTheme.columnDivider, fontFamily: 'monospace' }}>
                                            {new Date(so.created_at || Date.now()).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                                        </td>

                                        <td onClick={() => setSelectedSO(so)} style={{ padding: '14px 20px', fontWeight: 800, fontSize: '13px', color: currentTheme.primary, borderBottom: currentTheme.tableRow.borderBottom, borderRight: currentTheme.columnDivider, cursor: 'pointer', textDecoration: 'underline', textUnderlineOffset: '4px' }}>
                                            {so.so_number}
                                        </td>

                                        <td style={{ padding: '14px 20px', fontSize: '12px', color: currentTheme.textSecondary, borderBottom: currentTheme.tableRow.borderBottom, borderRight: currentTheme.columnDivider }}>
                                            <MasterHybridDatePicker
                                                id={`so-start-${so.so_id}`}
                                                value={so.start_date || so.created_at}
                                                onChange={(newDate) => handleStartDateChange(so.so_id, newDate)}
                                                onToggle={setOpenDropdownId}
                                                isOpen={openDropdownId === `so-start-${so.so_id}`}
                                            />
                                        </td>

                                        <td style={{ padding: '14px 20px', fontWeight: 700, fontSize: '12px', color: currentTheme.text, borderBottom: currentTheme.tableRow.borderBottom, borderRight: currentTheme.columnDivider }}>
                                            {so.customer_name}
                                        </td>

                                        <td style={{ padding: '14px 20px', fontSize: '12px', color: currentTheme.text, borderBottom: currentTheme.tableRow.borderBottom, borderRight: currentTheme.columnDivider }}>
                                            {so.item_name}
                                        </td>

                                        <td style={{ padding: '14px 20px', fontSize: '12px', color: currentTheme.text, borderBottom: currentTheme.tableRow.borderBottom, borderRight: currentTheme.columnDivider }}>
                                            <MasterHybridDatePicker
                                                id={`so-due-${so.so_id}`}
                                                value={so.customer_due_date}
                                                onChange={(newDate) => {
                                                    setLocalOrders(prev => prev.map(o => o.so_id === so.so_id ? { ...o, customer_due_date: newDate } : o));
                                                    addNotification({ type: 'success', title: 'Due Date Updated', message: `Deadline for ${so.so_number} shifted to ${newDate.toLocaleDateString('th-TH')}` });
                                                }}
                                                onToggle={setOpenDropdownId}
                                                isOpen={openDropdownId === `so-due-${so.so_id}`}
                                            />
                                        </td>

                                        <td style={{ padding: '14px 20px', fontSize: '12px', color: currentTheme.text, borderBottom: currentTheme.tableRow.borderBottom, borderRight: currentTheme.columnDivider }}>
                                            {so.width || so.width_thick?.split('/')[0] || '-'}
                                        </td>

                                        <td style={{ padding: '14px 20px', fontSize: '12px', color: currentTheme.text, borderBottom: currentTheme.tableRow.borderBottom, borderRight: currentTheme.columnDivider }}>
                                            {so.thickness || so.width_thick?.split('/')[1] || '-'}
                                        </td>
                                    </motion.tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </motion.div>
        );
    };

    const renderTimecardView = () => (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '32px', isolation: 'isolate', fontFamily: currentTheme.fontFamily }}>
            {filteredOrders.map(so => {
                const plans = localPlans.filter(p => p.so_id === so.so_id).sort((a, b) => a.sequence - b.sequence);
                const isHigh = so.priority === 'HIGH';
                const accentColor = isHigh ? currentTheme.danger : currentTheme.primary;

                return (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        key={so.so_id}
                        style={{
                            ...currentTheme.card,
                            padding: 0,
                            overflow: 'hidden',
                            borderLeft: `6px solid ${accentColor}`,
                            boxShadow: theme === 'dark' ? `0 15px 50px -15px ${accentColor}15` : '0 10px 30px -10px rgba(0,0,0,0.05)'
                        }}
                    >
                        {/* Header Frame */}
                        <div style={{
                            padding: '20px 28px',
                            borderBottom: currentTheme.tableRow.borderBottom,
                            background: theme === 'dark' ? 'linear-gradient(90deg, #0D1627 0%, rgba(13,22,39,0) 100%)' : '#F8FAFC',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center'
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                                <div onClick={() => setSelectedSO(so)} style={{ cursor: 'pointer' }}>
                                    <div style={{ fontSize: '10px', fontWeight: 800, color: currentTheme.textSecondary, letterSpacing: '2px', marginBottom: '4px' }}>ORDER_TRACKING</div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '18px', fontWeight: 900, color: currentTheme.text }}>
                                        {so.so_number}
                                        <Terminal size={16} color={currentTheme.primary} />
                                    </div>
                                </div>
                                <div style={{ width: '1px', height: '32px', background: 'rgba(255,255,255,0.05)' }}></div>
                                <div>
                                    <div style={{ fontSize: '10px', fontWeight: 800, color: currentTheme.textSecondary, letterSpacing: '1px', marginBottom: '4px' }}>CLIENT</div>
                                    <div style={{ fontSize: '14px', fontWeight: 700, color: currentTheme.text }}>{so.customer_name}</div>
                                </div>
                                <div style={{ width: '1px', height: '32px', background: 'rgba(255,255,255,0.05)' }}></div>
                                <div>
                                    <div style={{ fontSize: '10px', fontWeight: 800, color: currentTheme.textSecondary, letterSpacing: '1px', marginBottom: '4px' }}>QTY_TARGET</div>
                                    <div style={{ fontSize: '14px', fontWeight: 900, color: currentTheme.accent }}>{so.total_qty?.toLocaleString()} <span style={{ fontSize: '10px', opacity: 0.7 }}>PCS</span></div>
                                </div>
                            </div>

                            <div style={{ display: 'flex', gap: '12px' }}>
                                <button
                                    onClick={() => {
                                        plans.forEach(p => completeExecution(p.plan_id, p.total_qty || 1000, 0));
                                        addNotification({
                                            type: 'success',
                                            title: 'Production Complete',
                                            message: `Logged success for ${so.so_number}. Verifying in SO Data...`
                                        });
                                        setActiveSubTab('SETUP');
                                        setSelectedSO(so);
                                    }}
                                    style={{
                                        display: 'flex', gap: '8px', alignItems: 'center', padding: '10px 20px',
                                        background: theme === 'dark' ? 'rgba(16, 185, 129, 0.1)' : '#10B981',
                                        color: theme === 'dark' ? '#10B981' : '#fff',
                                        border: theme === 'dark' ? `1px solid #10B981` : 'none',
                                        borderRadius: '6px', fontWeight: 900, fontSize: '11px', cursor: 'pointer', textTransform: 'uppercase'
                                    }}
                                >
                                    <CheckCircle size={14} /> <span>Success</span>
                                </button>
                                <button
                                    onClick={() => {
                                        addNotification({
                                            type: 'info',
                                            title: 'Routing Updated',
                                            message: `Plan adjustments for ${so.so_number} sent to Plan Manager.`
                                        });
                                        setActiveSubTab('PRODUCTION PLAN');
                                        setSearchTerm(so.so_number);
                                    }}
                                    style={{
                                        display: 'flex', gap: '8px', alignItems: 'center', padding: '10px 20px',
                                        background: theme === 'dark' ? 'rgba(56, 189, 248, 0.1)' : currentTheme.primary,
                                        color: theme === 'dark' ? currentTheme.primary : '#fff',
                                        border: theme === 'dark' ? `1px solid ${currentTheme.primary}` : 'none',
                                        borderRadius: '6px', fontWeight: 900, fontSize: '11px', cursor: 'pointer', textTransform: 'uppercase'
                                    }}
                                >
                                    <Play size={14} /> <span>Process to Plan</span>
                                </button>
                            </div>
                        </div>

                        <div style={{ overflowX: 'auto', padding: '12px 24px 24px' }}>
                            <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: '0 8px', fontSize: '12px' }}>
                                <thead>
                                    <tr>
                                        {['ROUTING_STEP', 'RESOURCE_ASSIGNMENT', 'LANE', 'SETUP_MIN', 'RUN_MIN', 'C/O_MIN', 'ACTIONS'].map(h => (
                                            <th key={h} style={{ padding: '0 12px 10px', textAlign: 'left', color: currentTheme.textSecondary, fontSize: '10px', textTransform: 'uppercase', fontWeight: 800, letterSpacing: '1px' }}>{h}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {plans.map((plan, idx) => {
                                        const isSameStationAsPrev = idx > 0 && plans[idx - 1].station_id === plan.station_id;
                                        const station = getStationById(plan.station_id);

                                        return (
                                            <motion.tr
                                                key={plan.plan_id}
                                                initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                                                style={{ background: theme === 'dark' ? 'rgba(255,255,255,0.01)' : '#FFFFFF', transition: 'all 0.2s' }}
                                            >
                                                <td style={{ padding: '12px', borderTopLeftRadius: '8px', borderBottomLeftRadius: '8px', border: `1px solid ${theme === 'dark' ? 'rgba(255,255,255,0.03)' : 'transparent'}` }}>
                                                    {!isSameStationAsPrev ? (
                                                        <CustomDropdown
                                                            id={`station-${plan.plan_id}`}
                                                            options={stations.map(s => ({ value: s.station_id, label: s.station_name }))}
                                                            value={plan.station_id}
                                                            onChange={(val) => handlePlanUpdate(plan.plan_id, 'station_id', val)}
                                                            placeholder="Select Station"
                                                            title="Routing Step"
                                                            icon={Layers}
                                                            isOpen={openDropdownId === `station-${plan.plan_id}`}
                                                            onToggle={setOpenDropdownId}
                                                        />
                                                    ) : (
                                                        <div style={{ display: 'flex', alignItems: 'center', height: '100%', paddingLeft: '24px' }}>
                                                            <div style={{ width: '12px', height: '40px', borderLeft: `2px solid ${accentColor}40`, borderBottom: `2px solid ${accentColor}40`, transform: 'translateY(-50%)', marginTop: '-20px', borderBottomLeftRadius: '8px' }}></div>
                                                        </div>
                                                    )}
                                                </td>
                                                <td style={{ padding: '12px', border: `1px solid ${theme === 'dark' ? 'rgba(255,255,255,0.03)' : 'transparent'}` }}>
                                                    <CustomDropdown
                                                        id={`machine-${plan.plan_id}`}
                                                        options={machines.filter(m => m.station_id === plan.station_id).map(m => ({ value: m.machine_id, label: m.machine_code }))}
                                                        value={plan.machine_id}
                                                        onChange={(val) => handlePlanUpdate(plan.plan_id, 'machine_id', val)}
                                                        placeholder="Select Machine"
                                                        title="Assign Resource"
                                                        icon={Cpu}
                                                        isOpen={openDropdownId === `machine-${plan.plan_id}`}
                                                        onToggle={setOpenDropdownId}
                                                    />
                                                </td>
                                                <td style={{ padding: '12px', border: `1px solid ${theme === 'dark' ? 'rgba(255,255,255,0.03)' : 'transparent'}` }}>
                                                    <CustomDropdown
                                                        id={`lane-${plan.plan_id}`}
                                                        options={[
                                                            { value: 'Lane A', label: 'Lane A' },
                                                            { value: 'Lane B', label: 'Lane B' },
                                                            { value: 'Double Lane', label: 'Double Lane' },
                                                            { value: 'N/A', label: 'None' }
                                                        ]}
                                                        value={plan.lane || 'Lane A'}
                                                        onChange={(val) => handlePlanUpdate(plan.plan_id, 'lane', val)}
                                                        placeholder="Select Lane"
                                                        title="Production Lane"
                                                        icon={Zap}
                                                        isOpen={openDropdownId === `lane-${plan.plan_id}`}
                                                        onToggle={setOpenDropdownId}
                                                    />
                                                </td>
                                                <td style={{ padding: '12px', border: `1px solid ${theme === 'dark' ? 'rgba(255,255,255,0.03)' : 'transparent'}` }}>
                                                    <input
                                                        type="number"
                                                        disabled={!canEdit}
                                                        value={plan.setup ?? 15}
                                                        onChange={(e) => handlePlanUpdate(plan.plan_id, 'setup', parseInt(e.target.value) || 0)}
                                                        style={{ ...currentTheme.input, width: '100%', textAlign: 'center', padding: '12px 8px', fontSize: '14px', fontWeight: 800, fontFamily: 'monospace' }}
                                                    />
                                                </td>
                                                <td style={{ padding: '12px', border: `1px solid ${theme === 'dark' ? 'rgba(255,255,255,0.03)' : 'transparent'}` }}>
                                                    <input
                                                        type="number"
                                                        disabled={!canEdit}
                                                        value={plan.run ?? 480}
                                                        onChange={(e) => handlePlanUpdate(plan.plan_id, 'run', parseInt(e.target.value) || 0)}
                                                        style={{ ...currentTheme.input, width: '100%', textAlign: 'center', padding: '12px 8px', fontSize: '14px', fontWeight: 800, fontFamily: 'monospace', background: theme === 'dark' ? 'rgba(59, 130, 246, 0.05)' : '#FFF' }}
                                                    />
                                                </td>
                                                <td style={{ padding: '12px', border: `1px solid ${theme === 'dark' ? 'rgba(255,255,255,0.03)' : 'transparent'}` }}>
                                                    <input
                                                        type="number"
                                                        disabled={!canEdit}
                                                        value={plan.co ?? 10}
                                                        onChange={(e) => handlePlanUpdate(plan.plan_id, 'co', parseInt(e.target.value) || 0)}
                                                        style={{ ...currentTheme.input, width: '100%', textAlign: 'center', padding: '12px 8px', fontSize: '14px', fontWeight: 800, fontFamily: 'monospace' }}
                                                    />
                                                </td>
                                                <td style={{ padding: '12px', borderTopRightRadius: '8px', borderBottomRightRadius: '8px', border: `1px solid ${theme === 'dark' ? 'rgba(255,255,255,0.03)' : 'transparent'}` }}>
                                                    <div style={{ display: 'flex', gap: '8px' }}>
                                                        <button
                                                            onClick={() => handleAddSiblingPlan(plan)}
                                                            title="Add Machine to this Station"
                                                            style={{
                                                                padding: '8px', background: `${currentTheme.primary}15`, color: currentTheme.primary,
                                                                border: 'none', borderRadius: '6px', cursor: 'pointer', display: 'flex'
                                                            }}
                                                        >
                                                            <Plus size={14} />
                                                        </button>
                                                        {plans.length > 1 && (
                                                            <button
                                                                onClick={() => handleRemovePlan(plan.plan_id)}
                                                                title="Remove this Machine Entry"
                                                                style={{
                                                                    padding: '8px', background: `${currentTheme.danger}15`, color: currentTheme.danger,
                                                                    border: 'none', borderRadius: '6px', cursor: 'pointer', display: 'flex'
                                                                }}
                                                            >
                                                                <Trash2 size={14} />
                                                            </button>
                                                        )}
                                                    </div>
                                                </td>
                                            </motion.tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </motion.div>
                );
            })}
        </div>
    );
    const renderSetupView = () => {
        const togglePhase = (id) => setExpandedId(expandedId === id ? null : id);

        const setupPhases = [
            { id: 1, icon: FileText, title: 'Phase I: Order Configuration', detail: 'Analysis & Batching', renderer: renderSODataView, color: '#818cf8' },
            { id: 2, icon: Cpu, title: 'Phase II: Machine Monitoring', detail: 'Real-time Audit', renderer: renderMachineMonitorView, color: '#0ea5e9' },
            { id: 3, icon: Settings, title: 'Phase III: Logic Parameters', detail: 'System Tuning', renderer: renderMasterConfigView, color: '#10b981' },
            { id: 4, icon: Clock, title: 'Phase IV: Floor Routing', detail: 'Execution Plan', renderer: renderTimecardView, color: '#f59e0b' }
        ];

        return (
            <div className="reveal-up" style={{ display: 'flex', flexDirection: 'column', gap: '20px', paddingBottom: '160px' }}>
                {/* Minimalist Summary Header */}
                <div style={{ padding: '0 10px 10px', textAlign: 'left' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                        <span style={{ fontSize: '12px', fontWeight: 900, color: currentTheme.primary, textTransform: 'uppercase', letterSpacing: '2px', background: `${currentTheme.primary}15`, padding: '4px 10px', borderRadius: '6px' }}>
                            Pipeline Active
                        </span>
                        <div className="status-glow" style={{ width: '8px', height: '8px', borderRadius: '50%', background: currentTheme.accent }} />
                    </div>
                    <h2 className="logo-gradient" style={{ fontSize: '28px', fontWeight: 900, margin: 0, letterSpacing: '-0.03em' }}>System Setup Sequence</h2>
                    <p style={{ fontSize: '13px', color: currentTheme.textSecondary, marginTop: '4px', fontWeight: 500 }}>Global Initialization Pipeline 01-04 • Secure Sync Engaged</p>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    {setupPhases.map((phase) => {
                        const isOpen = expandedId === phase.id;
                        return (
                            <div
                                key={phase.id}
                                className={`glass-panel ${isOpen ? 'stagger-1' : ''}`}
                                style={{
                                    borderRadius: '24px',
                                    border: `1px solid ${isOpen ? phase.color : (theme === 'dark' ? 'rgba(255,255,255,0.05)' : '#E2E8F0')}`,
                                    boxShadow: isOpen ? `0 20px 50px -12px ${phase.color}20` : 'none',
                                    transition: 'all 0.5s var(--ease-out-expo)',
                                    background: isOpen ? (theme === 'dark' ? 'rgba(15, 23, 42, 0.95)' : 'rgba(255, 255, 255, 0.95)') : currentTheme.card.background
                                }}
                            >
                                {/* MODULE HEADER BAR */}
                                <div
                                    onClick={() => togglePhase(phase.id)}
                                    style={{
                                        display: 'flex', alignItems: 'center', gap: '20px', padding: '20px 24px',
                                        cursor: 'pointer', position: 'relative'
                                    }}
                                >
                                    <div style={{
                                        width: '48px', height: '48px', borderRadius: '14px',
                                        background: isOpen ? phase.color : (theme === 'dark' ? 'rgba(255,255,255,0.03)' : '#F1F5F9'),
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        color: isOpen ? '#FFF' : phase.color, transition: 'all 0.4s var(--ease-out-expo)',
                                        boxShadow: isOpen ? `0 0 20px ${phase.color}60` : 'none'
                                    }}>
                                        <phase.icon size={24} />
                                    </div>
                                    <div style={{ flex: 1 }}>
                                        <h3 style={{ fontSize: '17px', fontWeight: 800, color: currentTheme.text, margin: 0, letterSpacing: '-0.01em' }}>{phase.title}</h3>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
                                            <span style={{ fontSize: '12px', color: currentTheme.textSecondary, fontWeight: 600 }}>{phase.detail}</span>
                                            {isOpen && <span className="shimmer" style={{ width: '40px', height: '2px', borderRadius: '1px' }} />}
                                        </div>
                                    </div>
                                    <motion.div animate={{ rotate: isOpen ? 180 : 0 }} transition={{ type: 'spring', damping: 20 }}>
                                        <ChevronDown size={22} color={isOpen ? phase.color : currentTheme.textSecondary} />
                                    </motion.div>

                                    {/* Active Pulse Indicator */}
                                    {isOpen && (
                                        <div style={{
                                            position: 'absolute', left: 0, top: '20%', bottom: '20%', width: '4px',
                                            background: phase.color, borderRadius: '0 4px 4px 0',
                                            boxShadow: `0 0 15px ${phase.color}`
                                        }} />
                                    )}
                                </div>

                                {/* MODULE CONTENT */}
                                <AnimatePresence>
                                    {isOpen && (
                                        <motion.div
                                            initial={{ height: 0, opacity: 0 }}
                                            animate={{ height: 'auto', opacity: 1 }}
                                            exit={{ height: 0, opacity: 0 }}
                                            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                                        >
                                            <div style={{ padding: '0 24px 32px', borderTop: `1px solid ${theme === 'dark' ? 'rgba(255,255,255,0.05)' : '#F1F5F9'}` }}>
                                                <div className="fade-in" style={{ paddingTop: '24px' }}>
                                                    {phase.renderer()}
                                                </div>
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        );
                    })}
                </div>

                {/* FINAL ACTION */}
                <div style={{ marginTop: '50px', textAlign: 'center' }}>
                    <motion.button
                        whileHover={{ scale: 1.05, translateY: -4 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => {
                            addNotification({ type: 'SUCCESS', title: 'Setup Finalized', message: 'Synchronization live across all endpoints.' });
                            setActiveSubTab('PRODUCTION PLAN');
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="btn-primary"
                        style={{
                            padding: '20px 80px', borderRadius: '24px',
                            fontSize: '16px', fontWeight: 900,
                            display: 'flex', alignItems: 'center', gap: '16px', margin: '0 auto',
                            boxShadow: `0 20px 40px ${currentTheme.primary}40`,
                            letterSpacing: '1px'
                        }}
                    >
                        <Zap size={24} fill="#FFF" /> SYNC & DEPLOY SYSTEM
                    </motion.button>
                    <p style={{ marginTop: '16px', fontSize: '12px', color: currentTheme.textSecondary, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '2px', opacity: 0.5 }}>
                        Enterprise Grade Cloud Orchestration
                    </p>
                </div>
            </div>
        );
    };


    const renderMasterPlanView = () => {
        const columns = [
            { l: 'ลำดับ', w: '60px' },
            { l: 'DATE', w: '80px' },
            { l: 'SO_NUMBER', w: '150px' },
            { l: 'CUSTOMER_DUE_DATE', w: '140px' },
            { l: 'PRIORITY', w: '100px' },
            { l: 'SEQ', w: '60px' },
            { l: 'STATION', w: '90px' },
            { l: 'MACHINE', w: '90px' },
            { l: 'RUNTIME ต่อวัน', w: '120px' },
            { l: 'START_TIME', w: '100px' },
            { l: 'END_TIME', w: '100px' },
            { l: 'TOTAL_QTY', w: '110px' },
            { l: 'PROGRESS', w: '140px' }
        ];

        const flatPlans = localPlans.map(plan => {
            const so = localOrders.find(o => o.so_id === plan.so_id);
            const status = executionStatus[plan.plan_id] || {};
            const station = getStationById(plan.station_id);
            const machine = getMachineById(plan.machine_id);
            const pStart = plan.planned_start ? new Date(plan.planned_start) : new Date();
            const pEnd = plan.planned_end ? new Date(plan.planned_end) : new Date();

            return {
                ...plan,
                so_number: so?.so_number || '-',
                customer_due_date: so?.customer_due_date,
                priority: so?.priority || 'NORMAL',
                total_qty: so?.total_qty || 0,
                station_code: station?.station_code,
                machine_code: machine?.machine_code,
                progress: status.progress || 0,
                is_completed: status.status === 'completed',
                formattedStart: pStart.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
                formattedEnd: pEnd.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
                dateStr: pStart.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit' })
            };
        }).sort((a, b) => a.so_number.localeCompare(b.so_number) || a.sequence - b.sequence);

        const plansBySO = filteredOrders.map(so => {
            const plans = flatPlans.filter(p => p.so_id === so.so_id);
            return { so, plans };
        }).filter(group => group.plans.length > 0);

        return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                {plansBySO.map((group, gIdx) => (
                    <motion.div
                        key={group.so.so_id}
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: gIdx * 0.05 }}
                        className="premium-glass"
                        style={{
                            ...currentTheme.card,
                            padding: 0,
                            overflow: 'hidden',
                            border: theme === 'dark' ? '1px solid rgba(56, 189, 248, 0.2)' : '1px solid #E2E8F0',
                            position: 'relative'
                        }}
                    >
                        {/* Status Glow for Active Plan */}
                        <div style={{
                            position: 'absolute', top: 0, left: 0, width: '4px', height: '100%',
                            background: group.so.priority === 'HIGH' ? currentTheme.danger : currentTheme.primary,
                            boxShadow: `0 0 15px ${group.so.priority === 'HIGH' ? currentTheme.danger : currentTheme.primary}`
                        }}></div>

                        <div style={{
                            padding: '16px 24px',
                            background: theme === 'dark' ? 'rgba(15, 23, 42, 0.8)' : '#F8FAFC',
                            borderBottom: currentTheme.tableRow.borderBottom,
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center'
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <span style={{ fontSize: '15px', fontWeight: 900, color: currentTheme.text, letterSpacing: '1px' }}>{group.so.so_number}</span>
                                <span style={{ fontSize: '11px', fontWeight: 700, color: currentTheme.textSecondary, opacity: 0.8 }}>// {group.so.customer_name}</span>
                                {group.so.priority === 'HIGH' && (
                                    <span className="pulse-text" style={{ fontSize: '10px', fontWeight: 900, color: currentTheme.danger, background: `${currentTheme.danger}15`, padding: '2px 8px', borderRadius: '4px' }}>URGENT_PRIORITY</span>
                                )}
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                                <div style={{ fontSize: '11px', fontWeight: 800, color: currentTheme.textSecondary }}>
                                    TARGET: <span style={{ color: currentTheme.primary }}>{group.so.total_qty?.toLocaleString()} PCS</span>
                                </div>
                                <motion.button
                                    whileHover={{ scale: 1.05, boxShadow: `0 0 20px ${currentTheme.accent}40` }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={() => {
                                        // Release plans to operator
                                        group.plans.forEach(plan => {
                                            releasePlans([plan.plan_id]);
                                        });
                                        addNotification({
                                            type: 'success',
                                            title: 'Deployed to Operator',
                                            message: `SO ${group.so.so_number} (${group.plans.length} jobs) deployed to operator worklist successfully.`
                                        });
                                    }}
                                    style={{
                                        padding: '8px 20px', borderRadius: '8px', border: 'none',
                                        background: `linear-gradient(135deg, ${currentTheme.accent} 0%, #059669 100%)`,
                                        color: '#fff', fontSize: '11px', fontWeight: 900, cursor: 'pointer',
                                        display: 'flex', alignItems: 'center', gap: '8px', letterSpacing: '0.5px',
                                        boxShadow: `0 4px 12px ${currentTheme.accent}30`
                                    }}
                                >
                                    <Zap size={14} fill="currentColor" /> DEPLOY TO OPERATOR
                                </motion.button>
                            </div>
                        </div>
                        <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                                <thead>
                                    <tr style={{ ...currentTheme.tableHeader, background: theme === 'dark' ? 'rgba(15, 23, 42, 0.95)' : '#F1F5F9' }}>
                                        {columns.map((col, i) => (
                                            <th key={i} style={{ padding: '14px 20px', textAlign: 'left', minWidth: col.w, fontSize: '10px', fontWeight: 900, color: currentTheme.textSecondary, opacity: 0.7 }}>{col.l}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {group.plans.map((p, idx) => (
                                        <tr key={p.plan_id} style={{
                                            borderBottom: currentTheme.tableRow.borderBottom,
                                            background: idx % 2 === 0 ? 'transparent' : (theme === 'dark' ? 'rgba(255,255,255,0.01)' : '#FAFAFA'),
                                            transition: 'all 0.2s'
                                        }} className="hover-row">
                                            <td style={{ padding: '12px 20px', fontWeight: 800, color: currentTheme.textSecondary, fontFamily: 'monospace' }}>{String(idx + 1).padStart(2, '0')}</td>
                                            <td style={{ padding: '12px 20px', fontWeight: 600 }}>{p.dateStr}</td>
                                            <td style={{ padding: '12px 20px', fontWeight: 800, color: currentTheme.primary }}>{p.so_number}</td>
                                            <td style={{ padding: '12px 20px', color: currentTheme.textSecondary }}>{p.customer_due_date ? new Date(p.customer_due_date).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit' }) : '-'}</td>
                                            <td style={{ padding: '12px 20px' }}>
                                                <span style={{
                                                    padding: '3px 8px', borderRadius: '4px', fontSize: '9px', fontWeight: 900,
                                                    background: p.priority === 'HIGH' ? `${currentTheme.danger}15` : '#10B98115',
                                                    color: p.priority === 'HIGH' ? currentTheme.danger : '#10B981',
                                                    border: `1px solid ${p.priority === 'HIGH' ? currentTheme.danger : '#10B981'}30`
                                                }}>{p.priority}</span>
                                            </td>
                                            <td style={{ padding: '12px 20px', fontWeight: 700 }}>{p.sequence}</td>
                                            <td style={{ padding: '12px 20px', fontWeight: 700 }}>{p.station_code}</td>
                                            <td style={{ padding: '12px 20px', color: currentTheme.accent, fontWeight: 800 }}>{p.machine_code}</td>
                                            <td style={{ padding: '12px 20px', fontWeight: 700 }}>{p.run || 0}m</td>
                                            <td style={{ padding: '12px 20px', fontWeight: 800, fontFamily: 'monospace', opacity: 0.8 }}>{p.formattedStart}</td>
                                            <td style={{ padding: '12px 20px', fontWeight: 800, color: currentTheme.primary, fontFamily: 'monospace' }}>{p.formattedEnd}</td>
                                            <td style={{ padding: '12px 20px', fontWeight: 800 }}>{p.total_qty.toLocaleString()}</td>
                                            <td style={{ padding: '12px 20px' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                    <div style={{ flex: 1, minWidth: '60px', height: '4px', background: 'rgba(59, 130, 246, 0.1)', borderRadius: '2px', overflow: 'hidden' }}>
                                                        <motion.div
                                                            initial={{ width: 0 }}
                                                            animate={{ width: `${p.progress}%` }}
                                                            style={{ height: '100%', background: p.is_completed ? '#10B981' : currentTheme.primary, boxShadow: `0 0 10px ${p.is_completed ? '#10B981' : currentTheme.primary}40` }}
                                                        />
                                                    </div>
                                                    <span style={{ fontWeight: 800, fontSize: '10px', minWidth: '30px' }}>{p.progress}%</span>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </motion.div>
                ))}
            </div>
        );
    };




    const renderMachineMonitorView = () => {
        // machineSpecs is now defined at component level for shared access

        const statusOptions = [
            { value: 'Active', label: 'Active', color: '#10B981', icon: CheckCircle },
            { value: 'Pending', label: 'Pending', color: '#F59E0B', icon: Clock },
            { value: 'Down', label: 'Down', color: '#EF4444', icon: AlertTriangle }
        ];

        return (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ ...currentTheme.card, padding: 0, overflow: 'hidden' }}>
                <div style={{ padding: '24px', borderBottom: currentTheme.tableRow.borderBottom, display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: theme === 'dark' ? 'rgba(255,255,255,0.02)' : '#F8FAFC' }}>
                    <h3 style={{ fontSize: '16px', fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <Cpu size={20} color={currentTheme.primary} />
                        Machine Resource Monitoring
                    </h3>
                    <div style={{ fontSize: '11px', fontWeight: 700, color: currentTheme.textSecondary }}>{machines.length} Units Online</div>
                </div>

                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                        <thead>
                            <tr style={{ ...currentTheme.tableHeader, background: theme === 'dark' ? '#0B1221' : '#F1F5F9' }}>
                                {['ลำดับ', 'ชื่อเครื่อง', 'Process', 'Max Speed', 'Max Width', 'Color', 'Station', 'Status', 'Timeline'].map(h => (
                                    <th key={h} style={{ padding: '16px 20px', textAlign: 'left', fontWeight: 800, textTransform: 'uppercase', color: currentTheme.textSecondary }}>{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {machines.map((m, idx) => {
                                const spec = machineSpecs[m.machine_code] || { process: '-', speed: '-', width: '-', color: '-', station: '-', colorKey: 'transparent' };
                                const currentStatus = localMachineStatus[m.machine_id] || 'Active';
                                const statusInfo = statusOptions.find(o => o.value === currentStatus);

                                return (
                                    <tr
                                        key={m.machine_id}
                                        onClick={() => setSelectedMachine(m)}
                                        style={{
                                            borderBottom: currentTheme.tableRow.borderBottom,
                                            background: theme === 'light' ? spec.colorKey + '40' : 'transparent',
                                            cursor: 'pointer'
                                        }}
                                        className="hover-row"
                                    >
                                        <td style={{ padding: '14px 20px', fontWeight: 700 }}>{idx + 1}</td>
                                        <td style={{ padding: '14px 20px' }}>
                                            <div style={{ fontWeight: 800, color: currentTheme.primary }}>{m.machine_code}</div>
                                        </td>
                                        <td style={{ padding: '14px 20px' }}>{spec.process}</td>
                                        <td style={{ padding: '14px 20px', fontFamily: 'monospace' }}>{spec.speed}</td>
                                        <td style={{ padding: '14px 20px' }}>{spec.width} mm</td>
                                        <td style={{ padding: '14px 20px', textAlign: 'center' }}>{spec.color}</td>
                                        <td style={{ padding: '14px 20px', fontWeight: 600 }}>{spec.station}</td>
                                        <td style={{ padding: '14px 20px' }}>
                                            <div style={{ position: 'relative' }}>
                                                <select
                                                    value={currentStatus}
                                                    onChange={(e) => setLocalMachineStatus(prev => ({ ...prev, [m.machine_id]: e.target.value }))}
                                                    style={{
                                                        padding: '6px 12px',
                                                        borderRadius: '20px',
                                                        border: `1px solid ${statusInfo?.color}40`,
                                                        background: statusInfo?.color + '15',
                                                        color: statusInfo?.color,
                                                        fontWeight: 800,
                                                        fontSize: '11px',
                                                        cursor: 'pointer',
                                                        appearance: 'none',
                                                        textAlign: 'center',
                                                        minWidth: '100px',
                                                        outline: 'none'
                                                    }}
                                                >
                                                    {statusOptions.map(opt => (
                                                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                                                    ))}
                                                </select>
                                                <div style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}>
                                                    <ChevronDown size={10} color={statusInfo?.color} />
                                                </div>
                                            </div>
                                        </td>
                                        <td style={{ padding: '14px 20px' }}>
                                            <div style={{ width: '100px', height: '6px', background: 'rgba(0,0,0,0.1)', borderRadius: '3px' }}>
                                                <div style={{ width: currentStatus === 'Active' ? '100%' : '30%', height: '100%', background: statusInfo?.color, borderRadius: '3px' }}></div>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </motion.div>
        );
    };

    const renderSummaryView = () => {
        const completedSOs = localOrders.filter(so => checkSOCompletion(so.so_id));
        const activeSOs = localOrders.filter(so => !checkSOCompletion(so.so_id));
        const totalTarget = localOrders.reduce((acc, so) => acc + so.total_qty, 0);
        const totalActual = localOrders.reduce((acc, so) => {
            const soPlans = plans.filter(p => p.so_id === so.so_id);
            return acc + soPlans.reduce((s, p) => s + (executionStatus[p.plan_id]?.actualQty || 0), 0);
        }, 0);
        const totalScrap = localOrders.reduce((acc, so) => {
            const soPlans = plans.filter(p => p.so_id === so.so_id);
            return acc + soPlans.reduce((s, p) => s + (executionStatus[p.plan_id]?.scrapQty || 0), 0);
        }, 0);

        const globalEfficiency = totalTarget > 0 ? (totalActual / totalTarget * 100).toFixed(1) : 0;

        return (
            <div style={{ display: 'grid', gap: '32px', animation: 'fadeIn 0.5s ease-out' }}>
                {/* Dashboard Stats */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px' }}>
                    {[
                        { label: 'Completed Orders', value: completedSOs.length, total: localOrders.length, icon: CheckCircle, color: '#10B981', trend: '+12%' },
                        { label: 'Live Throughput', value: totalActual.toLocaleString(), total: totalTarget.toLocaleString(), icon: Activity, color: '#3B82F6', trend: 'Live' },
                        { label: 'System Efficiency', value: `${globalEfficiency}%`, icon: TrendingUp, color: '#8B5CF6', trend: 'Good' },
                        { label: 'Scrap Mitigation', value: `${(100 - (totalScrap / (totalActual + totalScrap || 1) * 100)).toFixed(1)}%`, icon: Shield, color: '#F59E0B', trend: '-2.4%' }
                    ].map((stat, i) => (
                        <motion.div key={i} whileHover={{ y: -5, scale: 1.02 }} style={{
                            ...currentTheme.card,
                            padding: '24px',
                            position: 'relative',
                            overflow: 'hidden',
                            border: `1px solid ${theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'}`
                        }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                                <div style={{
                                    padding: '10px',
                                    borderRadius: '12px',
                                    background: `${stat.color}15`,
                                    color: stat.color,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                }}>
                                    <stat.icon size={20} />
                                </div>
                                <div style={{ fontSize: '10px', fontWeight: 800, color: stat.color, background: `${stat.color}20`, padding: '4px 8px', borderRadius: '20px' }}>
                                    {stat.trend}
                                </div>
                            </div>
                            <div style={{ fontSize: '11px', fontWeight: 800, color: currentTheme.textSecondary, textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '4px' }}>{stat.label}</div>
                            <div style={{ fontSize: '28px', fontWeight: 800, color: currentTheme.text, letterSpacing: '-1px' }}>{stat.value}</div>
                            {stat.total && (
                                <div style={{ fontSize: '11px', color: currentTheme.textSecondary, marginTop: '4px' }}>
                                    of {stat.total} units
                                </div>
                            )}
                            {/* Micro Chart Path Placeholder */}
                            <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '4px', background: `${stat.color}20` }}>
                                <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: '70%' }}
                                    transition={{ duration: 1.5, delay: i * 0.2 }}
                                    style={{ height: '100%', background: stat.color, borderRadius: '2px' }}
                                />
                            </div>
                        </motion.div>
                    ))}
                </div>

                {/* Main Content Area */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '24px' }}>
                    {/* Detailed Summary Table */}
                    <div style={{ ...currentTheme.card, padding: '0', overflow: 'hidden' }}>
                        <div style={{ padding: '24px', borderBottom: currentTheme.tableRow.borderBottom, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h3 style={{ fontSize: '16px', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <BarChart2 size={20} color={currentTheme.primary} />
                                Master Production Summary
                            </h3>
                            <div style={{ display: 'flex', gap: '8px' }}>
                                <div style={{ padding: '4px', background: theme === 'dark' ? 'rgba(255,255,255,0.05)' : '#F1F5F9', borderRadius: '8px', display: 'flex', gap: '4px' }}>
                                    {['All', 'Active', 'Done'].map(tag => (
                                        <button key={tag} style={{
                                            padding: '4px 12px', border: 'none', borderRadius: '6px', fontSize: '11px', fontWeight: 700,
                                            background: tag === 'All' ? currentTheme.primary : 'transparent',
                                            color: tag === 'All' ? 'white' : currentTheme.textSecondary,
                                            cursor: 'pointer'
                                        }}>{tag}</button>
                                    ))}
                                </div>
                            </div>
                        </div>
                        <div style={{ maxHeight: '500px', overflowY: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                <thead style={{ position: 'sticky', top: 0, background: theme === 'dark' ? '#0B1221' : '#F8FAFC', zIndex: 10 }}>
                                    <tr>
                                        {['SO Number', 'Customer', 'Product', 'Target', 'Actual', 'Efficiency', 'Status'].map(h => (
                                            <th key={h} style={{ padding: '16px 24px', textAlign: 'left', fontSize: '11px', fontWeight: 800, color: currentTheme.textSecondary, textTransform: 'uppercase' }}>{h}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {localOrders.map((so) => {
                                        const isDone = checkSOCompletion(so.so_id);
                                        const soPlans = plans.filter(p => p.so_id === so.so_id);
                                        const actual = soPlans.reduce((acc, p) => acc + (executionStatus[p.plan_id]?.actualQty || 0), 0);
                                        const eff = so.total_qty > 0 ? (actual / so.total_qty * 100).toFixed(0) : 0;

                                        return (
                                            <tr
                                                key={so.so_id}
                                                style={{ borderBottom: currentTheme.tableRow.borderBottom, cursor: 'pointer' }}
                                                onClick={() => setSelectedSO(so)}
                                                className="hover-row"
                                            >
                                                <td style={{ padding: '16px 24px', fontWeight: 700, color: currentTheme.text }}>{so.so_number}</td>
                                                <td style={{ padding: '16px 24px', color: currentTheme.text }}>{so.customer_name}</td>
                                                <td style={{ padding: '16px 24px', color: currentTheme.textSecondary, fontSize: '12px' }}>{so.item_name}</td>
                                                <td style={{ padding: '16px 24px', fontWeight: 700 }}>{so.total_qty.toLocaleString()}</td>
                                                <td style={{ padding: '16px 24px', fontWeight: 700, color: '#10B981' }}>{actual.toLocaleString()}</td>
                                                <td style={{ padding: '16px 24px' }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                        <div style={{ flex: 1, minWidth: '40px', height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '3px' }}>
                                                            <motion.div
                                                                initial={{ width: 0 }}
                                                                animate={{ width: `${Math.min(100, eff)}%` }}
                                                                style={{ height: '100%', background: parseInt(eff) > 90 ? '#10B981' : currentTheme.primary, borderRadius: '3px' }}
                                                            />
                                                        </div>
                                                        <span style={{ fontSize: '11px', fontWeight: 800 }}>{eff}%</span>
                                                    </div>
                                                </td>
                                                <td style={{ padding: '16px 24px' }}>
                                                    <div style={{
                                                        display: 'inline-flex', padding: '4px 10px', borderRadius: '6px', fontSize: '10px', fontWeight: 800,
                                                        background: isDone ? '#10B98115' : '#3B82F615',
                                                        color: isDone ? '#10B981' : '#3B82F6',
                                                        border: `1px solid ${isDone ? '#10B98133' : '#3B82F633'}`
                                                    }}>
                                                        {isDone ? 'COMPLETED' : 'IN PRODUCTION'}
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Right Side Insights */}
                    <div style={{ display: 'grid', gap: '24px' }}>
                        <div style={{ ...currentTheme.card, padding: '24px' }}>
                            <h4 style={{ fontSize: '13px', fontWeight: 800, marginBottom: '20px', textTransform: 'uppercase', letterSpacing: '1px', color: currentTheme.textSecondary }}>Live Production Mix</h4>
                            <div style={{ display: 'grid', gap: '16px' }}>
                                {['Slitting', 'Printing', 'Folding', 'Cutting'].map((dept, i) => (
                                    <div key={dept}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '6px' }}>
                                            <span style={{ fontWeight: 700 }}>{dept}</span>
                                            <span style={{ color: currentTheme.textSecondary }}>{75 - i * 10}%</span>
                                        </div>
                                        <div style={{ height: '6px', background: 'rgba(0,0,0,0.1)', borderRadius: '3px', overflow: 'hidden' }}>
                                            <motion.div
                                                initial={{ width: 0 }}
                                                animate={{ width: `${75 - i * 10}%` }}
                                                style={{ height: '100%', background: `hsl(${220 + i * 20}, 70%, 60%)` }}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div style={{ ...currentTheme.card, padding: '24px', background: theme === 'dark' ? 'linear-gradient(135deg, #4F46E522 0%, #050B14 100%)' : '#EEF2FF', border: '1px solid #4F46E544' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                                <AlertTriangle size={20} color="#F59E0B" />
                                <span style={{ fontWeight: 800, fontSize: '13px', color: '#B45309' }}>Bottleneck Alert</span>
                            </div>
                            <p style={{ fontSize: '12px', lineHeight: '1.6', color: currentTheme.textSecondary, marginBottom: '16px' }}>
                                Printing line PR-02 is operating at 65% capacity due to high setup times. Recommend optimization for SO-2026-0105.
                            </p>
                            <button style={{
                                width: '100%', padding: '10px', borderRadius: '10px', border: 'none', background: '#4F46E5', color: 'white',
                                fontSize: '11px', fontWeight: 800, cursor: 'pointer'
                            }}>VIEW RECOMMENDATIONS</button>
                        </div>
                    </div>
                </div>
            </div>
        );
    };




    const renderPlanOPView = () => {
        // Find active operators and their current assignments based on executionStatus
        const activeAssignments = localPlans.filter(p => {
            const status = executionStatus[p.plan_id];
            return status && (status.state === 'RUNNING' || status.state === 'PAUSED');
        }).map(p => {
            const status = executionStatus[p.plan_id];
            const lastEvent = status.events?.[(status.events?.length || 0) - 1];
            return {
                ...p,
                operatorName: lastEvent?.operator || 'Unknown',
                state: status.state,
                progress: status.actualQty / (p.total_qty || 1) * 100
            };
        });

        return (
            <div style={{ display: 'grid', gap: '32px', animation: 'fadeIn 0.5s ease-out' }}>

                {/* Operator Assignment Matrix */}
                <div style={{ ...currentTheme.card, padding: 0, overflow: 'hidden' }}>
                    <div style={{ padding: '24px', borderBottom: currentTheme.tableRow.borderBottom, display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: theme === 'dark' ? 'rgba(255,255,255,0.02)' : '#F8FAFC' }}>
                        <h3 style={{ fontSize: '16px', fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <HardHat size={20} color={currentTheme.primary} />
                            Resource Planning : Operator Assignment Matrix
                        </h3>
                        <div style={{ display: 'flex', gap: '10px' }}>
                            <button style={{ padding: '8px 16px', borderRadius: '8px', border: 'none', background: currentTheme.primary, color: 'white', fontSize: '11px', fontWeight: 800, cursor: 'pointer' }}>
                                ADD ASSIGNMENT
                            </button>
                        </div>
                    </div>

                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ ...currentTheme.tableHeader, background: theme === 'dark' ? '#0B1221' : '#F1F5F9' }}>
                                    {['Station', 'Active Operator', 'Assigned Machine', 'Current Job', 'Shift Status', 'Efficiency', 'Timeline'].map(h => (
                                        <th key={h} style={{ padding: '16px 24px', textAlign: 'left', fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', color: currentTheme.textSecondary }}>{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {stations.map(station => {
                                    const assignment = activeAssignments.find(a => a.station_id === station.station_id);
                                    const machine = assignment ? getMachineById(assignment.machine_id) : null;
                                    const so = assignment ? localOrders.find(o => o.so_id === assignment.so_id) : null;

                                    return (
                                        <tr key={station.station_id} style={{ borderBottom: currentTheme.tableRow.borderBottom }} className="hover-row">
                                            <td style={{ padding: '20px 24px' }}>
                                                <div style={{ fontSize: '14px', fontWeight: 800, color: currentTheme.text }}>{station.station_code}</div>
                                                <div style={{ fontSize: '11px', color: currentTheme.textSecondary }}>{station.station_name}</div>
                                            </td>
                                            <td style={{ padding: '20px 24px' }}>
                                                {assignment ? (
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                        <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: currentTheme.primary + '30', color: currentTheme.primary, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '12px' }}>
                                                            {assignment.operatorName[0]}
                                                        </div>
                                                        <span style={{ fontWeight: 700, fontSize: '13px' }}>{assignment.operatorName}</span>
                                                    </div>
                                                ) : (
                                                    <span style={{ color: currentTheme.textSecondary, fontSize: '11px', fontStyle: 'italic' }}>Unassigned</span>
                                                )}
                                            </td>
                                            <td style={{ padding: '20px 24px' }}>
                                                <div style={{ padding: '4px 10px', borderRadius: '6px', background: theme === 'dark' ? '#1E293B' : '#F1F5F9', display: 'inline-block', fontWeight: 700, fontSize: '12px', color: currentTheme.primary }}>
                                                    {machine ? machine.machine_code : '--'}
                                                </div>
                                            </td>
                                            <td style={{ padding: '20px 24px' }}>
                                                {so ? (
                                                    <div>
                                                        <div style={{ fontWeight: 800, fontSize: '12px' }}>{so.so_number}</div>
                                                        <div style={{ fontSize: '10px', color: currentTheme.textSecondary }}>{so.customer_name}</div>
                                                    </div>
                                                ) : '--'}
                                            </td>
                                            <td style={{ padding: '20px 24px' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                    <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: assignment ? (assignment.state === 'RUNNING' ? '#10B981' : '#F59E0B') : '#64748B' }}></div>
                                                    <span style={{ fontSize: '11px', fontWeight: 700 }}>{assignment ? (assignment.state === 'RUNNING' ? 'ON DUTY' : 'PENDING') : 'STANDBY'}</span>
                                                </div>
                                            </td>
                                            <td style={{ padding: '20px 24px' }}>
                                                <div style={{ fontWeight: 800, color: '#10B981' }}>{assignment ? '98.2%' : '--'}</div>
                                            </td>
                                            <td style={{ padding: '20px 24px' }}>
                                                <div style={{ display: 'flex', gap: '8px' }}>
                                                    {assignment ? (
                                                        <motion.button
                                                            whileHover={{ scale: 1.05 }}
                                                            whileTap={{ scale: 0.95 }}
                                                            onClick={() => {
                                                                plans.filter(p => p.so_id === assignment.so_id).forEach(p => completeExecution(p.plan_id, p.total_qty, 0));
                                                                addNotification({
                                                                    type: 'success',
                                                                    title: 'Job Completed',
                                                                    message: `Operator ${assignment.operatorName} reported completion for ${assignment.so_number}.`
                                                                });
                                                                setActiveSubTab('SUMMARY');
                                                            }}
                                                            style={{
                                                                padding: '6px 14px', borderRadius: '6px', border: 'none',
                                                                background: '#10B981', color: 'white', fontSize: '10px', fontWeight: 900, cursor: 'pointer'
                                                            }}
                                                        >
                                                            REPORT FINISH
                                                        </motion.button>
                                                    ) : (
                                                        <span style={{ fontSize: '10px', color: currentTheme.textSecondary, opacity: 0.5 }}>NO ACTIVE WORK</span>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        );
    };

    const renderMasterConfigView = () => {
        const handleConfigChange = (key, newValue) => {
            setMasterConfig(prev => prev.map(c => c.key === key ? { ...c, value: newValue } : c));
        };

        return (
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="premium-glass"
                style={{
                    ...currentTheme.card,
                    padding: 0,
                    overflow: 'hidden',
                    border: theme === 'dark' ? '1px solid rgba(56, 189, 248, 0.2)' : '1px solid #E2E8F0',
                    boxShadow: theme === 'dark' ? '0 0 40px rgba(56, 189, 248, 0.1)' : '0 10px 30px rgba(0,0,0,0.05)'
                }}
            >
                {/* Header Section */}
                <div style={{
                    padding: '32px 40px',
                    borderBottom: theme === 'dark' ? '1px solid rgba(56, 189, 248, 0.1)' : '1px solid #E2E8F0',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    background: theme === 'dark' ?
                        'linear-gradient(90deg, rgba(15, 23, 42, 0.8) 0%, rgba(15, 23, 42, 0.4) 100%)' :
                        'linear-gradient(90deg, #F8FAFC 0%, #FFFFFF 100%)'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                        <div style={{
                            width: '56px', height: '56px', borderRadius: '16px',
                            background: theme === 'dark' ? 'rgba(56, 189, 248, 0.1)' : '#E0F2FE',
                            border: `1px solid ${currentTheme.primary}40`,
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            boxShadow: `0 0 20px ${currentTheme.primary}20`
                        }}>
                            <Settings size={28} color={currentTheme.primary} className="spin-slow" />
                        </div>
                        <div>
                            <h3 style={{
                                fontSize: '20px', fontWeight: 800, margin: 0, letterSpacing: '-0.5px',
                                background: `linear-gradient(to right, ${currentTheme.primary}, ${currentTheme.accent})`,
                                WebkitBackgroundClip: 'text',
                                WebkitTextFillColor: 'transparent',
                                textShadow: theme === 'dark' ? `0 0 20px ${currentTheme.primary}40` : 'none'
                            }}>
                                SYSTEM MASTER CONFIGURATION
                            </h3>
                            <div style={{
                                fontSize: '12px', color: currentTheme.textSecondary, fontWeight: 600,
                                marginTop: '6px', display: 'flex', alignItems: 'center', gap: '8px',
                                fontFamily: 'monospace'
                            }}>
                                <Shield size={12} color={currentTheme.success} />
                                <span style={{ opacity: 0.7 }}>SECURE_PLANNING_ENGINE::V2.4.0</span>
                            </div>
                        </div>
                    </div>

                    <motion.button
                        whileHover={{ scale: 1.02, boxShadow: `0 0 30px ${currentTheme.accent}40` }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => {
                            addNotification({
                                type: 'success',
                                title: 'Enterprise Sync Success',
                                message: 'Global parameters updated. Recalculating all station schedules and syncing with Plan Manager...'
                            });
                            // Simulation of heavy recalculation
                            setTimeout(() => {
                                setActiveSubTab('SUMMARY');
                            }, 1200);
                        }}
                        style={{
                            padding: '12px 24px', borderRadius: '12px', border: 'none',
                            background: `linear-gradient(135deg, ${currentTheme.accent} 0%, #059669 100%)`,
                            color: '#fff', fontWeight: 800, fontSize: '13px', cursor: 'pointer',
                            display: 'flex', alignItems: 'center', gap: '10px',
                            boxShadow: `0 4px 15px ${currentTheme.accent}30`,
                            position: 'relative', overflow: 'hidden'
                        }}
                    >
                        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '1px', background: 'rgba(255,255,255,0.4)' }}></div>
                        <Save size={18} /> SAVE & SYNC
                    </motion.button>
                </div>

                {/* Content Table */}
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: '0 8px', padding: '0 24px' }}>
                        <thead>
                            <tr>
                                {
                                    ['CATEGORY', 'CONFIG KEY', 'VALUE SETTING', 'DESCRIPTION', 'NODE STATUS'].map((h, i) => (
                                        <th key={h} style={{
                                            padding: '20px 24px',
                                            textAlign: i === 2 ? 'center' : 'left',
                                            fontWeight: 800, fontSize: '11px', letterSpacing: '1px',
                                            color: currentTheme.textSecondary,
                                            opacity: 0.8,
                                            width: i === 0 ? '140px' : i === 1 ? '240px' : i === 2 ? '180px' : i === 4 ? '150px' : 'auto'
                                        }}>
                                            {h}
                                        </th>
                                    ))
                                }
                            </tr>
                        </thead>
                        <tbody>
                            {masterConfig.map((c, idx) => (
                                <motion.tr
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: idx * 0.05 }}
                                    key={idx}
                                    style={{
                                        position: 'relative',
                                        transition: 'all 0.2s'
                                    }}
                                >


                                    {/* Category */}
                                    <td style={{
                                        padding: '16px 24px',
                                        background: theme === 'dark' ? 'rgba(30, 41, 59, 0.3)' : '#FFFFFF',
                                        borderTopLeftRadius: '12px', borderBottomLeftRadius: '12px',
                                        borderTop: `1px solid ${theme === 'dark' ? '#334155' : '#E2E8F0'}`,
                                        borderBottom: `1px solid ${theme === 'dark' ? '#334155' : '#E2E8F0'}`,
                                        borderLeft: `1px solid ${theme === 'dark' ? '#334155' : '#E2E8F0'}`,
                                    }}>
                                        <div style={{
                                            display: 'inline-flex', alignItems: 'center', padding: '6px 12px', borderRadius: '8px',
                                            fontSize: '11px', fontWeight: 800, letterSpacing: '0.5px',
                                            background: c.category === 'WIP' ? 'rgba(245, 158, 11, 0.1)' : (c.category === 'SHIFT' ? 'rgba(59, 130, 246, 0.1)' : 'rgba(16, 185, 129, 0.1)'),
                                            color: c.category === 'WIP' ? '#F59E0B' : (c.category === 'SHIFT' ? '#3B82F6' : '#10B981'),
                                            border: `1px solid ${c.category === 'WIP' ? '#F59E0B' : (c.category === 'SHIFT' ? '#3B82F6' : '#10B981')}30`,
                                        }}>
                                            {c.category}
                                        </div>
                                    </td>

                                    {/* Key */}
                                    <td style={{
                                        padding: '16px 24px',
                                        background: theme === 'dark' ? 'rgba(30, 41, 59, 0.3)' : '#FFFFFF',
                                        borderTop: `1px solid ${theme === 'dark' ? '#334155' : '#E2E8F0'}`,
                                        borderBottom: `1px solid ${theme === 'dark' ? '#334155' : '#E2E8F0'}`,
                                    }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                            <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: currentTheme.primary, boxShadow: `0 0 8px ${currentTheme.primary}` }}></div>
                                            <span style={{ fontWeight: 600, fontFamily: 'monospace', color: currentTheme.text, fontSize: '14px' }}>{c.key}</span>
                                        </div>
                                    </td>

                                    {/* Value Input */}
                                    <td style={{
                                        padding: '16px 24px', textAlign: 'center',
                                        background: theme === 'dark' ? 'rgba(30, 41, 59, 0.3)' : '#FFFFFF',
                                        borderTop: `1px solid ${theme === 'dark' ? '#334155' : '#E2E8F0'}`,
                                        borderBottom: `1px solid ${theme === 'dark' ? '#334155' : '#E2E8F0'}`,
                                    }}>
                                        <div style={{ position: 'relative', display: 'inline-block' }}>
                                            <input
                                                type="text"
                                                value={c.value}
                                                onChange={(e) => handleConfigChange(c.key, e.target.value)}
                                                style={{
                                                    width: '120px', padding: '10px', textAlign: 'center',
                                                    fontSize: '14px', fontWeight: 700, fontFamily: 'monospace',
                                                    color: currentTheme.primary,
                                                    background: theme === 'dark' ? '#0F172A' : '#F1F5F9',
                                                    border: `1px solid ${currentTheme.primary}40`,
                                                    borderRadius: '8px',
                                                    boxShadow: `inset 0 2px 4px rgba(0,0,0,0.2), 0 0 0 1px ${currentTheme.primary}10`,
                                                    outline: 'none',
                                                    transition: 'all 0.2s'
                                                }}
                                                onFocus={(e) => {
                                                    e.target.style.borderColor = currentTheme.primary;
                                                    e.target.style.boxShadow = `0 0 0 4px ${currentTheme.primary}20`;
                                                }}
                                                onBlur={(e) => {
                                                    e.target.style.borderColor = `${currentTheme.primary}40`;
                                                    e.target.style.boxShadow = `inset 0 2px 4px rgba(0,0,0,0.2), 0 0 0 1px ${currentTheme.primary}10`;
                                                }}
                                            />
                                        </div>
                                    </td>

                                    {/* Description */}
                                    <td style={{
                                        padding: '16px 24px',
                                        background: theme === 'dark' ? 'rgba(30, 41, 59, 0.3)' : '#FFFFFF',
                                        borderTop: `1px solid ${theme === 'dark' ? '#334155' : '#E2E8F0'}`,
                                        borderBottom: `1px solid ${theme === 'dark' ? '#334155' : '#E2E8F0'}`,
                                        color: currentTheme.textSecondary, fontSize: '13px', fontWeight: 500
                                    }}>
                                        {c.description}
                                    </td>

                                    {/* Status */}
                                    <td style={{
                                        padding: '16px 24px',
                                        background: theme === 'dark' ? 'rgba(30, 41, 59, 0.3)' : '#FFFFFF',
                                        borderTopRightRadius: '12px', borderBottomRightRadius: '12px',
                                        borderTop: `1px solid ${theme === 'dark' ? '#334155' : '#E2E8F0'}`,
                                        borderBottom: `1px solid ${theme === 'dark' ? '#334155' : '#E2E8F0'}`,
                                        borderRight: `1px solid ${theme === 'dark' ? '#334155' : '#E2E8F0'}`,
                                    }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <div className="pulse-dot" style={{ background: '#10B981', boxShadow: `0 0 8px #10B981` }}></div>
                                            <span style={{ color: '#10B981', fontSize: '11px', fontWeight: 800, letterSpacing: '0.5px' }}>SYNCED</span>
                                        </div>
                                    </td>
                                </motion.tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </motion.div>
        );
    };

    const renderPlaceholder = (title) => (
        <div style={{ ...currentTheme.card, height: '400px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '20px' }}>
            <Box size={48} color={currentTheme.textSecondary} />
            <div style={{ fontSize: '18px', fontWeight: 700, color: currentTheme.text }}>{title} Module</div>
            <div style={{ fontSize: '13px', color: currentTheme.textSecondary, fontFamily: 'monospace' }}>_SYSTEM_MODULE_NOT_INITIALIZED</div>
        </div>
    );

    if (!isLoaded) {
        return (
            <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '20px', background: currentTheme.bg }}>
                <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1.5, ease: 'linear' }}>
                    <RefreshCcw size={48} color={currentTheme.primary} />
                </motion.div>
                <div style={{ letterSpacing: '0.2em', fontSize: '12px', fontWeight: 800, color: currentTheme.text, textTransform: 'uppercase' }}>
                    System Initializing...
                </div>
            </div>
        );
    }

    return (
        <div style={{
            padding: '24px 32px',
            background: currentTheme.bg,
            minHeight: '100vh',
            color: currentTheme.text,
            position: 'relative',
            fontFamily: currentTheme.fontFamily
        }}>
            {/* Subtle Background Gradient (static) */}
            <div style={{
                position: 'fixed', inset: 0,
                background: theme === 'dark'
                    ? 'radial-gradient(circle at 50% 0%, rgba(30, 41, 59, 0.4) 0%, transparent 60%)'
                    : 'radial-gradient(circle at 50% 0%, rgba(239, 246, 255, 0.6) 0%, transparent 60%)',
                pointerEvents: 'none', zIndex: 0
            }}></div>

            {/* Content Wrapper */}
            <div style={{ position: 'relative', zIndex: 10 }}>
                {/* Header Section */}
                <motion.div
                    initial={{ y: -20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ duration: 0.4 }}
                    style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '32px' }}
                >
                    <div>
                        <h1 style={{
                            margin: 0, fontSize: '24px',
                            letterSpacing: theme === 'dark' ? '0.05em' : '-0.02em',
                            color: currentTheme.text, fontWeight: 700,
                            textTransform: theme === 'dark' ? 'uppercase' : 'none',
                            display: 'flex', alignItems: 'center', gap: '12px'
                        }}>
                            {theme === 'dark' && <Activity size={24} color={currentTheme.accent} />}
                            Production Output Log
                        </h1>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '6px' }}>
                            <div className="pulse-dot" style={{ background: currentTheme.accent }}></div>
                            <p style={{ color: currentTheme.textSecondary, margin: 0, fontSize: '13px', fontFamily: theme === 'dark' ? 'monospace' : 'inherit' }}>
                                {theme === 'dark' ? '> SYSTEM_READY // MONITORING_ACTIVE_NODE_1' : 'Real-time Resource Allocation & Planning'}
                            </p>
                        </div>
                    </div>

                    <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                        {/* Tabs */}
                        <div style={{
                            display: 'flex', alignItems: 'center', padding: '4px', gap: '4px',
                            background: theme === 'light' ? '#FFFFFF' : 'rgba(15, 23, 42, 0.8)',
                            backdropFilter: 'blur(20px)',
                            border: `1px solid ${theme === 'dark' ? 'rgba(56, 189, 248, 0.2)' : '#E2E8F0'}`,
                            borderRadius: '12px',
                            boxShadow: theme === 'dark' ? '0 0 20px rgba(0,0,0,0.3)' : '0 2px 8px rgba(0,0,0,0.05)'
                        }}>
                            {['SETUP', 'PRODUCTION PLAN', 'PLAN OP', 'SUMMARY'].map((tab) => (
                                <motion.button
                                    key={tab}
                                    onClick={() => setActiveSubTab(tab)}
                                    whileHover={{ y: -2 }}
                                    whileTap={{ scale: 0.95 }}
                                    style={{
                                        padding: '10px 24px',
                                        borderRadius: '10px',
                                        border: 'none',
                                        background: activeSubTab === tab ? (theme === 'dark' ? 'rgba(56, 189, 248, 0.15)' : '#FFF') : 'transparent',
                                        color: activeSubTab === tab ? (theme === 'dark' ? '#38BDF8' : currentTheme.primary) : currentTheme.textSecondary,
                                        fontSize: '11px',
                                        fontWeight: 800,
                                        cursor: 'pointer',
                                        transition: 'all 0.2s',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '8px',
                                        boxShadow: activeSubTab === tab && theme === 'light' ? '0 4px 12px rgba(0,0,0,0.05)' : 'none',
                                        whiteSpace: 'nowrap'
                                    }}
                                >
                                    {tab === 'SETUP' && <Settings size={14} />}
                                    {tab === 'PRODUCTION PLAN' && <Calendar size={14} />}
                                    {tab === 'PLAN OP' && <HardHat size={14} />}
                                    {tab === 'SUMMARY' && <BarChart2 size={14} />}
                                    {tab}
                                </motion.button>
                            ))}
                        </div>
                    </div>
                </motion.div>

                {/* Search Bar */}
                <motion.div
                    initial={{ y: 10, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.1 }}
                    style={{ display: 'flex', gap: '16px', marginBottom: '24px' }}
                >
                    <div style={{ position: 'relative', flex: 1 }}>
                        <Search size={16} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: currentTheme.textSecondary }} />
                        <input
                            style={{
                                ...currentTheme.input,
                                width: '100%',
                                padding: '14px 14px 14px 48px',
                                fontSize: '13px',
                                fontFamily: theme === 'dark' ? 'monospace' : 'inherit',
                                transition: 'all 0.2s ease'
                            }}
                            placeholder={theme === 'dark' ? "SEARCH_QUERY > SO_NUMBER | MACHINE_ID..." : "Search SO Number or Machine..."}
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                            onFocus={(e) => {
                                e.target.style.boxShadow = `0 0 0 2px ${currentTheme.primary}40`;
                                e.target.style.borderColor = currentTheme.primary;
                            }}
                            onBlur={(e) => {
                                e.target.style.boxShadow = 'none';
                                e.target.style.borderColor = theme === 'dark' ? '#334155' : '#E2E8F0';
                            }}
                        />
                    </div>
                    <motion.button
                        whileHover={{ scale: 1.05, rotate: 90 }}
                        whileTap={{ scale: 0.95 }}
                        style={{
                            padding: '0',
                            borderRadius: theme === 'dark' ? '4px' : '8px',
                            border: theme === 'dark' ? `1px solid ${currentTheme.primary}40` : '1px solid #E2E8F0',
                            background: theme === 'dark' ? 'rgba(0,0,0,0.4)' : '#FFFFFF',
                            color: currentTheme.textSecondary,
                            width: '48px', height: '48px',
                            cursor: 'pointer',
                            display: 'flex', alignItems: 'center', justifyContent: 'center'
                        }}
                    >
                        <RefreshCcw size={16} />
                    </motion.button>
                </motion.div>

                {/* Content Area */}
                <AnimatePresence mode="wait">
                    <motion.div
                        key={activeSubTab}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.25 }}
                    >
                        {activeSubTab === 'SETUP' && renderSetupView()}
                        {activeSubTab === 'PRODUCTION PLAN' && renderMasterPlanView()}
                        {activeSubTab === 'PLAN OP' && renderPlanOPView()}
                        {activeSubTab === 'SUMMARY' && renderSummaryView()}
                    </motion.div>
                </AnimatePresence>
            </div>

            {/* === OPTIMIZED CSS === */}
            <style>{`
                /* Pulsing Dot Indicator */
                .pulse-dot {
                    width: 8px;
                    height: 8px;
                    border-radius: 50%;
                    animation: pulse 2s ease-in-out infinite;
                }
                
                @keyframes pulse {
                    0%, 100% { 
                        opacity: 1;
                        box-shadow: 0 0 0 0 ${currentTheme.accent}80;
                    }
                    50% { 
                        opacity: 0.7;
                        box-shadow: 0 0 0 8px ${currentTheme.accent}00;
                    }
                }

                /* Smooth transitions only */
                input, button {
                    transition: all 0.2s ease;
                }
                
                .tech-border {
                    box-shadow: 0 0 20px rgba(0,0,0,0.5);
                }
            `}</style>

            {/* SO Detail Modal */}
            {renderSODetailModal()}

            {/* Machine Detail Modal */}
            {selectedMachine && (() => {
                const spec = machineSpecs[selectedMachine.machine_code] || {};
                const currentStatus = localMachineStatus[selectedMachine.machine_id] || 'Active';
                const machinePlans = localPlans.filter(p => p.machine_id === selectedMachine.machine_id).sort((a, b) => a.sequence - b.sequence);

                return ReactDOM.createPortal(
                    <AnimatePresence>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setSelectedMachine(null)}
                            style={{
                                position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(12px)',
                                zIndex: 10000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px'
                            }}
                        >
                            <motion.div
                                initial={{ scale: 0.95, y: 30 }}
                                animate={{ scale: 1, y: 0 }}
                                exit={{ scale: 0.95, y: 30 }}
                                onClick={(e) => e.stopPropagation()}
                                style={{
                                    ...currentTheme.card,
                                    width: '100%', maxWidth: '1000px', maxHeight: '90vh', overflow: 'hidden',
                                    display: 'flex', flexDirection: 'column',
                                    border: `1px solid ${currentTheme.primary}40`,
                                    boxShadow: `0 0 60px ${currentTheme.primary}20`
                                }}
                            >
                                {/* Machine Header */}
                                <div style={{
                                    padding: '32px', borderBottom: currentTheme.tableRow.borderBottom,
                                    background: theme === 'dark' ? 'linear-gradient(90deg, #0B1221 0%, rgba(15,23,42,0.5) 100%)' : '#F8FAFC',
                                    display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                                }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                                        <div style={{
                                            width: '64px', height: '64px', borderRadius: '16px',
                                            background: currentStatus === 'Active' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            border: `1px solid ${currentStatus === 'Active' ? '#10B981' : '#EF4444'}`,
                                            boxShadow: `0 0 20px ${currentStatus === 'Active' ? '#10B981' : '#EF4444'}40`
                                        }}>
                                            <Cpu size={32} color={currentStatus === 'Active' ? '#10B981' : '#EF4444'} />
                                        </div>
                                        <div>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                                                <h2 style={{ margin: 0, fontSize: '28px', fontWeight: 800, color: currentTheme.text, letterSpacing: '-1px' }}>{selectedMachine.machine_code}</h2>
                                                <span style={{
                                                    padding: '4px 12px', borderRadius: '20px',
                                                    background: currentStatus === 'Active' ? '#10B981' : '#EF4444', color: '#FFF',
                                                    fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px'
                                                }}>
                                                    {currentStatus === 'Active' ? 'ONLINE' : 'OFFLINE'}
                                                </span>
                                            </div>
                                            <p style={{ margin: 0, fontSize: '15px', color: currentTheme.textSecondary, fontWeight: 500 }}>
                                                {spec.station} • {spec.process}
                                            </p>
                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', gap: '12px' }}>
                                        <button
                                            onClick={() => {
                                                setSelectedMachine(null);
                                                setActiveSubTab('PRODUCTION PLAN');
                                                setSearchTerm(selectedMachine.machine_code);
                                                addNotification({
                                                    type: 'info',
                                                    title: 'Resource Filter Applied',
                                                    message: `Showing production schedule for ${selectedMachine.machine_code}`
                                                });
                                            }}
                                            style={{
                                                padding: '8px 16px', borderRadius: '12px', border: `1px solid ${currentTheme.primary}40`,
                                                background: `${currentTheme.primary}15`, color: currentTheme.primary,
                                                fontSize: '11px', fontWeight: 800, cursor: 'pointer',
                                                display: 'flex', alignItems: 'center', gap: '8px', transition: 'all 0.2s'
                                            }}
                                        >
                                            <Calendar size={14} /> MONITOR IN TIMECARD
                                        </button>
                                        <button onClick={() => setSelectedMachine(null)} style={{
                                            width: '40px', height: '40px', borderRadius: '12px', border: `1px solid ${theme === 'dark' ? '#334155' : '#E2E8F0'}`,
                                            background: 'transparent', color: currentTheme.textSecondary, cursor: 'pointer',
                                            display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s'
                                        }}>
                                            <X size={20} />
                                        </button>
                                    </div>
                                </div>

                                {/* Machine Content */}
                                <div style={{ flex: 1, overflowY: 'auto', padding: '40px' }}>
                                    <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '32px' }}>

                                        {/* Left Column: Stats & Specs */}
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
                                            {/* Live Stats Grid */}
                                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
                                                <div style={{ background: theme === 'dark' ? 'rgba(30, 41, 59, 0.4)' : '#FFF', padding: '20px', borderRadius: '16px', border: `1px solid ${theme === 'dark' ? '#334155' : '#E2E8F0'}` }}>
                                                    <div style={{ fontSize: '12px', color: currentTheme.textSecondary, marginBottom: '8px', fontWeight: 700 }}>OEE (Est.)</div>
                                                    <div style={{ fontSize: '24px', fontWeight: 800, color: currentTheme.primary }}>{spec.health || 100}%</div>
                                                    <div style={{ width: '100%', height: '4px', background: '#334155', borderRadius: '2px', marginTop: '12px', overflow: 'hidden' }}>
                                                        <div style={{ width: `${spec.health || 100}%`, height: '100%', background: currentTheme.primary }}></div>
                                                    </div>
                                                </div>
                                                <div style={{ background: theme === 'dark' ? 'rgba(30, 41, 59, 0.4)' : '#FFF', padding: '20px', borderRadius: '16px', border: `1px solid ${theme === 'dark' ? '#334155' : '#E2E8F0'}` }}>
                                                    <div style={{ fontSize: '12px', color: currentTheme.textSecondary, marginBottom: '8px', fontWeight: 700 }}>Avg Speed</div>
                                                    <div style={{ fontSize: '24px', fontWeight: 800, color: currentTheme.accent }}>{spec.speed}</div>
                                                    <div style={{ fontSize: '11px', color: currentTheme.textSecondary, marginTop: '4px' }}>Optimal Range</div>
                                                </div>
                                                <div style={{ background: theme === 'dark' ? 'rgba(30, 41, 59, 0.4)' : '#FFF', padding: '20px', borderRadius: '16px', border: `1px solid ${theme === 'dark' ? '#334155' : '#E2E8F0'}` }}>
                                                    <div style={{ fontSize: '12px', color: currentTheme.textSecondary, marginBottom: '8px', fontWeight: 700 }}>Queue</div>
                                                    <div style={{ fontSize: '24px', fontWeight: 800, color: currentTheme.text }}>{machinePlans.length} Jobs</div>
                                                    <div style={{ fontSize: '11px', color: currentTheme.textSecondary, marginTop: '4px' }}>Pending</div>
                                                </div>
                                            </div>

                                            {/* Technical Specs */}
                                            <div style={{ background: theme === 'dark' ? 'rgba(30, 41, 59, 0.4)' : '#FFF', padding: '24px', borderRadius: '20px', border: `1px solid ${theme === 'dark' ? '#334155' : '#E2E8F0'}` }}>
                                                <h3 style={{ margin: '0 0 20px 0', fontSize: '16px', fontWeight: 800, color: currentTheme.text, display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                    <Settings size={18} color={currentTheme.primary} /> Technical Specifications
                                                </h3>
                                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                                                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px', borderBottom: `1px solid ${theme === 'dark' ? '#334155' : '#E2E8F0'}` }}>
                                                        <span style={{ fontSize: '13px', color: currentTheme.textSecondary }}>Max Width</span>
                                                        <span style={{ fontSize: '13px', fontWeight: 700, color: currentTheme.text }}>{spec.width} mm</span>
                                                    </div>
                                                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px', borderBottom: `1px solid ${theme === 'dark' ? '#334155' : '#E2E8F0'}` }}>
                                                        <span style={{ fontSize: '13px', color: currentTheme.textSecondary }}>Capabilities</span>
                                                        <span style={{ fontSize: '13px', fontWeight: 700, color: currentTheme.text }}>{spec.process}</span>
                                                    </div>
                                                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px', borderBottom: `1px solid ${theme === 'dark' ? '#334155' : '#E2E8F0'}` }}>
                                                        <span style={{ fontSize: '13px', color: currentTheme.textSecondary }}>Color Support</span>
                                                        <span style={{ fontSize: '13px', fontWeight: 700, color: currentTheme.text }}>{spec.color}</span>
                                                    </div>
                                                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px', borderBottom: `1px solid ${theme === 'dark' ? '#334155' : '#E2E8F0'}` }}>
                                                        <span style={{ fontSize: '13px', color: currentTheme.textSecondary }}>Last Maint.</span>
                                                        <span style={{ fontSize: '13px', fontWeight: 700, color: currentTheme.text }}>{spec.maintenance || 'Unknown'}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Right Column: Job Queue */}
                                        <div style={{ background: theme === 'dark' ? 'rgba(30, 41, 59, 0.4)' : '#FFF', borderRadius: '20px', border: `1px solid ${theme === 'dark' ? '#334155' : '#E2E8F0'}`, display: 'flex', flexDirection: 'column' }}>
                                            <div style={{ padding: '20px', borderBottom: `1px solid ${theme === 'dark' ? '#334155' : '#E2E8F0'}` }}>
                                                <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 800, color: currentTheme.text, display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                    <List size={18} color={currentTheme.accent} /> Scheduled Jobs
                                                </h3>
                                            </div>
                                            <div style={{ flex: 1, overflowY: 'auto', padding: '16px' }}>
                                                {machinePlans.length > 0 ? (
                                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                                        {machinePlans.map((plan, i) => {
                                                            const so = localOrders.find(o => o.so_id === plan.so_id);
                                                            return (
                                                                <div key={plan.plan_id} style={{
                                                                    padding: '16px', borderRadius: '12px',
                                                                    background: i === 0 ? (theme === 'dark' ? 'rgba(16, 185, 129, 0.1)' : '#DCFCE7') : (theme === 'dark' ? 'rgba(30, 41, 59, 0.6)' : '#F8FAFC'),
                                                                    border: i === 0 ? '1px solid #10B981' : `1px solid ${theme === 'dark' ? '#334155' : '#E2E8F0'}`
                                                                }}>
                                                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                                                                        <span style={{ fontSize: '12px', fontWeight: 800, color: i === 0 ? '#10B981' : currentTheme.text }}>S{plan.sequence} • {so?.so_number}</span>
                                                                        {i === 0 && <span style={{ fontSize: '10px', fontWeight: 700, color: '#10B981', textTransform: 'uppercase' }}>Running</span>}
                                                                    </div>
                                                                    <div style={{ fontSize: '11px', color: currentTheme.textSecondary }}>{so?.item_name}</div>
                                                                    <div style={{ marginTop: '8px', paddingTop: '8px', borderTop: `1px dashed ${theme === 'dark' ? '#334155' : '#E2E8F0'}`, display: 'flex', justifyContent: 'space-between', fontSize: '11px' }}>
                                                                        <span>⏱ {plan.run_time_minutes}m</span>
                                                                        <span>📦 {plan.total_qty.toLocaleString()}</span>
                                                                    </div>
                                                                </div>
                                                            );
                                                        })}
                                                    </div>
                                                ) : (
                                                    <div style={{ padding: '40px', textAlign: 'center', color: currentTheme.textSecondary, fontSize: '13px' }}>
                                                        No jobs currently scheduled
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        </motion.div>
                    </AnimatePresence>,
                    document.body
                );
            })()}
        </div>
    );
}
