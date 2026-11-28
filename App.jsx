import React, { useState, useEffect, useMemo } from 'react';
import {
  Tv,
  Plus,
  Search,
  Bell,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  MessageCircle,
  RefreshCw,
  Copy,
  Check,
  Eye,
  EyeOff,
  Edit3,
  Trash2,
  Settings,
  Download,
  Upload,
  X,
  Calendar,
  DollarSign,
  Phone,
  Mail,
  KeyRound,
  User,
  Sparkles,
  ChevronRight,
  Clock
} from 'lucide-react';

const PLATFORMS = [
  { name: 'Netflix', color: '#E50914', bg: 'bg-red-500/15', text: 'text-red-400', border: 'border-red-500/30' },
  { name: 'Disney+', color: '#113CCF', bg: 'bg-blue-500/15', text: 'text-blue-400', border: 'border-blue-500/30' },
  { name: 'Max', color: '#002BE7', bg: 'bg-indigo-500/15', text: 'text-indigo-400', border: 'border-indigo-500/30' },
  { name: 'Prime Video', color: '#00A8E1', bg: 'bg-sky-500/15', text: 'text-sky-400', border: 'border-sky-500/30' },
  { name: 'Spotify', color: '#1DB954', bg: 'bg-emerald-500/15', text: 'text-emerald-400', border: 'border-emerald-500/30' },
  { name: 'YouTube Premium', color: '#FF0000', bg: 'bg-rose-500/15', text: 'text-rose-400', border: 'border-rose-500/30' },
  { name: 'Crunchyroll', color: '#F47521', bg: 'bg-orange-500/15', text: 'text-orange-400', border: 'border-orange-500/30' },
  { name: 'IPTV / Magis', color: '#00FF88', bg: 'bg-[#00FF88]/15', text: 'text-[#00FF88]', border: 'border-[#00FF88]/30' },
  { name: 'Otro', color: '#A855F7', bg: 'bg-purple-500/15', text: 'text-purple-400', border: 'border-purple-500/30' }
];

const addDaysToToday = (days) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().split('T')[0];
};

const INITIAL_DEMO_ACCOUNTS = [
  {
    id: 'demo-1',
    clientName: 'Carlos Mendoza',
    phone: '573001234567',
    platform: 'Netflix',
    email: 'cuentas.vip1@gmail.com',
    password: 'Net2026*Perfil2',
    profile: 'Perfil 2 - PIN 1420',
    price: 15000,
    startDate: addDaysToToday(-28),
    endDate: addDaysToToday(2),
    notes: 'Cliente puntual'
  },
  {
    id: 'demo-2',
    clientName: 'Laura Gómez',
    phone: '573109876543',
    platform: 'Disney+',
    email: 'disney.combo@outlook.com',
    password: 'Dis2026#Kids',
    profile: 'Perfil 4 - Laura',
    price: 12000,
    startDate: addDaysToToday(-32),
    endDate: addDaysToToday(-2),
    notes: 'Pendiente renovar combo'
  },
  {
    id: 'demo-3',
    clientName: 'Andrés Felipe',
    phone: '573154567890',
    platform: 'Max',
    email: 'max.platino@gmail.com',
    password: 'Max*9988',
    profile: 'Perfil 1',
    price: 11000,
    startDate: addDaysToToday(-10),
    endDate: addDaysToToday(20),
    notes: ''
  }
];

const DEFAULT_SETTINGS = {
  currency: 'COP',
  alertDays: 3,
  waTemplate:
    'Hola {cliente} 👋, te recordamos que tu cuenta de *{platform}* ({perfil}) vence el *{fecha}* ({estado}). ¿Deseas renovar por un mes más? 🎬✨'
};

