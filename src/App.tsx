import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Tv,
  Plus,
  Search,
  Bell,
  BellRing,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  DollarSign,
  MessageCircle,
  RefreshCw,
  Copy,
  Check,
  Edit3,
  Trash2,
  Download,
  Upload,
  Calendar,
  User,
  Phone,
  Mail,
  KeyRound,
  Sparkles,
  X,
  Smartphone,
  Eye,
  EyeOff,
  Settings,
  SlidersHorizontal,
  Users,
  Clock,
  Layers,
  RotateCcw
} from 'lucide-react';

// ============================================================================
// CONFIGURACIÓN DE PLATAFORMAS Y CONSTANTES
// ============================================================================

const PLATFORMS = [
  {
    id: 'netflix',
    name: 'Netflix',
    color: '#E50914',
    bg: 'rgba(229, 9, 20, 0.16)',
    border: 'rgba(229, 9, 20, 0.38)',
    badgeText: 'N',
    defaultPrice: 16000
  },
  {
    id: 'disney',
    name: 'Disney+',
    color: '#3B82F6',
    bg: 'rgba(59, 130, 246, 0.18)',
    border: 'rgba(59, 130, 246, 0.4)',
    badgeText: 'D+',
    defaultPrice: 12000
  },
  {
    id: 'max',
    name: 'Max (HBO)',
    color: '#A855F7',
    bg: 'rgba(168, 85, 247, 0.18)',
    border: 'rgba(168, 85, 247, 0.4)',
    badgeText: 'MAX',
    defaultPrice: 13000
  },
  {
    id: 'prime',
    name: 'Prime Video',
    color: '#00A8E1',
    bg: 'rgba(0, 168, 225, 0.16)',
    border: 'rgba(0, 168, 225, 0.38)',
    badgeText: 'PV',
    defaultPrice: 11000
  },
  {
    id: 'spotify',
    name: 'Spotify',
    color: '#1DB954',
    bg: 'rgba(29, 185, 84, 0.16)',
    border: 'rgba(29, 185, 84, 0.38)',
    badgeText: 'SP',
    defaultPrice: 10000
  },
  {
    id: 'youtube',
    name: 'YouTube',
    color: '#FF3333',
    bg: 'rgba(255, 51, 51, 0.16)',
    border: 'rgba(255, 51, 51, 0.38)',
    badgeText: 'YT',
    defaultPrice: 12000
  },
  {
    id: 'crunchyroll',
    name: 'Crunchyroll',
    color: '#F47521',
    bg: 'rgba(244, 117, 33, 0.16)',
    border: 'rgba(244, 117, 33, 0.38)',
    badgeText: 'CR',
    defaultPrice: 10000
  },
  {
    id: 'paramount',
    name: 'Paramount+',
    color: '#38BDF8',
    bg: 'rgba(56, 189, 248, 0.16)',
    border: 'rgba(56, 189, 248, 0.38)',
    badgeText: 'P+',
    defaultPrice: 10000
  },
  {
    id: 'star',
    name: 'Star+',
    color: '#FB923C',
    bg: 'rgba(251, 146, 60, 0.16)',
    border: 'rgba(251, 146, 60, 0.38)',
    badgeText: 'S+',
    defaultPrice: 11000
  },
  {
    id: 'other',
    name: 'IPTV / Otra',
    color: '#00FF88',
    bg: 'rgba(0, 255, 136, 0.14)',
    border: 'rgba(0, 255, 136, 0.35)',
    badgeText: 'TV',
    defaultPrice: 15000
  }
];

const DURATIONS = [
  { label: '1 Mes', days: 30 },
  { label: '3 Meses', days: 90 },
  { label: '6 Meses', days: 180 },
  { label: '1 Año', days: 365 },
  { label: 'Manual', days: 0 }
];

const DEFAULT_WHATSAPP_TEMPLATE =
  '¡Hola *{cliente}*! 👋 Te saludamos de *StreamTrack*.\n\n' +
  'Te recordamos que tu suscripción de *{plataforma}* ({correo}) *{estado_fecha}* ({fecha}).\n\n' +
  '💰 *Valor de renovación:* {precio}\n\n' +
  '¿Deseas renovarla para seguir disfrutando del servicio sin interrupciones? 🙌';

const STORAGE_KEY = 'streamtrack_accounts_v2';
const SETTINGS_KEY = 'streamtrack_settings_v2';

// ============================================================================
// UTILIDADES DE FECHA Y FORMATO
// ============================================================================

const getLocalDateString = (offsetDays = 0) => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + offsetDays);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const addDaysToDateStr = (dateStr, daysToAdd) => {
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  date.setDate(date.getDate() + Number(daysToAdd));
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const getDaysRemaining = (endDateStr) => {
  if (!endDateStr) return 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const [y, m, d] = endDateStr.split('-').map(Number);
  const end = new Date(y, m - 1, d);
  end.setHours(0, 0, 0, 0);
  return Math.round((end.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
};

const getAccountStatus = (endDateStr, alertThreshold = 3) => {
  const days = getDaysRemaining(endDateStr);
  if (days < 0) return 'expired';
  if (days <= Number(alertThreshold)) return 'expiring';
  return 'active';
};

const formatCurrency = (amount, currency = 'COP') => {
  const num = Number(amount) || 0;
  if (currency === 'USD') {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2
    }).format(num);
  }
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0
  }).format(num);
};

const formatReadableDate = (dateStr) => {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('es-ES', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
};

const generateInitialDemoAccounts = () => [
  {
    id: 'demo-1',
    clientName: 'Carlos Mendoza',
    phone: '+573004512890',
    platformId: 'netflix',
    email: 'familia.vip04@streammail.com',
    passwordPin: 'Stream2026* | Perfil 2 (PIN: 4589)',
    startDate: getLocalDateString(-32),
    endDate: getLocalDateString(-2),
    price: 16000,
    isDemo: true
  },
  {
    id: 'demo-2',
    clientName: 'Valentina Ríos',
    phone: '+573118923410',
    platformId: 'disney',
    email: 'magia.plus12@streammail.com',
    passwordPin: 'DisneyVIP#99 | Perfil Valen (PIN: 1122)',
    startDate: getLocalDateString(-30),
    endDate: getLocalDateString(0),
    price: 12000,
    isDemo: true
  },
  {
    id: 'demo-3',
    clientName: 'Andrés Felipe Gómez',
    phone: '+573207654321',
    platformId: 'max',
    email: 'cine.max88@streammail.com',
    passwordPin: 'MaxUltra26! | Perfil Andrés',
    startDate: getLocalDateString(-28),
    endDate: getLocalDateString(2),
    price: 13000,
    isDemo: true
  },
  {
    id: 'demo-4',
    clientName: 'Laura Sofía Torres',
    phone: '+573159876543',
    platformId: 'spotify',
    email: 'laura.torres.music@gmail.com',
    passwordPin: 'Plan Familiar - Miembro Activo',
    startDate: getLocalDateString(-12),
    endDate: getLocalDateString(18),
    price: 10000,
    isDemo: true
  },
  {
    id: 'demo-5',
    clientName: 'Sebastián Castro',
    phone: '+573012345678',
    platformId: 'prime',
    email: 'prime.video09@streammail.com',
    passwordPin: 'PrimePass2026 | Perfil Sebas (PIN: 0000)',
    startDate: getLocalDateString(-5),
    endDate: getLocalDateString(25),
    price: 11000,
    isDemo: true
  }
];

// ============================================================================
// COMPONENTE PRINCIPAL
// ============================================================================

// Notificaciones compatibles con móvil: Chrome Android y iOS exigen usar el
// Service Worker; `new Notification()` directo falla ahí ("Illegal constructor").
const showSystemNotification = async (title, options = {}) => {
  if (typeof window === 'undefined' || !('Notification' in window)) return false;
  if (Notification.permission !== 'granted') return false;
  try {
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg) {
        await reg.showNotification(title, { icon: '/icon-192.png', badge: '/icon-192.png', ...options });
        return true;
      }
    }
  } catch (e) {
    console.warn('Service Worker no pudo mostrar la notificación:', e);
  }
  try {
    new Notification(title, options);
    return true;
  } catch (e) {
    console.warn('Notification no disponible en este navegador:', e);
    return false;
  }
};