export default function App() {
  const [accounts, setAccounts] = useState(() => {
    try {
      const saved = localStorage.getItem('streamtrack_accounts_v2');
      return saved ? JSON.parse(saved) : INITIAL_DEMO_ACCOUNTS;
    } catch {
      return INITIAL_DEMO_ACCOUNTS;
    }
  });

  const [settings, setSettings] = useState(() => {
    try {
      const saved = localStorage.getItem('streamtrack_settings_v2');
      return saved ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) } : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  const [activeTab, setActiveTab] = useState('accounts');
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [visiblePasswords, setVisiblePasswords] = useState({});
  const [copiedId, setCopiedId] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isAlertsOpen, setIsAlertsOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState(null);
  const [notifPermission, setNotifPermission] = useState(
    typeof Notification !== 'undefined' ? Notification.permission : 'unsupported'
  );

  const [formData, setFormData] = useState({
    clientName: '',
    phone: '',
    platform: 'Netflix',
    email: '',
    password: '',
    profile: '',
    price: '',
    startDate: addDaysToToday(0),
    endDate: addDaysToToday(30),
    notes: ''
  });

  useEffect(() => {
    localStorage.setItem('streamtrack_accounts_v2', JSON.stringify(accounts));
  }, [accounts]);

  useEffect(() => {
    localStorage.setItem('streamtrack_settings_v2', JSON.stringify(settings));
  }, [settings]);

  const getDaysRemaining = (endDateStr) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const [year, month, day] = endDateStr.split('-').map(Number);
    const end = new Date(year, month - 1, day);
    end.setHours(0, 0, 0, 0);
    return Math.round((end - today) / (1000 * 60 * 60 * 24));
  };

  const getAccountStatus = (endDateStr) => {
    const days = getDaysRemaining(endDateStr);
    if (days < 0) {
      return {
        key: 'expired',
        days,
        label: `Vencida hace ${Math.abs(days)}d`,
        badgeBg: 'bg-red-500/15 text-red-400 border-red-500/30',
        borderAccent: 'border-l-red-500'
      };
    }
    if (days === 0) {
      return {
        key: 'expiring',
        days,
        label: '¡Vence HOY!',
        badgeBg: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
        borderAccent: 'border-l-amber-400'
      };
    }
    if (days <= settings.alertDays) {
      return {
        key: 'expiring',
        days,
        label: `Vence en ${days}d`,
        badgeBg: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
        borderAccent: 'border-l-amber-400'
      };
    }
    return {
      key: 'active',
      days,
      label: `Activa (${days}d)`,
      badgeBg: 'bg-[#00FF88]/15 text-[#00FF88] border-[#00FF88]/30',
      borderAccent: 'border-l-[#00FF88]'
    };
  };

  const stats = useMemo(() => {
    let active = 0;
    let expiring = 0;
    let expired = 0;
    let revenue = 0;

    accounts.forEach((acc) => {
      const st = getAccountStatus(acc.endDate);
      if (st.key === 'active') active++;
      if (st.key === 'expiring') expiring++;
      if (st.key === 'expired') expired++;
      revenue += Number(acc.price) || 0;
    });

    return { active, expiring, expired, urgent: expiring + expired, revenue };
  }, [accounts, settings.alertDays]);

  const urgentAccounts = useMemo(() => {
    return accounts
      .map((acc) => ({ ...acc, statusInfo: getAccountStatus(acc.endDate) }))
      .filter((acc) => acc.statusInfo.key === 'expiring' || acc.statusInfo.key === 'expired')
      .sort((a, b) => a.statusInfo.days - b.statusInfo.days);
  }, [accounts, settings.alertDays]);

  const filteredAccounts = useMemo(() => {
    return accounts
      .map((acc) => ({ ...acc, statusInfo: getAccountStatus(acc.endDate) }))
      .filter((acc) => {
        if (activeTab === 'expiring') {
          if (acc.statusInfo.key !== 'expiring' && acc.statusInfo.key !== 'expired') return false;
        } else if (statusFilter !== 'all' && acc.statusInfo.key !== statusFilter) {
          return false;
        }

        if (!searchQuery.trim()) return true;
        const q = searchQuery.toLowerCase();
        return (
          acc.clientName.toLowerCase().includes(q) ||
          acc.platform.toLowerCase().includes(q) ||
          acc.email.toLowerCase().includes(q) ||
          acc.phone.includes(q)
        );
      })
      .sort((a, b) => a.statusInfo.days - b.statusInfo.days);
  }, [accounts, activeTab, statusFilter, searchQuery, settings.alertDays]);

  const formatMoney = (amount) => {
    const num = Number(amount) || 0;
    if (settings.currency === 'USD') {
      return `$${num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD`;
    }
    return `$${num.toLocaleString('es-CO')} COP`;
  };

  const handleCopy = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const handleRenewMonth = (id) => {
    setAccounts((prev) =>
      prev.map((acc) => {
        if (acc.id !== id) return acc;
        const days = getDaysRemaining(acc.endDate);
        const baseDate = days < 0 ? new Date() : new Date(acc.endDate + 'T00:00:00');
        baseDate.setDate(baseDate.getDate() + 30);
        return {
          ...acc,
          endDate: baseDate.toISOString().split('T')[0]
        };
      })
    );
  };

  const sendWhatsAppReminder = (acc) => {
    const st = getAccountStatus(acc.endDate);
    const cleanPhone = acc.phone.replace(/\D/g, '');
    const estadoTexto =
      st.days < 0
        ? `venció hace ${Math.abs(st.days)} día(s)`
        : st.days === 0
        ? 'vence HOY'
        : `vence en ${st.days} día(s)`;

    const message = settings.waTemplate
      .replace(/{cliente}/gi, acc.clientName)
      .replace(/{platform}/gi, acc.platform)
      .replace(/{plataforma}/gi, acc.platform)
      .replace(/{perfil}/gi, acc.profile || 'Cuenta completa')
      .replace(/{fecha}/gi, acc.endDate)
      .replace(/{estado}/gi, estadoTexto);

    const url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const openNewForm = () => {
    setEditingAccount(null);
    setFormData({
      clientName: '',
      phone: '57',
      platform: 'Netflix',
      email: '',
      password: '',
      profile: '',
      price: '',
      startDate: addDaysToToday(0),
      endDate: addDaysToToday(30),
      notes: ''
    });
    setIsFormOpen(true);
  };

  const openEditForm = (acc) => {
    setEditingAccount(acc);
    setFormData({ ...acc });
    setIsFormOpen(true);
  };

  const handleSaveAccount = (e) => {
    e.preventDefault();
    if (!formData.clientName.trim() || !formData.endDate) return;

    if (editingAccount) {
      setAccounts((prev) =>
        prev.map((item) => (item.id === editingAccount.id ? { ...formData, id: item.id } : item))
      );
    } else {
      setAccounts((prev) => [{ ...formData, id: `acc-${Date.now()}` }, ...prev]);
    }
    setIsFormOpen(false);
  };

  const handleDeleteAccount = (id) => {
    if (window.confirm('¿Eliminar esta cuenta de streaming?')) {
      setAccounts((prev) => prev.filter((item) => item.id !== id));
    }
  };

  const requestNotifications = async () => {
    if (typeof Notification === 'undefined') return;
    const perm = await Notification.requestPermission();
    setNotifPermission(perm);
    if (perm === 'granted') {
      new Notification('StreamTrack Activo 🎬', {
        body: `Tienes ${stats.urgent} cuenta(s) vencidas o por vencer pronto.`
      });
    }
  };

  const exportBackup = () => {
    const blob = new Blob([JSON.stringify({ accounts, settings }, null, 2)], {
      type: 'application/json'
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `streamtrack-respaldo-${addDaysToToday(0)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importBackup = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target.result);
        if (Array.isArray(parsed.accounts)) {
          setAccounts(parsed.accounts);
          if (parsed.settings) setSettings(parsed.settings);
          alert('Respaldo restaurado correctamente.');
        }
      } catch {
        alert('Archivo de respaldo inválido.');
      }
    };
    reader.readAsText(file);
  };

  const getPlatformStyle = (name) =>
    PLATFORMS.find((p) => p.name === name) || PLATFORMS[PLATFORMS.length - 1];

  return (
    <div className="min-h-screen bg-[#050505] text-white pb-28 md:pb-12 selection:bg-[#00FF88] selection:text-black">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-[#050505]/90 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#00FF88]/15 border border-[#00FF88]/40 flex items-center justify-center shadow-[0_0_15px_rgba(0,255,136,0.2)]">
              <Tv className="w-5 h-5 text-[#00FF88]" />
            </div>
            <div>
              <h1 className="font-bold text-lg tracking-tight leading-none">
                Stream<span className="text-[#00FF88]">Track</span>
              </h1>
              <p className="text-[11px] text-zinc-400 mt-0.5">Panel de Vencimientos</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsAlertsOpen(true)}
              className="relative p-2.5 rounded-xl bg-zinc-900 border border-white/10 hover:border-[#00FF88]/40 transition active:scale-95"
              aria-label="Alertas"
            >
              <Bell className="w-5 h-5 text-zinc-200" />
              {stats.urgent > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1 rounded-full bg-red-500 text-white text-[11px] font-bold flex items-center justify-center animate-pulse">
                  {stats.urgent}
                </span>
              )}
            </button>

            <button
              onClick={openNewForm}
              className="hidden md:flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#00FF88] text-black font-bold text-sm hover:brightness-110 transition shadow-[0_0_20px_rgba(0,255,136,0.3)]"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              Nueva Cuenta
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 pt-4 space-y-5">
        {/* Banner Alerta Urgente */}
        {stats.urgent > 0 && activeTab !== 'settings' && (
          <button
            onClick={() => setIsAlertsOpen(true)}
            className="w-full text-left p-3.5 rounded-2xl bg-gradient-to-r from-red-500/15 via-amber-500/10 to-zinc-900 border border-amber-500/30 flex items-center justify-between gap-3 active:scale-[0.99] transition"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5 text-amber-400" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">
                  {stats.expired > 0 && `${stats.expired} vencida(s)`}
                  {stats.expired > 0 && stats.expiring > 0 && ' · '}
                  {stats.expiring > 0 && `${stats.expiring} por vencer`}
                </p>
                <p className="text-xs text-zinc-400">Toca para enviar recordatorios por WhatsApp</p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-zinc-400 shrink-0" />
          </button>
        )}

        {activeTab !== 'settings' ? (
          <>
            {/* KPIs */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="p-3.5 rounded-2xl bg-zinc-900/90 border border-white/10">
                <span className="text-xs text-zinc-400 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#00FF88]" /> Activas
                </span>
                <p className="text-2xl font-bold mt-1 text-white">{stats.active}</p>
              </div>

              <div className="p-3.5 rounded-2xl bg-zinc-900/90 border border-white/10">
                <span className="text-xs text-zinc-400 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-amber-400" /> Por vencer
                </span>
                <p className="text-2xl font-bold mt-1 text-amber-400">{stats.expiring}</p>
              </div>

              <div className="p-3.5 rounded-2xl bg-zinc-900/90 border border-white/10">
                <span className="text-xs text-zinc-400 flex items-center gap-1.5">
                  <XCircle className="w-3.5 h-3.5 text-red-400" /> Vencidas
                </span>
                <p className="text-2xl font-bold mt-1 text-red-400">{stats.expired}</p>
              </div>

              <div className="p-3.5 rounded-2xl bg-zinc-900/90 border border-[#00FF88]/20">
                <span className="text-xs text-zinc-400 flex items-center gap-1.5">
                  <DollarSign className="w-3.5 h-3.5 text-[#00FF88]" /> Cartera Mensual
                </span>
                <p className="text-lg md:text-xl font-bold mt-1 text-[#00FF88] truncate">
                  {formatMoney(stats.revenue)}
                </p>
              </div>
            </div>

            {/* Buscador + Filtros */}
            <div className="space-y-3">
              <div className="relative">
                <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar cliente, plataforma, correo o teléfono..."
                  className="w-full pl-10 pr-9 py-3 rounded-xl bg-zinc-900 border border-white/10 text-base md:text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#00FF88]"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {activeTab === 'accounts' && (
                <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
                  {[
                    { id: 'all', label: `Todas (${accounts.length})` },
                    { id: 'expiring', label: `Por vencer (${stats.expiring})` },
                    { id: 'expired', label: `Vencidas (${stats.expired})` },
                    { id: 'active', label: `Activas (${stats.active})` }
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setStatusFilter(tab.id)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap border transition ${
                        statusFilter === tab.id
                          ? 'bg-[#00FF88] text-black border-[#00FF88]'
                          : 'bg-zinc-900 text-zinc-300 border-white/10 hover:border-white/25'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Lista de Cuentas */}
            {filteredAccounts.length === 0 ? (
              <div className="text-center py-14 px-4 rounded-3xl bg-zinc-900/50 border border-white/10">
                <Tv className="w-10 h-10 text-zinc-600 mx-auto mb-3" />
                <p className="font-semibold text-zinc-200">No hay cuentas en esta vista</p>
                <p className="text-xs text-zinc-500 mt-1">
                  Agrega una nueva suscripción o cambia los filtros de búsqueda.
                </p>
                <button
                  onClick={openNewForm}
                  className="mt-4 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#00FF88] text-black font-bold text-sm"
                >
                  <Plus className="w-4 h-4" /> Registrar Venta
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {filteredAccounts.map((acc) => {
                  const pStyle = getPlatformStyle(acc.platform);
                  const isPassVisible = !!visiblePasswords[acc.id];

                  return (
                    <div
                      key={acc.id}
                      className={`rounded-2xl bg-zinc-900/95 border border-white/10 border-l-4 ${acc.statusInfo.borderAccent} p-4 flex flex-col justify-between gap-3.5`}
                    >
                      {/* Cabecera de tarjeta */}
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span
                              className={`px-2.5 py-0.5 rounded-lg text-xs font-bold border ${pStyle.bg} ${pStyle.text} ${pStyle.border}`}
                            >
                              {acc.platform}
                            </span>
                            <span
                              className={`px-2.5 py-0.5 rounded-lg text-xs font-semibold border ${acc.statusInfo.badgeBg}`}
                            >
                              {acc.statusInfo.label}
                            </span>
                          </div>
                          <h3 className="font-bold text-base text-white mt-2">{acc.clientName}</h3>
                          <p className="text-xs text-zinc-400 flex items-center gap-1.5 mt-0.5">
                            <Phone className="w-3 h-3" /> +{acc.phone}
                            {acc.profile && <span>· {acc.profile}</span>}
                          </p>
                        </div>

                        <div className="text-right shrink-0">
                          <p className="font-bold text-sm text-[#00FF88]">{formatMoney(acc.price)}</p>
                          <p className="text-[11px] text-zinc-400 mt-0.5 flex items-center justify-end gap-1">
                            <Calendar className="w-3 h-3" /> {acc.endDate}
                          </p>
                        </div>
                      </div>

                      {/* Credenciales con copiado rápido */}
                      <div className="rounded-xl bg-black/60 border border-white/5 p-2.5 space-y-2 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-zinc-400 truncate flex items-center gap-1.5">
                            <Mail className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                            <span className="truncate text-zinc-200">{acc.email || 'Sin correo'}</span>
                          </span>
                          {acc.email && (
                            <button
                              onClick={() => handleCopy(acc.email, `${acc.id}-email`)}
                              className="px-2 py-1 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 flex items-center gap-1 shrink-0 active:scale-95"
                            >
                              {copiedId === `${acc.id}-email` ? (
                                <>
                                  <Check className="w-3 h-3 text-[#00FF88]" /> Copiado
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3 h-3" /> Correo
                                </>
                              )}
                            </button>
                          )}
                        </div>

                        <div className="flex items-center justify-between gap-2">
                          <span className="text-zinc-400 truncate flex items-center gap-1.5">
                            <KeyRound className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                            <span className="font-mono text-zinc-200">
                              {acc.password
                                ? isPassVisible
                                  ? acc.password
                                  : '••••••••••'
                                : 'Sin clave'}
                            </span>
                          </span>
                          {acc.password && (
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                onClick={() =>
                                  setVisiblePasswords((p) => ({ ...p, [acc.id]: !p[acc.id] }))
                                }
                                className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300"
                                aria-label="Mostrar clave"
                              >
                                {isPassVisible ? (
                                  <EyeOff className="w-3.5 h-3.5" />
                                ) : (
                                  <Eye className="w-3.5 h-3.5" />
                                )}
                              </button>
                              <button
                                onClick={() => handleCopy(acc.password, `${acc.id}-pass`)}
                                className="px-2 py-1 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 flex items-center gap-1 active:scale-95"
                              >
                                {copiedId === `${acc.id}-pass` ? (
                                  <>
                                    <Check className="w-3 h-3 text-[#00FF88]" /> Listo
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3 h-3" /> Clave
                                  </>
                                )}
                              </button>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Acciones táctiles */}
                      <div className="flex items-center gap-2 pt-0.5">
                        <button
                          onClick={() => sendWhatsAppReminder(acc)}
                          className="flex-1 py-2.5 px-3 rounded-xl bg-[#25D366]/15 hover:bg-[#25D366]/25 border border-[#25D366]/30 text-[#25D366] font-semibold text-xs flex items-center justify-center gap-1.5 active:scale-95 transition"
                        >
                          <MessageCircle className="w-4 h-4" /> WhatsApp
                        </button>

                        <button
                          onClick={() => handleRenewMonth(acc.id)}
                          className="flex-1 py-2.5 px-3 rounded-xl bg-[#00FF88]/15 hover:bg-[#00FF88]/25 border border-[#00FF88]/30 text-[#00FF88] font-semibold text-xs flex items-center justify-center gap-1.5 active:scale-95 transition"
                        >
                          <RefreshCw className="w-3.5 h-3.5" /> +1 Mes
                        </button>

                        <button
                          onClick={() => openEditForm(acc)}
                          className="p-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 active:scale-95"
                          aria-label="Editar"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => handleDeleteAccount(acc.id)}
                          className="p-2.5 rounded-xl bg-zinc-800 hover:bg-red-500/20 text-zinc-400 hover:text-red-400 active:scale-95"
                          aria-label="Eliminar"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        ) : (
          /* Pestaña de Ajustes */
          <div className="max-w-xl mx-auto space-y-4">
            <h2 className="text-lg font-bold flex items-center gap-2">
              <Settings className="w-5 h-5 text-[#00FF88]" /> Configuración y Respaldo
            </h2>

            <div className="p-4 rounded-2xl bg-zinc-900 border border-white/10 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-400 mb-1.5">
                  Avisar vencimientos con anticipación (días)
                </label>
                <input
                  type="number"
                  min="1"
                  max="15"
                  value={settings.alertDays}
                  onChange={(e) =>
                    setSettings({ ...settings, alertDays: Math.max(1, Number(e.target.value)) })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black border border-white/10 text-base text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-400 mb-1.5">
                  Moneda principal
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {['COP', 'USD'].map((curr) => (
                    <button
                      key={curr}
                      type="button"
                      onClick={() => setSettings({ ...settings, currency: curr })}
                      className={`py-2.5 rounded-xl font-bold text-sm border ${
                        settings.currency === curr
                          ? 'bg-[#00FF88] text-black border-[#00FF88]'
                          : 'bg-black text-zinc-400 border-white/10'
                      }`}
                    >
                      {curr}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-400 mb-1.5">
                  Plantilla de mensaje WhatsApp
                </label>
                <textarea
                  rows={3}
                  value={settings.waTemplate}
                  onChange={(e) => setSettings({ ...settings, waTemplate: e.target.value })}
                  className="w-full p-3 rounded-xl bg-black border border-white/10 text-sm text-white"
                />
                <p className="text-[11px] text-zinc-500 mt-1">
                  Variables: {'{cliente}'}, {'{platform}'}, {'{perfil}'}, {'{fecha}'}, {'{estado}'}
                </p>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-zinc-900 border border-white/10 space-y-3">
              <h3 className="text-sm font-bold">Notificaciones y Datos</h3>

              <button
                onClick={requestNotifications}
                className="w-full py-3 px-4 rounded-xl bg-[#00FF88]/15 border border-[#00FF88]/30 text-[#00FF88] font-semibold text-sm flex items-center justify-center gap-2"
              >
                <Bell className="w-4 h-4" />
                {notifPermission === 'granted'
                  ? 'Notificaciones Activas (Probar alerta)'
                  : 'Activar Notificaciones en este Teléfono'}
              </button>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  onClick={exportBackup}
                  className="py-3 px-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white font-semibold text-xs flex items-center justify-center gap-1.5"
                >
                  <Download className="w-4 h-4 text-[#00FF88]" /> Exportar JSON
                </button>

                <label className="py-3 px-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer">
                  <Upload className="w-4 h-4 text-[#00FF88]" /> Importar JSON
                  <input type="file" accept=".json" onChange={importBackup} className="hidden" />
                </label>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Navegación Inferior Móvil */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-[#0A0A0A]/95 backdrop-blur-xl border-t border-white/10 px-4 py-2">
        <div className="flex items-center justify-around max-w-md mx-auto">
          <button
            onClick={() => setActiveTab('accounts')}
            className={`flex flex-col items-center gap-1 py-1 px-3 rounded-xl ${
              activeTab === 'accounts' ? 'text-[#00FF88]' : 'text-zinc-500'
            }`}
          >
            <Tv className="w-5 h-5" />
            <span className="text-[11px] font-semibold">Cuentas</span>
          </button>

          <button
            onClick={() => setActiveTab('expiring')}
            className={`relative flex flex-col items-center gap-1 py-1 px-3 rounded-xl ${
              activeTab === 'expiring' ? 'text-[#00FF88]' : 'text-zinc-500'
            }`}
          >
            <Clock className="w-5 h-5" />
            <span className="text-[11px] font-semibold">Por Vencer</span>
            {stats.urgent > 0 && (
              <span className="absolute top-0.5 right-2 w-4 h-4 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
                {stats.urgent}
              </span>
            )}
          </button>

          <button
            onClick={openNewForm}
            className="-mt-6 w-14 h-14 rounded-2xl bg-[#00FF88] text-black flex items-center justify-center shadow-[0_0_25px_rgba(0,255,136,0.45)] active:scale-95 transition"
            aria-label="Agregar cuenta"
          >
            <Plus className="w-7 h-7 stroke-[2.5]" />
          </button>

          <button
            onClick={() => setIsAlertsOpen(true)}
            className="flex flex-col items-center gap-1 py-1 px-3 rounded-xl text-zinc-500"
          >
            <Bell className="w-5 h-5" />
            <span className="text-[11px] font-semibold">Alertas</span>
          </button>

          <button
            onClick={() => setActiveTab('settings')}
            className={`flex flex-col items-center gap-1 py-1 px-3 rounded-xl ${
              activeTab === 'settings' ? 'text-[#00FF88]' : 'text-zinc-500'
            }`}
          >
            <Settings className="w-5 h-5" />
            <span className="text-[11px] font-semibold">Ajustes</span>
          </button>
        </div>
      </nav>

      {/* Bottom Sheet: Formulario Nueva / Editar Cuenta */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end md:items-center justify-center">
          <div className="w-full max-w-lg bg-zinc-950 border-t md:border border-white/15 rounded-t-3xl md:rounded-3xl p-5 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#00FF88]" />
                {editingAccount ? 'Editar Suscripción' : 'Nueva Venta de Streaming'}
              </h2>
              <button
                onClick={() => setIsFormOpen(false)}
                className="p-2 rounded-xl bg-zinc-900 text-zinc-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveAccount} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Nombre del Cliente *</label>
                  <div className="relative">
                    <User className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      required
                      type="text"
                      value={formData.clientName}
                      onChange={(e) => setFormData({ ...formData, clientName: e.target.value })}
                      placeholder="Ej. Juan Pérez"
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-zinc-900 border border-white/10 text-base md:text-sm text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-zinc-400 mb-1">WhatsApp (con código país)</label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="573001234567"
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-zinc-900 border border-white/10 text-base md:text-sm text-white"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Plataforma</label>
                  <select
                    value={formData.platform}
                    onChange={(e) => setFormData({ ...formData, platform: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl bg-zinc-900 border border-white/10 text-base md:text-sm text-white"
                  >
                    {PLATFORMS.map((p) => (
                      <option key={p.name} value={p.name}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Precio ({settings.currency})</label>
                  <input
                    type="number"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    placeholder="15000"
                    className="w-full px-3 py-2.5 rounded-xl bg-zinc-900 border border-white/10 text-base md:text-sm text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Correo de la Cuenta</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="cuenta@gmail.com"
                    className="w-full px-3 py-2.5 rounded-xl bg-zinc-900 border border-white/10 text-base md:text-sm text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Contraseña</label>
                  <input
                    type="text"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    placeholder="Clave123*"
                    className="w-full px-3 py-2.5 rounded-xl bg-zinc-900 border border-white/10 text-base md:text-sm text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-zinc-400 mb-1">Perfil y PIN asignado</label>
                <input
                  type="text"
                  value={formData.profile}
                  onChange={(e) => setFormData({ ...formData, profile: e.target.value })}
                  placeholder="Ej. Perfil 3 - PIN 2580"
                  className="w-full px-3 py-2.5 rounded-xl bg-zinc-900 border border-white/10 text-base md:text-sm text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Fecha Inicio</label>
                  <input
                    type="date"
                    value={formData.startDate}
                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl bg-zinc-900 border border-white/10 text-base md:text-sm text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Fecha Vencimiento *</label>
                  <input
                    required
                    type="date"
                    value={formData.endDate}
                    onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl bg-zinc-900 border border-[#00FF88]/40 text-base md:text-sm text-white"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 rounded-2xl bg-[#00FF88] text-black font-bold text-sm hover:brightness-110 transition shadow-[0_0_20px_rgba(0,255,136,0.3)] mt-2"
              >
                {editingAccount ? 'Guardar Cambios' : 'Guardar Cuenta'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Bottom Sheet: Centro de Alertas */}
      {isAlertsOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end md:items-center justify-center">
          <div className="w-full max-w-lg bg-zinc-950 border-t md:border border-white/15 rounded-t-3xl md:rounded-3xl p-5 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <Bell className="w-5 h-5 text-amber-400" />
                Centro de Vencimientos ({urgentAccounts.length})
              </h2>
              <button
                onClick={() => setIsAlertsOpen(false)}
                className="p-2 rounded-xl bg-zinc-900 text-zinc-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {urgentAccounts.length === 0 ? (
              <div className="text-center py-10">
                <CheckCircle2 className="w-10 h-10 text-[#00FF88] mx-auto mb-2" />
                <p className="font-semibold text-white">¡Todo al día!</p>
                <p className="text-xs text-zinc-400 mt-1">
                  Ninguna cuenta está vencida ni próxima a vencer.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {urgentAccounts.map((acc) => (
                  <div
                    key={acc.id}
                    className="p-3.5 rounded-2xl bg-zinc-900 border border-white/10 flex items-center justify-between gap-3"
                  >
                    <div>
                      <span
                        className={`inline-block px-2 py-0.5 rounded-md text-[11px] font-bold border ${acc.statusInfo.badgeBg}`}
                      >
                        {acc.statusInfo.label}
                      </span>
                      <p className="font-bold text-sm text-white mt-1">
                        {acc.clientName} · <span className="text-zinc-400">{acc.platform}</span>
                      </p>
                      <p className="text-xs text-zinc-500">Vence: {acc.endDate}</p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => sendWhatsAppReminder(acc)}
                        className="p-2.5 rounded-xl bg-[#25D366]/20 text-[#25D366] hover:bg-[#25D366]/30"
                        title="Cobrar por WhatsApp"
                      >
                        <MessageCircle className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleRenewMonth(acc.id)}
                        className="px-3 py-2 rounded-xl bg-[#00FF88] text-black font-bold text-xs"
                      >
                        +1 Mes
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