export default function App() {
  // Persistencia de cuentas
  const [accounts, setAccounts] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {
      console.error('Error cargando cuentas:', e);
    }
    return generateInitialDemoAccounts();
  });

  // Persistencia de ajustes (moneda, días de alerta, plantilla WhatsApp)
  const [settings, setSettings] = useState(() => {
    try {
      const saved = localStorage.getItem(SETTINGS_KEY);
      if (saved) {
        return {
          currency: 'COP',
          alertDays: 3,
          whatsappTemplate: DEFAULT_WHATSAPP_TEMPLATE,
          ...JSON.parse(saved)
        };
      }
    } catch (e) {
      console.error('Error cargando ajustes:', e);
    }
    return {
      currency: 'COP',
      alertDays: 3,
      whatsappTemplate: DEFAULT_WHATSAPP_TEMPLATE
    };
  });

  // Navegación principal móvil/escritorio: 'accounts' | 'urgent' | 'settings'
  const [activeTab, setActiveTab] = useState('accounts');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'active' | 'expiring' | 'expired'
  const [platformFilter, setPlatformFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Modales / Bottom Sheets
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState(null);
  const [isNotifOpen, setIsNotifOpen] = useState(false);

  // Estados de interacción rápida
  const [copiedField, setCopiedField] = useState(null); // ej: 'demo-1-email' | 'demo-1-pass' | 'demo-1-all'
  const [revealedPasswords, setRevealedPasswords] = useState({});
  const [toast, setToast] = useState(null);
  const [installEvent, setInstallEvent] = useState(null);
  const [isInstalled, setIsInstalled] = useState(
    () =>
      typeof window !== 'undefined' &&
      (window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true)
  );
  const [confirmDialog, setConfirmDialog] = useState(null);
  const [notifPermission, setNotifPermission] = useState(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      return Notification.permission;
    }
    return 'unsupported';
  });

  const fileInputRef = useRef(null);
  const autoNotifiedRef = useRef(false);

  // Guardar cuentas en localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(accounts));
    } catch (e) {
      console.error('Error guardando cuentas:', e);
    }
  }, [accounts]);

  // Guardar ajustes en localStorage
  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch (e) {
      console.error('Error guardando ajustes:', e);
    }
  }, [settings]);

  // Toast no intrusivo
  const showToast = (message, type = 'success') => {
    setToast({ message, type, id: Date.now() });
  };

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  // Cuentas enriquecidas y ordenadas por urgencia
  const enrichedAccounts = useMemo(() => {
    return accounts
      .map((acc) => {
        const daysRemaining = getDaysRemaining(acc.endDate);
        const status = getAccountStatus(acc.endDate, settings.alertDays);
        const platform =
          PLATFORMS.find((p) => p.id === acc.platformId) || PLATFORMS[PLATFORMS.length - 1];
        return {
          ...acc,
          daysRemaining,
          status,
          platform
        };
      })
      .sort((a, b) => a.daysRemaining - b.daysRemaining);
  }, [accounts, settings.alertDays]);

  // Métricas KPI
  const metrics = useMemo(() => {
    const activeCount = enrichedAccounts.filter((a) => a.status === 'active').length;
    const expiringCount = enrichedAccounts.filter((a) => a.status === 'expiring').length;
    const expiredCount = enrichedAccounts.filter((a) => a.status === 'expired').length;

    const totalRevenue = enrichedAccounts.reduce(
      (sum, a) => sum + (Number(a.price) || 0),
      0
    );

    const urgentAccounts = enrichedAccounts.filter(
      (a) => a.status === 'expired' || a.status === 'expiring'
    );

    return {
      activeCount,
      expiringCount,
      expiredCount,
      totalRevenue,
      urgentAccounts,
      hasDemoData: enrichedAccounts.some((a) => a.isDemo)
    };
  }, [enrichedAccounts]);

  // Filtrado combinado
  const filteredAccounts = useMemo(() => {
    return enrichedAccounts.filter((acc) => {
      // Si estamos en la pestaña móvil "Por Vencer", mostramos solo urgentes (expiring + expired)
      if (activeTab === 'urgent') {
        if (acc.status !== 'expiring' && acc.status !== 'expired') return false;
      } else if (statusFilter !== 'all' && acc.status !== statusFilter) {
        return false;
      }

      if (platformFilter !== 'all' && acc.platformId !== platformFilter) {
        return false;
      }

      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase().trim();
      return (
        acc.clientName.toLowerCase().includes(q) ||
        acc.phone.toLowerCase().includes(q) ||
        acc.platform.name.toLowerCase().includes(q) ||
        acc.email.toLowerCase().includes(q) ||
        acc.passwordPin.toLowerCase().includes(q)
      );
    });
  }, [enrichedAccounts, activeTab, statusFilter, platformFilter, searchQuery]);

  // Notificación push automática al abrir si hay vencimientos urgentes
  useEffect(() => {
    if (
      autoNotifiedRef.current ||
      notifPermission !== 'granted' ||
      metrics.urgentAccounts.length === 0
    ) {
      return;
    }
    autoNotifiedRef.current = true;
    try {
      const expiringToday = metrics.urgentAccounts.filter((a) => a.daysRemaining === 0).length;
      const parts = [];
      if (metrics.expiredCount > 0) parts.push(`${metrics.expiredCount} vencida(s)`);
      if (expiringToday > 0) parts.push(`${expiringToday} vence(n) hoy`);
      if (parts.length === 0) {
        parts.push(`${metrics.expiringCount} por vencer en ≤ ${settings.alertDays} días`);
      }
      showSystemNotification('StreamTrack • Alertas Activas', {
        body: `Tienes ${metrics.urgentAccounts.length} cuenta(s) que requieren atención: ${parts.join(', ')}.`,
        tag: 'streamtrack-auto-alert'
      });
    } catch (e) {
      console.warn('No se pudo mostrar notificación automática:', e);
    }
  }, [notifPermission, metrics, settings.alertDays]);

  // ============================================================================
  // ACCIONES PRINCIPALES
  // ============================================================================

  useEffect(() => {
    const onBeforeInstall = (e) => {
      e.preventDefault();
      setInstallEvent(e);
    };
    const onInstalled = () => {
      setIsInstalled(true);
      setInstallEvent(null);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const handleInstallApp = async () => {
    if (installEvent) {
      installEvent.prompt();
      const choice = await installEvent.userChoice;
      if (choice.outcome === 'accepted') setIsInstalled(true);
      setInstallEvent(null);
      return;
    }
    showToast('Android: menú ⋮ → "Instalar app". iPhone: Compartir → "Agregar a pantalla de inicio".', 'info');
  };

  const handleRequestNotifications = async () => {
    if (!('Notification' in window)) {
      showToast('Este navegador no soporta notificaciones push.', 'error');
      return;
    }
    try {
      const perm = await Notification.requestPermission();
      setNotifPermission(perm);
      if (perm === 'granted') {
        showToast('¡Notificaciones activadas en tu dispositivo!', 'success');
        showSystemNotification('StreamTrack Conectado', {
          body: 'Recibirás avisos cuando una cuenta esté por vencer o venza.'
        });
      } else {
        showToast('Permiso de notificaciones bloqueado en el navegador.', 'warning');
      }
    } catch {
      showToast('No se pudo solicitar permiso de notificaciones.', 'error');
    }
  };

  const handleTestNotification = () => {
    if (!('Notification' in window)) {
      showToast('Navegador sin soporte de Web Notifications.', 'error');
      return;
    }
    if (Notification.permission !== 'granted') {
      handleRequestNotifications();
      return;
    }
    const sample = metrics.urgentAccounts[0];
    const bodyText = sample
      ? `Alerta: La cuenta ${sample.platform.name} de ${sample.clientName} ${
          sample.daysRemaining < 0
            ? `venció hace ${Math.abs(sample.daysRemaining)} día(s)`
            : sample.daysRemaining === 0
            ? 'vence HOY'
            : `vence en ${sample.daysRemaining} día(s)`
        }.`
      : 'Prueba exitosa: Tus alertas móviles de StreamTrack funcionan correctamente.';

    showSystemNotification('🔔 StreamTrack • Prueba de Alerta', { body: bodyText }).then((ok) => {
      if (ok) {
        showToast('Notificación de prueba enviada.', 'success');
      } else {
        showToast('No se pudo mostrar. Instala la app desde Ajustes y activa las alertas.', 'error');
      }
    });
  };

  const buildWhatsAppMessage = (acc) => {
    const formattedPrice = formatCurrency(acc.price, settings.currency);
    const formattedEnd = formatReadableDate(acc.endDate);

    let timeStatusMsg = '';
    if (acc.daysRemaining < 0) {
      const absDays = Math.abs(acc.daysRemaining);
      timeStatusMsg = `venció hace ${absDays} ${absDays === 1 ? 'día' : 'días'}`;
    } else if (acc.daysRemaining === 0) {
      timeStatusMsg = 'vence HOY';
    } else if (acc.daysRemaining === 1) {
      timeStatusMsg = 'vence MAÑANA';
    } else {
      timeStatusMsg = `vence en ${acc.daysRemaining} días`;
    }

    const template = settings.whatsappTemplate || DEFAULT_WHATSAPP_TEMPLATE;
    return template
      .replace(/\{cliente\}/gi, acc.clientName)
      .replace(/\{plataforma\}/gi, acc.platform.name)
      .replace(/\{correo\}/gi, acc.email)
      .replace(/\{estado_fecha\}/gi, timeStatusMsg)
      .replace(/\{fecha\}/gi, formattedEnd)
      .replace(/\{precio\}/gi, formattedPrice);
  };

  const handleOpenWhatsApp = (acc) => {
    const cleanPhone = acc.phone.replace(/\D/g, '');
    const message = buildWhatsAppMessage(acc);
    const url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleRenewOneMonth = (acc) => {
    const baseDate = acc.daysRemaining < 0 ? getLocalDateString(0) : acc.endDate;
    const newEndDate = addDaysToDateStr(baseDate, 30);
    const newStartDate = getLocalDateString(0);

    setAccounts((prev) =>
      prev.map((item) =>
        item.id === acc.id
          ? { ...item, startDate: newStartDate, endDate: newEndDate }
          : item
      )
    );
    showToast(
      `Renovado +1 mes hasta ${formatReadableDate(newEndDate)}`,
      'success'
    );
  };

  const copyTextToClipboard = async (text, key, label) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopiedField(key);
    showToast(`¡${label} copiado!`, 'success');
    setTimeout(() => setCopiedField(null), 1800);
  };

  const handleSaveAccount = (formData) => {
    if (editingAccount) {
      setAccounts((prev) =>
        prev.map((item) =>
          item.id === editingAccount.id
            ? { ...item, ...formData, isDemo: false }
            : item
        )
      );
      showToast('Cuenta actualizada correctamente.', 'success');
    } else {
      const newAccount = {
        ...formData,
        id: `acc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        isDemo: false
      };
      setAccounts((prev) => [newAccount, ...prev]);
      showToast('Nueva venta registrada con éxito.', 'success');
    }
    setIsFormOpen(false);
    setEditingAccount(null);
  };

  const requestDeleteAccount = (acc) => {
    setConfirmDialog({
      title: 'Eliminar cuenta',
      message: `¿Deseas eliminar la suscripción ${acc.platform.name} de ${acc.clientName}?`,
      confirmLabel: 'Eliminar',
      danger: true,
      onConfirm: () => {
        setAccounts((prev) => prev.filter((item) => item.id !== acc.id));
        showToast('Registro eliminado.', 'info');
        setConfirmDialog(null);
      }
    });
  };

  const requestClearDemoData = () => {
    setConfirmDialog({
      title: 'Limpiar datos de ejemplo',
      message:
        'Se eliminarán las cuentas de demostración iniciales y se conservarán tus clientes reales.',
      confirmLabel: 'Borrar ejemplos',
      danger: false,
      onConfirm: () => {
        setAccounts((prev) => prev.filter((item) => !item.isDemo));
        showToast('Datos de ejemplo eliminados.', 'success');
        setConfirmDialog(null);
      }
    });
  };

  const handleExportJSON = () => {
    const payload = {
      app: 'StreamTrack',
      version: '2.0',
      exportedAt: new Date().toISOString(),
      settings,
      accounts
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json'
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `streamtrack-respaldo-${getLocalDateString(0)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Respaldo JSON descargado.', 'success');
  };

  const handleImportJSON = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target.result);
        const importedAccounts = Array.isArray(parsed) ? parsed : parsed.accounts;
        if (!Array.isArray(importedAccounts)) throw new Error('Inválido');
        const valid = importedAccounts.filter((item) => item && item.clientName && item.endDate);
        setAccounts(valid);
        if (parsed.settings) {
          setSettings((prev) => ({ ...prev, ...parsed.settings }));
        }
        showToast(`${valid.length} cuentas importadas con éxito.`, 'success');
      } catch {
        showToast('Archivo de respaldo no válido.', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const togglePasswordVisibility = (id) => {
    setRevealedPasswords((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // ============================================================================
  // RENDERIZADO PRINCIPAL (MOBILE-FIRST + DESKTOP RESPONSIVE)
  // ============================================================================

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#050505] text-zinc-100 font-sans selection:bg-[#00FF88] selection:text-black pb-28 md:pb-12">
      {/* Estilos auxiliares para ocultar scrollbar en chips horizontales y safe-area */}
      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        .pb-safe { padding-bottom: max(0.65rem, env(safe-area-inset-bottom)); }
      `}</style>

      {/* Reflejos ambientales sutiles */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-32 -left-32 w-80 h-80 bg-[#00FF88]/[0.06] rounded-full blur-[110px]" />
        <div className="absolute top-1/2 -right-32 w-72 h-72 bg-emerald-500/[0.04] rounded-full blur-[100px]" />
      </div>

      {/* ======================================================================
          BANNER SUPERIOR DE ALERTA AUTOMÁTICA
      ====================================================================== */}
      {metrics.urgentAccounts.length > 0 && (
        <div className="relative z-20 bg-gradient-to-r from-[#16110A] via-[#1C120B] to-[#1A0B0D] border-b border-amber-500/25">
          <div className="max-w-7xl mx-auto px-3.5 sm:px-6 py-2 flex items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 min-w-0">
              <span className="flex h-2 w-2 relative shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500" />
              </span>
              <p className="text-zinc-200 truncate">
                <strong className="text-amber-400">Alerta:</strong>{' '}
                {metrics.expiredCount > 0 && (
                  <span className="text-rose-400 font-semibold">
                    {metrics.expiredCount} vencida{metrics.expiredCount > 1 ? 's' : ''}
                  </span>
                )}
                {metrics.expiredCount > 0 && metrics.expiringCount > 0 && ' • '}
                {metrics.expiringCount > 0 && (
                  <span className="text-amber-300 font-semibold">
                    {metrics.expiringCount} por vencer
                  </span>
                )}
              </p>
            </div>
            <button
              onClick={() => setIsNotifOpen(true)}
              className="shrink-0 px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-300 font-bold text-[11px] hover:bg-amber-500/25 transition cursor-pointer"
            >
              Revisar
            </button>
          </div>
        </div>
      )}

      {/* ======================================================================
          HEADER COMPACTO MOBILE-FIRST
      ====================================================================== */}
      <header className="sticky top-0 z-30 bg-[#050505]/90 backdrop-blur-xl border-b border-white/[0.08]">
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 h-15 sm:h-18 py-2.5 flex items-center justify-between gap-2">
          {/* Logo */}
          <button
            onClick={() => {
              setActiveTab('accounts');
              setStatusFilter('all');
            }}
            className="flex items-center gap-2.5 text-left cursor-pointer min-w-0"
          >
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-[#00FF88] to-emerald-600 p-[1px] shadow-[0_0_18px_rgba(0,255,136,0.25)] shrink-0">
              <div className="w-full h-full bg-[#0A0A0A] rounded-[11px] flex items-center justify-center">
                <Tv className="w-4 h-4 sm:w-5 sm:h-5 text-[#00FF88]" />
              </div>
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h1 className="text-base sm:text-xl font-extrabold tracking-tight text-white truncate">
                  Stream<span className="text-[#00FF88]">Track</span>
                </h1>
                <span className="text-[9px] uppercase tracking-wider font-extrabold px-1.5 py-0.5 rounded bg-[#00FF88]/10 text-[#00FF88] border border-[#00FF88]/25">
                  APP
                </span>
              </div>
              <p className="text-[11px] text-zinc-400 hidden sm:block">
                Seguimiento inteligente de cuentas streaming
              </p>
            </div>
          </button>

          {/* Navegación Desktop (oculta en móvil porque usamos barra inferior) */}
          <nav className="hidden md:flex items-center gap-1.5 bg-[#0D0F12] p-1 rounded-xl border border-white/[0.07]">
            <button
              onClick={() => setActiveTab('accounts')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                activeTab === 'accounts'
                  ? 'bg-[#00FF88] text-black'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              Cuentas ({accounts.length})
            </button>
            <button
              onClick={() => setActiveTab('urgent')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'urgent'
                  ? 'bg-amber-400 text-black'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <span>Por Vencer</span>
              {metrics.urgentAccounts.length > 0 && (
                <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-black/20 font-bold">
                  {metrics.urgentAccounts.length}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab('settings')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                activeTab === 'settings'
                  ? 'bg-[#00FF88] text-black'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              Ajustes y Respaldo
            </button>
          </nav>

          {/* Acciones rápidas derecha */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Switch rápido COP / USD */}
            <button
              onClick={() =>
                setSettings((s) => ({
                  ...s,
                  currency: s.currency === 'COP' ? 'USD' : 'COP'
                }))
              }
              className="h-10 px-2.5 rounded-xl bg-white/[0.05] active:bg-white/[0.1] border border-white/[0.09] text-xs font-bold text-zinc-200 flex items-center gap-1 cursor-pointer"
              title="Cambiar moneda"
            >
              <DollarSign className="w-3.5 h-3.5 text-[#00FF88]" />
              <span>{settings.currency}</span>
            </button>

            {/* Campana de Alertas */}
            <button
              onClick={() => setIsNotifOpen(true)}
              className="relative w-10 h-10 rounded-xl bg-white/[0.05] active:bg-white/[0.1] border border-white/[0.09] flex items-center justify-center text-zinc-200 cursor-pointer"
              aria-label="Alertas y notificaciones"
            >
              {metrics.urgentAccounts.length > 0 ? (
                <BellRing className="w-5 h-5 text-[#00FF88]" />
              ) : (
                <Bell className="w-5 h-5 text-zinc-300" />
              )}
              {metrics.urgentAccounts.length > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[19px] h-[19px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-extrabold flex items-center justify-center shadow-lg">
                  {metrics.urgentAccounts.length}
                </span>
              )}
            </button>

            {/* Botón + Nueva Venta en Desktop */}
            <button
              onClick={() => {
                setEditingAccount(null);
                setIsFormOpen(true);
              }}
              className="hidden md:flex h-10 px-4 rounded-xl bg-[#00FF88] hover:bg-[#00e67a] text-black font-bold text-xs items-center gap-1.5 shadow-[0_0_20px_rgba(0,255,136,0.28)] transition cursor-pointer"
            >
              <Plus className="w-4 h-4 stroke-[2.75]" />
              <span>Nueva Venta</span>
            </button>
          </div>
        </div>
      </header>

      {/* ======================================================================
          CONTENIDO PRINCIPAL
      ====================================================================== */}
      <main className="relative z-10 max-w-7xl mx-auto px-3.5 sm:px-6 pt-4 sm:pt-7 space-y-5">
        {activeTab === 'settings' ? (
          /* ==================================================================
             VISTA DE AJUSTES, RESPALDO Y PLANTILLA WHATSAPP
          ================================================================== */
          <section className="max-w-2xl mx-auto space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-extrabold text-white">
                  Ajustes y Respaldo
                </h2>
                <p className="text-xs text-zinc-400">
                  Personaliza alertas, moneda, plantilla de cobro y copias de seguridad
                </p>
              </div>
              <button
                onClick={() => setActiveTab('accounts')}
                className="px-3 py-2 rounded-xl bg-white/[0.06] text-xs font-semibold text-zinc-200 cursor-pointer"
              >
                ← Volver
              </button>
            </div>

            {/* Notificaciones Push */}
            <div className="rounded-2xl p-4 sm:p-5 bg-[#0C0E12] border border-white/[0.09] space-y-3">
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-[#00FF88]/10 text-[#00FF88] shrink-0">
                  <Smartphone className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-white">
                    Notificaciones en este Teléfono / Navegador
                  </h3>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    Activa las alertas del sistema para recibir avisos automáticos cuando una cuenta entre en período de vencimiento.
                  </p>
                </div>
              </div>
              <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                <button
                  onClick={handleRequestNotifications}
                  className="min-h-[46px] flex-1 px-4 rounded-xl bg-[#00FF88] text-black font-bold text-xs flex items-center justify-center gap-2 cursor-pointer"
                >
                  <BellRing className="w-4 h-4" />
                  <span>
                    {notifPermission === 'granted'
                      ? 'Alertas Activadas ✓'
                      : 'Activar Notificaciones Push'}
                  </span>
                </button>
                <button
                  onClick={handleTestNotification}
                  className="min-h-[46px] px-4 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] border border-white/[0.1] text-xs font-semibold text-white cursor-pointer"
                >
                  Enviar Prueba
                </button>
              </div>
            </div>

            {/* Instalar como app */}
            {!isInstalled && (
              <div className="rounded-2xl p-4 sm:p-5 bg-[#0C0E12] border border-[#00FF88]/25 space-y-3">
                <h3 className="text-sm font-bold text-white">Instalar StreamTrack como app</h3>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Ábrela desde tu pantalla de inicio, a pantalla completa y recibe alertas. Android: menú ⋮ → "Instalar app". iPhone: Compartir → "Agregar a pantalla de inicio".
                </p>
                <button
                  onClick={handleInstallApp}
                  className="min-h-[46px] w-full px-4 rounded-xl bg-[#00FF88] text-black font-bold text-xs flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Instalar app</span>
                </button>
              </div>
            )}

            {/* Configuración de Días de Alerta y Moneda */}
            <div className="rounded-2xl p-4 sm:p-5 bg-[#0C0E12] border border-white/[0.09] space-y-4">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-[#00FF88]" />
                Preferencias de Seguimiento
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-zinc-300">
                    Avisar "Por Vencer" con anticipación de:
                  </label>
                  <select
                    value={settings.alertDays}
                    onChange={(e) =>
                      setSettings((s) => ({
                        ...s,
                        alertDays: Number(e.target.value)
                      }))
                    }
                    className="w-full h-11 px-3.5 rounded-xl bg-[#050505] border border-white/[0.12] text-base sm:text-sm text-white focus:border-[#00FF88] focus:outline-none"
                  >
                    <option value={1}>1 día antes</option>
                    <option value={2}>2 días antes</option>
                    <option value={3}>3 días antes (Recomendado)</option>
                    <option value={5}>5 días antes</option>
                    <option value={7}>7 días antes</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-zinc-300">
                    Moneda Principal
                  </label>
                  <select
                    value={settings.currency}
                    onChange={(e) =>
                      setSettings((s) => ({ ...s, currency: e.target.value }))
                    }
                    className="w-full h-11 px-3.5 rounded-xl bg-[#050505] border border-white/[0.12] text-base sm:text-sm text-white focus:border-[#00FF88] focus:outline-none"
                  >
                    <option value="COP">Pesos Colombianos (COP $)</option>
                    <option value="USD">Dólares (USD $)</option>
                  </select>
                </div>
              </div>

              {/* Plantilla de mensaje WhatsApp */}
              <div className="space-y-1.5 pt-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-zinc-300">
                    Plantilla de Recordatorio WhatsApp
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setSettings((s) => ({
                        ...s,
                        whatsappTemplate: DEFAULT_WHATSAPP_TEMPLATE
                      }));
                      showToast('Plantilla restablecida por defecto.', 'info');
                    }}
                    className="text-[11px] text-[#00FF88] hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" /> Restaurar
                  </button>
                </div>
                <textarea
                  rows={5}
                  value={settings.whatsappTemplate}
                  onChange={(e) =>
                    setSettings((s) => ({
                      ...s,
                      whatsappTemplate: e.target.value
                    }))
                  }
                  className="w-full p-3 rounded-xl bg-[#050505] border border-white/[0.12] text-base sm:text-xs text-zinc-200 focus:border-[#00FF88] focus:outline-none leading-relaxed"
                />
                <p className="text-[11px] text-zinc-500">
                  Variables disponibles:{' '}
                  <code className="text-zinc-300">{'{cliente}'}</code>,{' '}
                  <code className="text-zinc-300">{'{plataforma}'}</code>,{' '}
                  <code className="text-zinc-300">{'{correo}'}</code>,{' '}
                  <code className="text-zinc-300">{'{estado_fecha}'}</code>,{' '}
                  <code className="text-zinc-300">{'{fecha}'}</code>,{' '}
                  <code className="text-zinc-300">{'{precio}'}</code>
                </p>
              </div>
            </div>

            {/* Respaldo JSON y Limpieza */}
            <div className="rounded-2xl p-4 sm:p-5 bg-[#0C0E12] border border-white/[0.09] space-y-3">
              <h3 className="text-sm font-bold text-white">
                Copia de Seguridad de Datos (JSON)
              </h3>
              <p className="text-xs text-zinc-400">
                Exporta tus clientes para guardarlos en Google Drive o WhatsApp, o restaura un archivo previo.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                <button
                  onClick={handleExportJSON}
                  className="min-h-[46px] px-4 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] border border-white/[0.1] text-xs font-bold text-white flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Download className="w-4 h-4 text-[#00FF88]" />
                  <span>Exportar Respaldo (.json)</span>
                </button>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="min-h-[46px] px-4 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] border border-white/[0.1] text-xs font-bold text-white flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Upload className="w-4 h-4 text-[#00FF88]" />
                  <span>Importar Respaldo (.json)</span>
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json,application/json"
                  onChange={handleImportJSON}
                  className="hidden"
                />
              </div>

              {metrics.hasDemoData && (
                <div className="pt-3 border-t border-white/[0.07]">
                  <button
                    onClick={requestClearDemoData}
                    className="w-full min-h-[44px] rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-bold cursor-pointer"
                  >
                    Eliminar cuentas de demostración
                  </button>
                </div>
              )}
            </div>
          </section>
        ) : (
          /* ==================================================================
             VISTA PRINCIPAL: KPIs + BUSCADOR + CHIPS + TARJETAS TÁCTILES
          ================================================================== */
          <>
            {/* 1. GRID KPIs 2x2 EN MÓVIL / 4 COLUMNAS EN ESCRITORIO */}
            <section className="grid grid-cols-2 md:grid-cols-4 gap-2.5 sm:gap-4">
              {/* Activas */}
              <button
                onClick={() => {
                  setActiveTab('accounts');
                  setStatusFilter(statusFilter === 'active' ? 'all' : 'active');
                }}
                className={`text-left rounded-2xl p-3.5 sm:p-5 bg-gradient-to-b from-[#11141A] to-[#0A0C10] border transition active:scale-[0.98] cursor-pointer ${
                  statusFilter === 'active' && activeTab === 'accounts'
                    ? 'border-[#00FF88] shadow-[0_0_20px_rgba(0,255,136,0.14)]'
                    : 'border-white/[0.08]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                    Activas
                  </span>
                  <CheckCircle2 className="w-4 h-4 text-[#00FF88]" />
                </div>
                <p className="text-2xl sm:text-3xl font-extrabold text-white mt-1.5">
                  {metrics.activeCount}
                </p>
                <p className="text-[11px] text-zinc-500 mt-1 truncate">
                  Vigentes (+{settings.alertDays}d)
                </p>
              </button>

              {/* Por Vencer */}
              <button
                onClick={() => {
                  setActiveTab('accounts');
                  setStatusFilter(
                    statusFilter === 'expiring' ? 'all' : 'expiring'
                  );
                }}
                className={`text-left rounded-2xl p-3.5 sm:p-5 bg-gradient-to-b from-[#11141A] to-[#0A0C10] border transition active:scale-[0.98] cursor-pointer ${
                  statusFilter === 'expiring' && activeTab === 'accounts'
                    ? 'border-amber-400 shadow-[0_0_20px_rgba(251,191,36,0.14)]'
                    : 'border-white/[0.08]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                    Por Vencer
                  </span>
                  <AlertTriangle className="w-4 h-4 text-amber-400" />
                </div>
                <p className="text-2xl sm:text-3xl font-extrabold text-amber-400 mt-1.5">
                  {metrics.expiringCount}
                </p>
                <p className="text-[11px] text-zinc-500 mt-1 truncate">
                  En ≤ {settings.alertDays} días
                </p>
              </button>

              {/* Vencidas */}
              <button
                onClick={() => {
                  setActiveTab('accounts');
                  setStatusFilter(statusFilter === 'expired' ? 'all' : 'expired');
                }}
                className={`text-left rounded-2xl p-3.5 sm:p-5 bg-gradient-to-b from-[#11141A] to-[#0A0C10] border transition active:scale-[0.98] cursor-pointer ${
                  statusFilter === 'expired' && activeTab === 'accounts'
                    ? 'border-rose-500 shadow-[0_0_20px_rgba(244,63,94,0.16)]'
                    : 'border-white/[0.08]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                    Vencidas
                  </span>
                  <XCircle className="w-4 h-4 text-rose-500" />
                </div>
                <p className="text-2xl sm:text-3xl font-extrabold text-rose-500 mt-1.5">
                  {metrics.expiredCount}
                </p>
                <p className="text-[11px] text-zinc-500 mt-1 truncate">
                  Cobrar o cortar
                </p>
              </button>

              {/* Ingresos */}
              <div className="rounded-2xl p-3.5 sm:p-5 bg-gradient-to-br from-[#101815] to-[#0A0C10] border border-[#00FF88]/25">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                    Cartera
                  </span>
                  <DollarSign className="w-4 h-4 text-[#00FF88]" />
                </div>
                <p className="text-xl sm:text-3xl font-extrabold text-[#00FF88] mt-1.5 truncate">
                  {formatCurrency(metrics.totalRevenue, settings.currency)}
                </p>
                <p className="text-[11px] text-zinc-400 mt-1 truncate">
                  {accounts.length} {accounts.length === 1 ? 'cuenta' : 'cuentas'}
                </p>
              </div>
            </section>

            {/* 2. BUSCADOR Y CHIPS DESLIZABLES HORIZONTALES */}
            <section className="space-y-3">
              {/* Buscador ancho completo (text-base evita auto-zoom en iOS/Android) */}
              <div className="relative">
                <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar cliente, teléfono, correo o plataforma..."
                  className="w-full h-11 pl-10 pr-10 rounded-xl bg-[#0C0E12] border border-white/[0.1] focus:border-[#00FF88] focus:outline-none text-base sm:text-sm text-white placeholder:text-zinc-500 transition"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-lg bg-white/[0.06] flex items-center justify-center text-zinc-400 hover:text-white cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Chips de Estado con Scroll Horizontal Suave */}
              {activeTab !== 'urgent' && (
                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
                  {[
                    { id: 'all', label: 'Todas', count: accounts.length },
                    { id: 'active', label: 'Activas', count: metrics.activeCount },
                    { id: 'expiring', label: 'Por Vencer', count: metrics.expiringCount },
                    { id: 'expired', label: 'Vencidas', count: metrics.expiredCount }
                  ].map((chip) => {
                    const active = statusFilter === chip.id;
                    return (
                      <button
                        key={chip.id}
                        onClick={() => setStatusFilter(chip.id)}
                        className={`shrink-0 h-9 px-3.5 rounded-full text-xs font-bold flex items-center gap-1.5 border transition cursor-pointer ${
                          active
                            ? 'bg-[#00FF88] text-black border-[#00FF88] shadow-[0_0_14px_rgba(0,255,136,0.25)]'
                            : 'bg-[#0C0E12] text-zinc-300 border-white/[0.08] active:bg-white/[0.08]'
                        }`}
                      >
                        <span>{chip.label}</span>
                        <span
                          className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                            active
                              ? 'bg-black/20 text-black'
                              : 'bg-white/[0.07] text-zinc-400'
                          }`}
                        >
                          {chip.count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Chips de Plataforma con Scroll Horizontal */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                <button
                  onClick={() => setPlatformFilter('all')}
                  className={`shrink-0 h-8 px-3 rounded-lg text-[11px] font-semibold border transition cursor-pointer ${
                    platformFilter === 'all'
                      ? 'bg-white/[0.12] text-white border-white/[0.25]'
                      : 'bg-[#0A0C10] text-zinc-400 border-white/[0.06]'
                  }`}
                >
                  Todas las plataformas
                </button>
                {PLATFORMS.map((plat) => {
                  const isSelected = platformFilter === plat.id;
                  return (
                    <button
                      key={plat.id}
                      onClick={() =>
                        setPlatformFilter(isSelected ? 'all' : plat.id)
                      }
                      className={`shrink-0 h-8 px-2.5 rounded-lg text-[11px] font-semibold border flex items-center gap-1.5 transition cursor-pointer ${
                        isSelected
                          ? 'bg-white/[0.12] text-white border-[#00FF88]'
                          : 'bg-[#0A0C10] text-zinc-400 border-white/[0.06]'
                      }`}
                    >
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: plat.color }}
                      />
                      <span>{plat.name.split(' ')[0]}</span>
                    </button>
                  );
                })}
              </div>

              {/* Aviso rápido de datos demo */}
              {metrics.hasDemoData && (
                <div className="rounded-xl px-3.5 py-2.5 bg-[#0D1115] border border-white/[0.07] flex items-center justify-between gap-2 text-xs">
                  <span className="text-zinc-400 flex items-center gap-1.5 truncate">
                    <Sparkles className="w-3.5 h-3.5 text-[#00FF88] shrink-0" />
                    <span className="truncate">Incluye registros de ejemplo</span>
                  </span>
                  <button
                    onClick={requestClearDemoData}
                    className="shrink-0 text-rose-400 font-bold hover:underline cursor-pointer"
                  >
                    Limpiar demo
                  </button>
                </div>
              )}
            </section>

            {/* 3. LISTADO DE TARJETAS TÁCTILES (1 COL EN MÓVIL, 2 EN TABLET, 3 EN DESKTOP) */}
            {filteredAccounts.length === 0 ? (
              <div className="rounded-2xl p-8 sm:p-12 bg-[#0C0E12] border border-white/[0.08] text-center space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-center mx-auto text-zinc-500">
                  <Tv className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-white">
                  {activeTab === 'urgent'
                    ? '¡Sin vencimientos urgentes!'
                    : 'No hay cuentas para mostrar'}
                </h3>
                <p className="text-xs text-zinc-400 max-w-sm mx-auto">
                  {activeTab === 'urgent'
                    ? 'Todas tus cuentas tienen más días vigentes. ¡Excelente trabajo!'
                    : 'Prueba quitando algún filtro o registra una nueva venta con el botón +.'}
                </p>
                {(searchQuery || statusFilter !== 'all' || platformFilter !== 'all') && (
                  <button
                    onClick={() => {
                      setSearchQuery('');
                      setStatusFilter('all');
                      setPlatformFilter('all');
                    }}
                    className="px-4 py-2 rounded-xl bg-white/[0.08] text-xs font-bold text-white cursor-pointer"
                  >
                    Limpiar filtros
                  </button>
                )}
              </div>
            ) : (
              <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5 sm:gap-4">
                {filteredAccounts.map((acc) => {
                  const isExpired = acc.status === 'expired';
                  const isExpiring = acc.status === 'expiring';
                  const isRevealed = !!revealedPasswords[acc.id];

                  let statusBadge = {
                    text: `Activa • ${acc.daysRemaining}d`,
                    classes: 'bg-[#00FF88]/10 text-[#00FF88] border-[#00FF88]/30',
                    dot: 'bg-[#00FF88]'
                  };

                  if (isExpired) {
                    const abs = Math.abs(acc.daysRemaining);
                    statusBadge = {
                      text: `Vencida (${abs}d)`,
                      classes: 'bg-rose-500/15 text-rose-400 border-rose-500/35',
                      dot: 'bg-rose-500'
                    };
                  } else if (isExpiring) {
                    statusBadge = {
                      text:
                        acc.daysRemaining === 0
                          ? '¡Vence HOY!'
                          : acc.daysRemaining === 1
                          ? 'Mañana'
                          : `En ${acc.daysRemaining}d`,
                      classes: 'bg-amber-500/15 text-amber-300 border-amber-500/40',
                      dot: 'bg-amber-400'
                    };
                  }

                  return (
                    <article
                      key={acc.id}
                      className={`rounded-2xl bg-gradient-to-b from-[#11141B] to-[#0A0C10] border overflow-hidden flex flex-col justify-between transition ${
                        isExpired
                          ? 'border-rose-500/40'
                          : isExpiring
                          ? 'border-amber-500/40'
                          : 'border-white/[0.09]'
                      }`}
                    >
                      {/* Línea superior color plataforma */}
                      <div
                        className="h-1 w-full"
                        style={{ backgroundColor: acc.platform.color }}
                      />

                      <div className="p-4 space-y-3.5">
                        {/* Encabezado: Icono Plataforma + Cliente + Badge Estado */}
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div
                              className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-xs shrink-0"
                              style={{
                                backgroundColor: acc.platform.bg,
                                color: acc.platform.color,
                                border: `1px solid ${acc.platform.border}`
                              }}
                            >
                              {acc.platform.badgeText}
                            </div>
                            <div className="min-w-0">
                              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 block truncate">
                                {acc.platform.name}
                              </span>
                              <h3 className="text-base font-bold text-white truncate">
                                {acc.clientName}
                              </h3>
                            </div>
                          </div>

                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-extrabold border shrink-0 ${statusBadge.classes}`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${statusBadge.dot}`}
                            />
                            {statusBadge.text}
                          </span>
                        </div>

                        {/* Bloque de Credenciales con Copiado Individual de 1 Toque */}
                        <div className="rounded-xl bg-[#050608] border border-white/[0.07] p-2.5 space-y-2">
                          {/* Fila Correo */}
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5 min-w-0 text-xs">
                              <Mail className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                              <span className="text-zinc-200 font-medium truncate">
                                {acc.email}
                              </span>
                            </div>
                            <button
                              onClick={() =>
                                copyTextToClipboard(
                                  acc.email,
                                  `${acc.id}-email`,
                                  'Correo'
                                )
                              }
                              className="shrink-0 h-8 px-2.5 rounded-lg bg-white/[0.05] active:bg-[#00FF88]/20 text-[11px] font-semibold text-zinc-300 flex items-center gap-1 cursor-pointer"
                            >
                              {copiedField === `${acc.id}-email` ? (
                                <>
                                  <Check className="w-3.5 h-3.5 text-[#00FF88]" />
                                  <span className="text-[#00FF88]">Copiado</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3.5 h-3.5" />
                                  <span>Correo</span>
                                </>
                              )}
                            </button>
                          </div>

                          {/* Fila Contraseña / PIN */}
                          <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-white/[0.05]">
                            <div className="flex items-center gap-1.5 min-w-0 text-xs">
                              <KeyRound className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                              <span className="text-zinc-200 font-mono truncate">
                                {isRevealed ? acc.passwordPin : '••••••••••'}
                              </span>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                onClick={() => togglePasswordVisibility(acc.id)}
                                className="w-8 h-8 rounded-lg bg-white/[0.05] flex items-center justify-center text-zinc-400 hover:text-white cursor-pointer"
                                aria-label="Mostrar u ocultar clave"
                              >
                                {isRevealed ? (
                                  <EyeOff className="w-3.5 h-3.5" />
                                ) : (
                                  <Eye className="w-3.5 h-3.5" />
                                )}
                              </button>
                              <button
                                onClick={() =>
                                  copyTextToClipboard(
                                    acc.passwordPin,
                                    `${acc.id}-pass`,
                                    'Clave/PIN'
                                  )
                                }
                                className="h-8 px-2.5 rounded-lg bg-white/[0.05] active:bg-[#00FF88]/20 text-[11px] font-semibold text-zinc-300 flex items-center gap-1 cursor-pointer"
                              >
                                {copiedField === `${acc.id}-pass` ? (
                                  <>
                                    <Check className="w-3.5 h-3.5 text-[#00FF88]" />
                                    <span className="text-[#00FF88]">Copiado</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3.5 h-3.5" />
                                    <span>Clave</span>
                                  </>
                                )}
                              </button>
                            </div>
                          </div>
                        </div>

                        {/* Fecha de Vencimiento y Precio */}
                        <div className="flex items-center justify-between text-xs pt-0.5">
                          <div className="flex items-center gap-1.5 text-zinc-400">
                            <Calendar className="w-3.5 h-3.5 text-zinc-500" />
                            <span>Vence:</span>
                            <strong className="text-zinc-200">
                              {formatReadableDate(acc.endDate)}
                            </strong>
                          </div>
                          <span className="text-sm font-extrabold text-[#00FF88]">
                            {formatCurrency(acc.price, settings.currency)}
                          </span>
                        </div>
                      </div>

                      {/* Barra de Acciones Rápidas Táctiles (min-h-[44px]) */}
                      <div className="px-3.5 py-2.5 bg-[#07080B] border-t border-white/[0.06] flex items-center gap-2">
                        {/* WhatsApp */}
                        <button
                          onClick={() => handleOpenWhatsApp(acc)}
                          className={`flex-1 min-h-[42px] px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 active:scale-[0.98] transition cursor-pointer ${
                            isExpired || isExpiring
                              ? 'bg-[#25D366] text-black shadow-[0_0_15px_rgba(37,211,102,0.25)]'
                              : 'bg-[#25D366]/15 text-[#25D366] border border-[#25D366]/30'
                          }`}
                        >
                          <MessageCircle className="w-4 h-4" />
                          <span>WhatsApp</span>
                        </button>

                        {/* +1 Mes */}
                        <button
                          onClick={() => handleRenewOneMonth(acc)}
                          className="min-h-[42px] px-3 rounded-xl bg-[#00FF88]/10 active:bg-[#00FF88]/25 border border-[#00FF88]/30 text-[#00FF88] font-bold text-xs flex items-center gap-1 cursor-pointer"
                          title="Renovar +30 días"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                          <span>+1 Mes</span>
                        </button>

                        {/* Editar */}
                        <button
                          onClick={() => {
                            setEditingAccount(acc);
                            setIsFormOpen(true);
                          }}
                          className="w-[42px] h-[42px] rounded-xl bg-white/[0.05] active:bg-white/[0.12] border border-white/[0.08] text-zinc-300 flex items-center justify-center shrink-0 cursor-pointer"
                          aria-label="Editar cuenta"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>

                        {/* Eliminar */}
                        <button
                          onClick={() => requestDeleteAccount(acc)}
                          className="w-[42px] h-[42px] rounded-xl bg-white/[0.05] active:bg-rose-500/20 border border-white/[0.08] text-zinc-400 hover:text-rose-400 flex items-center justify-center shrink-0 cursor-pointer"
                          aria-label="Eliminar cuenta"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </section>
            )}
          </>
        )}
      </main>

      {/* ======================================================================
          BARRA DE NAVEGACIÓN INFERIOR FIJA EN MÓVIL (BOTTOM TAB BAR)
      ====================================================================== */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#08090C]/95 backdrop-blur-xl border-t border-white/[0.1] px-2 pt-1.5 pb-safe">
        <div className="grid grid-cols-4 items-center gap-1">
          {/* Tab 1: Cuentas */}
          <button
            onClick={() => {
              setActiveTab('accounts');
              setStatusFilter('all');
            }}
            className={`min-h-[50px] rounded-xl flex flex-col items-center justify-center gap-1 transition cursor-pointer ${
              activeTab === 'accounts' ? 'text-[#00FF88]' : 'text-zinc-400'
            }`}
          >
            <Users className="w-5 h-5" />
            <span className="text-[10px] font-bold">Cuentas</span>
          </button>

          {/* Tab 2: Por Vencer */}
          <button
            onClick={() => setActiveTab('urgent')}
            className={`relative min-h-[50px] rounded-xl flex flex-col items-center justify-center gap-1 transition cursor-pointer ${
              activeTab === 'urgent' ? 'text-amber-400' : 'text-zinc-400'
            }`}
          >
            <div className="relative">
              <Clock className="w-5 h-5" />
              {metrics.urgentAccounts.length > 0 && (
                <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-rose-500 text-white text-[9px] font-extrabold flex items-center justify-center">
                  {metrics.urgentAccounts.length}
                </span>
              )}
            </div>
            <span className="text-[10px] font-bold">Por Vencer</span>
          </button>

          {/* Tab 3: + Agregar (Destacado Verde Neón) */}
          <button
            onClick={() => {
              setEditingAccount(null);
              setIsFormOpen(true);
            }}
            className="min-h-[50px] flex flex-col items-center justify-center cursor-pointer"
          >
            <div className="w-12 h-10 rounded-2xl bg-[#00FF88] active:scale-95 text-black flex items-center justify-center shadow-[0_0_20px_rgba(0,255,136,0.4)] transition">
              <Plus className="w-6 h-6 stroke-[2.75]" />
            </div>
            <span className="text-[10px] font-extrabold text-[#00FF88] mt-0.5">
              Agregar
            </span>
          </button>

          {/* Tab 4: Ajustes / Respaldo */}
          <button
            onClick={() => setActiveTab('settings')}
            className={`min-h-[50px] rounded-xl flex flex-col items-center justify-center gap-1 transition cursor-pointer ${
              activeTab === 'settings' ? 'text-[#00FF88]' : 'text-zinc-400'
            }`}
          >
            <Settings className="w-5 h-5" />
            <span className="text-[10px] font-bold">Ajustes</span>
          </button>
        </div>
      </nav>

      {/* ======================================================================
          BOTTOM SHEET / MODAL DE REGISTRO Y EDICIÓN
      ====================================================================== */}
      {isFormOpen && (
        <AccountBottomSheetModal
          initialData={editingAccount}
          currency={settings.currency}
          onClose={() => {
            setIsFormOpen(false);
            setEditingAccount(null);
          }}
          onSave={handleSaveAccount}
        />
      )}

      {/* ======================================================================
          BOTTOM SHEET / DRAWER DE NOTIFICACIONES
      ====================================================================== */}
      {isNotifOpen && (
        <div
          onClick={() => setIsNotifOpen(false)}
          className="fixed inset-0 z-50 flex items-end md:items-stretch md:justify-end bg-black/75 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full md:max-w-md bg-[#0B0D11] border-t md:border-t-0 md:border-l border-white/[0.12] rounded-t-3xl md:rounded-none max-h-[88vh] md:max-h-full md:h-full flex flex-col shadow-2xl"
          >
            {/* Indicador visual de arrastre en móvil */}
            <div className="md:hidden pt-2.5 pb-1 flex justify-center">
              <div className="w-10 h-1 rounded-full bg-white/20" />
            </div>

            <div className="px-5 py-3.5 border-b border-white/[0.08] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-[#00FF88]/10 text-[#00FF88]">
                  <BellRing className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-white">
                    Centro de Alertas
                  </h2>
                  <p className="text-[11px] text-zinc-400">
                    Cuentas vencidas o próximas a vencer
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsNotifOpen(false)}
                className="w-9 h-9 rounded-xl bg-white/[0.06] flex items-center justify-center text-zinc-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
              {/* Tarjeta rápida Web Notifications */}
              <div className="rounded-2xl p-3.5 bg-[#121716] border border-[#00FF88]/25 flex flex-col gap-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white flex items-center gap-1.5">
                    <Smartphone className="w-4 h-4 text-[#00FF88]" />
                    Alertas Push en Dispositivo
                  </span>
                  <span className="text-[11px] font-semibold text-[#00FF88]">
                    {notifPermission === 'granted' ? 'Activadas' : 'Inactivas'}
                  </span>
                </div>
                <div className="flex gap-2">
                  {notifPermission !== 'granted' && (
                    <button
                      onClick={handleRequestNotifications}
                      className="flex-1 h-10 rounded-xl bg-[#00FF88] text-black font-bold text-xs cursor-pointer"
                    >
                      Activar Alertas
                    </button>
                  )}
                  <button
                    onClick={handleTestNotification}
                    className="flex-1 h-10 rounded-xl bg-white/[0.08] text-white font-semibold text-xs cursor-pointer"
                  >
                    Probar Notificación
                  </button>
                </div>
              </div>

              {/* Lista de cuentas urgentes */}
              {metrics.urgentAccounts.length === 0 ? (
                <div className="py-10 text-center space-y-2">
                  <CheckCircle2 className="w-8 h-8 text-[#00FF88] mx-auto" />
                  <p className="text-sm font-bold text-white">¡Todo al día!</p>
                  <p className="text-xs text-zinc-400">
                    No tienes cuentas vencidas ni por vencer en los próximos {settings.alertDays} días.
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {metrics.urgentAccounts.map((acc) => {
                    const isExpired = acc.status === 'expired';
                    return (
                      <div
                        key={acc.id}
                        className={`rounded-2xl p-3.5 border space-y-2.5 ${
                          isExpired
                            ? 'bg-rose-500/[0.08] border-rose-500/35'
                            : 'bg-amber-500/[0.08] border-amber-500/35'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span
                              className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full ${
                                isExpired
                                  ? 'bg-rose-500/20 text-rose-300'
                                  : 'bg-amber-500/20 text-amber-300'
                              }`}
                            >
                              {isExpired
                                ? `Vencida hace ${Math.abs(acc.daysRemaining)}d`
                                : acc.daysRemaining === 0
                                ? 'Vence HOY'
                                : `Vence en ${acc.daysRemaining}d`}
                            </span>
                            <h4 className="text-sm font-bold text-white mt-1.5">
                              {acc.clientName}
                            </h4>
                            <p className="text-xs text-zinc-400">
                              {acc.platform.name} • {acc.email}
                            </p>
                          </div>
                          <span className="text-xs font-extrabold text-[#00FF88]">
                            {formatCurrency(acc.price, settings.currency)}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleOpenWhatsApp(acc)}
                            className="flex-1 h-10 rounded-xl bg-[#25D366] text-black font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <MessageCircle className="w-4 h-4" />
                            <span>Recordar por WhatsApp</span>
                          </button>
                          <button
                            onClick={() => handleRenewOneMonth(acc)}
                            className="h-10 px-3 rounded-xl bg-white/[0.1] text-white font-bold text-xs cursor-pointer"
                          >
                            +1 Mes
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ======================================================================
          DIÁLOGO DE CONFIRMACIÓN PERSONALIZADO
      ====================================================================== */}
      {confirmDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl bg-[#11141A] border border-white/[0.12] p-5 space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-white">
              {confirmDialog.title}
            </h3>
            <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
              {confirmDialog.message}
            </p>
            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                onClick={() => setConfirmDialog(null)}
                className="h-10 px-4 rounded-xl bg-white/[0.06] text-xs font-semibold text-zinc-300 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                onClick={confirmDialog.onConfirm}
                className={`h-10 px-4 rounded-xl text-xs font-bold cursor-pointer ${
                  confirmDialog.danger
                    ? 'bg-rose-500 text-white'
                    : 'bg-[#00FF88] text-black'
                }`}
              >
                {confirmDialog.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================================
          TOAST FLOTANTE SUPERIOR / INFERIOR ADAPTABLE
      ====================================================================== */}
      {toast && (
        <div className="fixed top-18 md:top-auto md:bottom-6 inset-x-3.5 md:inset-x-auto md:right-6 z-50 md:max-w-sm pointer-events-none">
          <div
            className={`px-4 py-3 rounded-2xl shadow-2xl border backdrop-blur-xl flex items-center gap-2.5 text-xs sm:text-sm font-semibold ${
              toast.type === 'error'
                ? 'bg-rose-950/95 border-rose-500/40 text-rose-100'
                : toast.type === 'warning'
                ? 'bg-amber-950/95 border-amber-500/40 text-amber-100'
                : 'bg-[#0D1713]/95 border-[#00FF88]/45 text-white'
            }`}
          >
            <CheckCircle2
              className={`w-4 h-4 shrink-0 ${
                toast.type === 'error'
                  ? 'text-rose-400'
                  : toast.type === 'warning'
                  ? 'text-amber-400'
                  : 'text-[#00FF88]'
              }`}
            />
            <span className="truncate">{toast.message}</span>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// COMPONENTE BOTTOM SHEET (MÓVIL) / MODAL CENTRADO (ESCRITORIO)
// ============================================================================

function AccountBottomSheetModal({ initialData, currency, onClose, onSave }) {
  const [clientName, setClientName] = useState(initialData?.clientName || '');
  const [phone, setPhone] = useState(initialData?.phone || '+57');
  const [platformId, setPlatformId] = useState(
    initialData?.platformId || 'netflix'
  );
  const [email, setEmail] = useState(initialData?.email || '');
  const [passwordPin, setPasswordPin] = useState(
    initialData?.passwordPin || ''
  );
  const [startDate, setStartDate] = useState(
    initialData?.startDate || getLocalDateString(0)
  );
  const [durationDays, setDurationDays] = useState(initialData ? 0 : 30);
  const [endDate, setEndDate] = useState(
    initialData?.endDate || addDaysToDateStr(getLocalDateString(0), 30)
  );
  const [price, setPrice] = useState(
    initialData?.price ?? PLATFORMS[0].defaultPrice
  );
  const [errorMsg, setErrorMsg] = useState('');

  const handleSelectPlatform = (plat) => {
    setPlatformId(plat.id);
    if (!initialData) {
      setPrice(
        currency === 'USD'
          ? Math.round(plat.defaultPrice / 4000) || 4
          : plat.defaultPrice
      );
    }
  };

  const handleDurationChange = (days) => {
    setDurationDays(days);
    if (days > 0) {
      setEndDate(addDaysToDateStr(startDate, days));
    }
  };

  const handleStartDateChange = (newStart) => {
    setStartDate(newStart);
    if (durationDays > 0) {
      setEndDate(addDaysToDateStr(newStart, durationDays));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!clientName.trim()) {
      setErrorMsg('Ingresa el nombre del cliente.');
      return;
    }
    if (!phone.trim() || phone.replace(/\D/g, '').length < 7) {
      setErrorMsg('Ingresa un número de WhatsApp válido (ej: +573001234567).');
      return;
    }
    if (!email.trim()) {
      setErrorMsg('Ingresa el correo o usuario de la cuenta.');
      return;
    }
    if (!endDate) {
      setErrorMsg('Selecciona la fecha de vencimiento.');
      return;
    }

    onSave({
      clientName: clientName.trim(),
      phone: phone.trim(),
      platformId,
      email: email.trim(),
      passwordPin: passwordPin.trim() || 'Sin clave / Invitación',
      startDate,
      endDate,
      price: Number(price) || 0
    });
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/80 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full md:max-w-xl rounded-t-3xl md:rounded-3xl bg-[#0D0F14] border-t md:border border-white/[0.14] shadow-2xl max-h-[92vh] flex flex-col overflow-hidden"
      >
        {/* Indicador visual táctil en móvil */}
        <div className="md:hidden pt-2.5 pb-1 flex justify-center bg-[#12151C]">
          <div className="w-10 h-1 rounded-full bg-white/20" />
        </div>

        {/* Header fijo */}
        <div className="px-5 py-3.5 bg-[#12151C] border-b border-white/[0.08] flex items-center justify-between shrink-0">
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-white">
              {initialData ? 'Editar Suscripción' : 'Nueva Venta Streaming'}
            </h2>
            <p className="text-[11px] text-zinc-400">
              Registra los datos para activar alertas automáticas
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-white/[0.06] flex items-center justify-center text-zinc-400 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Cuerpo con scroll interno */}
        <form
          onSubmit={handleSubmit}
          className="p-5 space-y-4 overflow-y-auto flex-1 pb-safe"
        >
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/35 text-rose-300 text-xs font-semibold">
              {errorMsg}
            </div>
          )}

          {/* Selector visual de plataforma */}
          <div className="space-y-2">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400">
              Plataforma
            </label>
            <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
              {PLATFORMS.map((plat) => {
                const selected = platformId === plat.id;
                return (
                  <button
                    type="button"
                    key={plat.id}
                    onClick={() => handleSelectPlatform(plat)}
                    className={`p-2 rounded-xl border flex flex-col items-center justify-center gap-1 transition cursor-pointer ${
                      selected
                        ? 'bg-white/[0.09] border-[#00FF88] shadow-[0_0_12px_rgba(0,255,136,0.2)]'
                        : 'bg-[#07080A] border-white/[0.07]'
                    }`}
                  >
                    <span
                      className="w-7 h-7 rounded-lg flex items-center justify-center font-black text-[10px]"
                      style={{
                        backgroundColor: plat.bg,
                        color: plat.color,
                        border: `1px solid ${plat.border}`
                      }}
                    >
                      {plat.badgeText}
                    </span>
                    <span className="text-[10px] font-semibold text-zinc-200 truncate w-full text-center">
                      {plat.name.split(' ')[0]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Cliente y WhatsApp */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-[#00FF88]" />
                Cliente *
              </label>
              <input
                type="text"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="Nombre completo"
                className="w-full h-11 px-3.5 rounded-xl bg-[#07080A] border border-white/[0.1] focus:border-[#00FF88] focus:outline-none text-base sm:text-sm text-white"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-[#00FF88]" />
                WhatsApp *
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+573001234567"
                className="w-full h-11 px-3.5 rounded-xl bg-[#07080A] border border-white/[0.1] focus:border-[#00FF88] focus:outline-none text-base sm:text-sm text-white"
              />
            </div>
          </div>

          {/* Correo y Contraseña / PIN */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-[#00FF88]" />
                Correo de Cuenta *
              </label>
              <input
                type="text"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="cuenta@correo.com"
                className="w-full h-11 px-3.5 rounded-xl bg-[#07080A] border border-white/[0.1] focus:border-[#00FF88] focus:outline-none text-base sm:text-sm text-white"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5 text-[#00FF88]" />
                Clave / Perfil y PIN
              </label>
              <input
                type="text"
                value={passwordPin}
                onChange={(e) => setPasswordPin(e.target.value)}
                placeholder="Clave | Perfil 2 (PIN: 1234)"
                className="w-full h-11 px-3.5 rounded-xl bg-[#07080A] border border-white/[0.1] focus:border-[#00FF88] focus:outline-none text-base sm:text-sm text-white"
              />
            </div>
          </div>

          {/* Duración rápida */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-zinc-300">
              Duración del Plan
            </label>
            <div className="grid grid-cols-5 gap-1.5">
              {DURATIONS.map((dur) => (
                <button
                  type="button"
                  key={dur.label}
                  onClick={() => handleDurationChange(dur.days)}
                  className={`h-10 px-1 rounded-xl text-[11px] font-bold border transition cursor-pointer ${
                    durationDays === dur.days
                      ? 'bg-[#00FF88] text-black border-[#00FF88]'
                      : 'bg-[#07080A] text-zinc-300 border-white/[0.08]'
                  }`}
                >
                  {dur.label}
                </button>
              ))}
            </div>
          </div>

          {/* Fechas y Precio */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-zinc-300">
                Inicio
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => handleStartDateChange(e.target.value)}
                className="w-full h-11 px-3 rounded-xl bg-[#07080A] border border-white/[0.1] focus:border-[#00FF88] focus:outline-none text-sm text-white"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-zinc-300">
                Vencimiento *
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => {
                  setDurationDays(0);
                  setEndDate(e.target.value);
                }}
                className="w-full h-11 px-3 rounded-xl bg-[#07080A] border border-white/[0.1] focus:border-[#00FF88] focus:outline-none text-sm text-white"
              />
            </div>

            <div className="col-span-2 sm:col-span-1 space-y-1">
              <label className="text-xs font-semibold text-zinc-300">
                Precio ({currency})
              </label>
              <input
                type="number"
                min="0"
                step="any"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl bg-[#07080A] border border-white/[0.1] focus:border-[#00FF88] focus:outline-none text-base sm:text-sm text-white font-bold"
              />
            </div>
          </div>

          {/* Botones Guardar / Cancelar */}
          <div className="flex items-center gap-2.5 pt-3 border-t border-white/[0.08]">
            <button
              type="button"
              onClick={onClose}
              className="h-12 px-4 rounded-xl bg-white/[0.06] text-xs font-bold text-zinc-300 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-1 h-12 rounded-xl bg-[#00FF88] active:scale-[0.99] text-black font-extrabold text-sm shadow-[0_0_20px_rgba(0,255,136,0.28)] transition cursor-pointer"
            >
              {initialData ? 'Guardar Cambios' : 'Guardar Venta'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}