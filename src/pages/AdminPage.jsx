import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { formatGBP, formatPackageTitle } from '../data/broadbandConfig';
import HoneypotField from '../components/HoneypotField';
import BrandLogo from '../components/BrandLogo';

const ADMIN_TOKEN_KEY = 'optimus-admin-token';
const ADMIN_PAGE_SIZE = 10;
const SERVICES_HERO_IMAGE =
  'https://framerusercontent.com/images/PmHnsCbroKk29n1lRAkBqY2oXc.jpg?width=1200';

function sortNewestFirst(items, dateField = 'createdAt') {
  return [...(Array.isArray(items) ? items : [])].sort(
    (a, b) => new Date(b?.[dateField] || 0).getTime() - new Date(a?.[dateField] || 0).getTime()
  );
}

function paginateItems(items, requestedPage, pageSize = ADMIN_PAGE_SIZE) {
  const list = Array.isArray(items) ? items : [];
  const totalItems = list.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(1, requestedPage || 1), totalPages);
  const startIndex = (safePage - 1) * pageSize;
  const pageItems = list.slice(startIndex, startIndex + pageSize);
  return {
    pageItems,
    safePage,
    totalPages,
    totalItems,
    startIndex,
    endIndex: Math.min(startIndex + pageItems.length, totalItems),
  };
}

function PaginationBar({ pagination, onPageChange, className = '' }) {
  const { safePage, totalPages, totalItems, startIndex, endIndex } = pagination;
  if (totalItems === 0) return null;

  const getPageNumbers = () => {
    if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
    const pages = [1];
    const start = Math.max(2, safePage - 1);
    const end = Math.min(totalPages - 1, safePage + 1);
    if (start > 2) pages.push('ellipsis-start');
    for (let p = start; p <= end; p += 1) pages.push(p);
    if (end < totalPages - 1) pages.push('ellipsis-end');
    pages.push(totalPages);
    return pages;
  };

  return (
    <div
      className={`px-4 py-3 border-t border-[#e8eaed] bg-[#fafafa] flex flex-wrap items-center justify-between gap-3 text-[12.5px] ${className}`}
    >
      <div className="text-[#4b5563]">
        Showing <strong>{startIndex + 1}</strong>–<strong>{endIndex}</strong> of{' '}
        <strong>{totalItems}</strong>
      </div>

      <div className="flex items-center gap-1.5 flex-wrap">
        <button
          type="button"
          disabled={safePage <= 1}
          onClick={() => onPageChange(safePage - 1)}
          className="px-2.5 h-[30px] rounded-[6px] border border-[#e8eaed] bg-white text-[#1f2328] font-[500] hover:bg-[#f5f8fc] disabled:opacity-45 disabled:pointer-events-none cursor-pointer"
        >
          Previous
        </button>

        {getPageNumbers().map((item) =>
          typeof item === 'string' ? (
            <span key={item} className="px-1.5 text-[#6b7280] select-none">
              …
            </span>
          ) : (
            <button
              key={item}
              type="button"
              onClick={() => onPageChange(item)}
              className={`min-w-[30px] h-[30px] px-2 rounded-[6px] border text-[12.5px] font-[500] cursor-pointer transition-colors ${
                item === safePage
                  ? 'bg-[#0b5cd5] text-white border-[#0b5cd5]'
                  : 'bg-white text-[#1f2328] border-[#e8eaed] hover:bg-[#f5f8fc]'
              }`}
            >
              {item}
            </button>
          )
        )}

        <button
          type="button"
          disabled={safePage >= totalPages}
          onClick={() => onPageChange(safePage + 1)}
          className="px-2.5 h-[30px] rounded-[6px] border border-[#e8eaed] bg-white text-[#1f2328] font-[500] hover:bg-[#f5f8fc] disabled:opacity-45 disabled:pointer-events-none cursor-pointer"
        >
          Next
        </button>
      </div>
    </div>
  );
}

function downloadCsv(filename, headers, rows) {
  const escape = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const csv = [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function SidebarIcon({ name, active }) {
  const stroke = active ? '#ffffff' : 'currentColor';
  switch (name) {
    case 'dashboard':
      return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
        </svg>
      );
    case 'orders':
      return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
          <line x1="3" y1="6" x2="21" y2="6" />
          <path d="M16 10a4 4 0 01-8 0" />
        </svg>
      );
    case 'leads':
      return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M23 21v-2a4 4 0 00-3-3.87" />
          <path d="M16 3.13a4 4 0 010 7.75" />
        </svg>
      );
    case 'checks':
      return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" />
          <circle cx="12" cy="10" r="3" />
        </svg>
      );
    case 'pricing':
      return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2v20M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6" />
        </svg>
      );
    case 'logs':
      return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
          <polyline points="22,6 12,13 2,6" />
        </svg>
      );
    case 'settings':
      return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" />
        </svg>
      );
    case 'trash':
      return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="3 6 5 6 21 6" />
          <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6" />
          <path d="M10 11v6M14 11v6" />
          <path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2" />
        </svg>
      );
    default:
      return null;
  }
}

export default function AdminPage({ onNavigate }) {
  const [token, setToken] = useState(() => sessionStorage.getItem(ADMIN_TOKEN_KEY) || '');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginHoneypot, setLoginHoneypot] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState('dashboard'); // dashboard | orders | leads | checks | pricing | logs | settings | trash
  const [leadTypeFilter, setLeadTypeFilter] = useState('all');
  const [trashFilter, setTrashFilter] = useState('all');
  const [formLeadsMenuOpen, setFormLeadsMenuOpen] = useState(false);
  const [toast, setToast] = useState('');

  // Pagination states (10 items per page across all admin tables)
  const [ordersPage, setOrdersPage] = useState(1);
  const [leadsPage, setLeadsPage] = useState(1);
  const [checksPage, setChecksPage] = useState(1);
  const [pricingPage, setPricingPage] = useState(1);
  const [emailLogsPage, setEmailLogsPage] = useState(1);
  const [webhookLogsPage, setWebhookLogsPage] = useState(1);
  const [trashPage, setTrashPage] = useState(1);

  // Sidebar & global search state
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [searchScope, setSearchScope] = useState('all'); // all | orders | leads | checks
  const [globalSearch, setGlobalSearch] = useState('');
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  // Orders selection
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [orderNotesDraft, setOrderNotesDraft] = useState('');
  const [orderStatusDraft, setOrderStatusDraft] = useState('');

  // Editable pricing & settings drafts
  const [pricingDraft, setPricingDraft] = useState([]);
  const [addonsDraft, setAddonsDraft] = useState(null);
  const [settingsDraft, setSettingsDraft] = useState(null);
  const [secretsDraft, setSecretsDraft] = useState({
    ELITE_API_USER: '',
    ELITE_API_PASS: '',
    STRIPE_SECRET_KEY: '',
    STRIPE_WEBHOOK_SECRET: '',
    PAYPAL_CLIENT_ID: '',
    PAYPAL_CLIENT_SECRET: '',
    TURNSTILE_SECRET_KEY: '',
  });
  const [testResult, setTestResult] = useState(null);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const fetchOverview = useCallback(
    async (activeToken = token) => {
      if (!activeToken) return;
      setLoading(true);
      try {
        const res = await fetch('/api/admin/overview', {
          headers: { Authorization: `Bearer ${activeToken}` },
        });
        if (res.status === 401) {
          sessionStorage.removeItem(ADMIN_TOKEN_KEY);
          setToken('');
          setData(null);
          return;
        }
        const json = await res.json();
        setData(json);
        setPricingDraft(json.pricing || []);
        setAddonsDraft(json.addons || null);
        setSettingsDraft(json.settings || null);
      } catch (err) {
        showToast(`Error loading dashboard: ${err.message}`);
      } finally {
        setLoading(false);
      }
    },
    [token]
  );

  useEffect(() => {
    if (token) fetchOverview(token);
  }, [token, fetchOverview]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    setLoggingIn(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, honeypot: loginHoneypot }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Invalid email or password');
      sessionStorage.setItem(ADMIN_TOKEN_KEY, json.token);
      setToken(json.token);
      setPassword('');
      setTab('dashboard');
      showToast('Logged in Successfully');
    } catch (err) {
      setAuthError(err.message);
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem(ADMIN_TOKEN_KEY);
    setToken('');
    setData(null);
    setProfileMenuOpen(false);
  };

  const handleUpdateOrder = async () => {
    if (!selectedOrder) return;
    const res = await fetch(`/api/admin/orders/${encodeURIComponent(selectedOrder.orderRef)}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status: orderStatusDraft, adminNotes: orderNotesDraft }),
    });
    if (res.ok) {
      const { order } = await res.json();
      setSelectedOrder(order);
      showToast('Order updated.');
      fetchOverview();
    }
  };

  const handleResendEmail = async (orderRef, target) => {
    const res = await fetch('/api/admin/resend-email', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ orderRef, target }),
    });
    const json = await res.json();
    showToast(json.ok ? `${target} email sent.` : `Email failed (${json.statusCode})`);
    fetchOverview();
  };

  const handleLeadStatusChange = async (leadId, status) => {
    const res = await fetch(`/api/admin/leads/${encodeURIComponent(leadId)}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      showToast('Lead status updated.');
      fetchOverview();
    }
  };

  const handleSoftDelete = async (endpoint, label) => {
    const res = await fetch(endpoint, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      showToast(`${label} moved to Deleted Items.`);
      fetchOverview();
    } else {
      showToast(`Failed to delete ${label.toLowerCase()}.`);
    }
  };

  const handleRestoreTrash = async (trashId) => {
    const res = await fetch(`/api/admin/trash/${encodeURIComponent(trashId)}/restore`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      showToast('Item restored successfully.');
      fetchOverview();
    } else {
      showToast('Failed to restore item.');
    }
  };

  const handlePermanentDeleteTrash = async (trashId) => {
    if (!window.confirm('Permanently delete this item? It cannot be recovered.')) return;
    const res = await fetch(`/api/admin/trash/${encodeURIComponent(trashId)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      showToast('Item permanently deleted.');
      fetchOverview();
    } else {
      showToast('Failed to permanently delete item.');
    }
  };

  const handleEmptyTrash = async () => {
    if (!window.confirm('Permanently delete all shown items in Deleted Items? This cannot be undone.')) return;
    const res = await fetch(`/api/admin/trash?type=${encodeURIComponent(trashFilter)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      showToast('Deleted items permanently removed.');
      fetchOverview();
    } else {
      showToast('Failed to clear deleted items.');
    }
  };

  const handleMarkNotificationRead = async (notif, navigateToTarget = false) => {
    setData((prev) =>
      prev
        ? {
            ...prev,
            notifications: (prev.notifications || []).filter((n) => n.id !== notif.id),
          }
        : prev
    );
    await fetch(`/api/admin/notifications/${encodeURIComponent(notif.id)}/read`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    }).catch(() => {});

    if (navigateToTarget && notif.targetTab) {
      setNotificationsOpen(false);
      setTab(notif.targetTab);
      if (notif.targetTab === 'orders' && notif.targetId) {
        const found = orders.find((o) => o.orderRef === notif.targetId);
        if (found) {
          setSelectedOrder(found);
          setOrderStatusDraft(found.status);
          setOrderNotesDraft(found.adminNotes || '');
        }
      }
      if (notif.targetTab === 'leads') {
        setLeadTypeFilter('all');
      }
    }
  };

  const handleMarkAllNotificationsRead = async () => {
    setData((prev) => (prev ? { ...prev, notifications: [] } : prev));
    const res = await fetch('/api/admin/notifications/read-all', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      showToast('All notifications cleared.');
    }
  };

  const handleSavePricing = async () => {
    const res = await fetch('/api/admin/pricing', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        pricing: pricingDraft,
        addons: addonsDraft,
        vatRate: settingsDraft?.vatRate,
      }),
    });
    if (res.ok) {
      showToast('Pricing workbook saved.');
      fetchOverview();
    }
  };

  const handleSaveSettings = async () => {
    const res = await fetch('/api/admin/settings', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(settingsDraft),
    });
    if (res.ok) {
      showToast('Settings saved.');
      fetchOverview();
    }
  };

  const handleMarkBacsPaid = async (orderRef) => {
    const res = await fetch(`/api/admin/orders/${encodeURIComponent(orderRef)}/mark-bacs-paid`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      const json = await res.json();
      setSelectedOrder(json.order);
      setOrderStatusDraft(json.order.status);
      showToast(`Order ${orderRef} marked paid via BACS.`);
      fetchOverview();
    } else {
      showToast('Failed to update BACS payment status.');
    }
  };

  const handleClearCache = async () => {
    const res = await fetch('/api/admin/cache/clear', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      showToast('24h address & availability cache cleared.');
      fetchOverview();
    }
  };

  const handleTestSupplier = async () => {
    setTestResult({ loading: true });
    try {
      const res = await fetch('/api/admin/test-supplier', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ postcode: 'CW12 2NX' }),
      });
      const json = await res.json();
      setTestResult(json);
    } catch (err) {
      setTestResult({ ok: false, error: err.message });
    }
  };

  const handleTestEliteDatetime = async () => {
    setTestResult({ loading: true });
    try {
      const res = await fetch('/api/admin/test-elite-datetime', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      setTestResult(json);
    } catch (err) {
      setTestResult({ ok: false, error: err.message });
    }
  };

  const handleSaveSecrets = async () => {
    const res = await fetch('/api/admin/secrets', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(secretsDraft),
    });
    if (res.ok) {
      setSecretsDraft({
        ELITE_API_USER: '',
        ELITE_API_PASS: '',
        STRIPE_SECRET_KEY: '',
        STRIPE_WEBHOOK_SECRET: '',
        PAYPAL_CLIENT_ID: '',
        PAYPAL_CLIENT_SECRET: '',
      });
      showToast('API secrets saved securely to server.');
      fetchOverview();
    } else {
      showToast('Failed to save API secrets.');
    }
  };

  const orders = useMemo(() => sortNewestFirst(data?.orders, 'createdAt'), [data]);
  const leads = useMemo(() => sortNewestFirst(data?.leads, 'createdAt'), [data]);
  const checks = useMemo(() => sortNewestFirst(data?.checks, 'createdAt'), [data]);
  const emailLogs = useMemo(() => sortNewestFirst(data?.emailLogs, 'createdAt'), [data]);
  const webhookLogs = useMemo(() => sortNewestFirst(data?.webhookLogs, 'createdAt'), [data]);
  const trashItems = useMemo(() => sortNewestFirst(data?.trash, 'deletedAt'), [data]);
  const notifications = useMemo(() => sortNewestFirst(data?.notifications, 'createdAt'), [data]);

  const q = globalSearch.trim().toLowerCase();

  const filteredOrders = useMemo(
    () =>
      orders.filter((o) => {
        if (!q || (searchScope !== 'all' && searchScope !== 'orders')) return true;
        return (
          o.orderRef?.toLowerCase().includes(q) ||
          o.customer?.fullName?.toLowerCase().includes(q) ||
          o.customer?.businessName?.toLowerCase().includes(q) ||
          o.customer?.email?.toLowerCase().includes(q) ||
          o.customer?.phone?.toLowerCase().includes(q) ||
          o.address?.postcode?.toLowerCase().includes(q) ||
          o.address?.fullAddress?.toLowerCase().includes(q)
        );
      }),
    [orders, q, searchScope]
  );

  const filteredLeads = useMemo(
    () =>
      leads.filter((l) => {
        if (leadTypeFilter === 'unavailable_error') {
          if (l.type !== 'not_available_callback' && l.type !== 'api_error_callback') return false;
        } else if (leadTypeFilter !== 'all' && l.type !== leadTypeFilter) {
          return false;
        }
        if (!q || (searchScope !== 'all' && searchScope !== 'leads')) return true;
        return (
          l.name?.toLowerCase().includes(q) ||
          l.email?.toLowerCase().includes(q) ||
          l.phone?.toLowerCase().includes(q) ||
          l.company?.toLowerCase().includes(q) ||
          l.postcode?.toLowerCase().includes(q) ||
          l.fullAddress?.toLowerCase().includes(q) ||
          l.type?.toLowerCase().includes(q) ||
          l.sourceLabel?.toLowerCase().includes(q) ||
          l.sourcePage?.toLowerCase().includes(q)
        );
      }),
    [leads, leadTypeFilter, q, searchScope]
  );

  const filteredChecks = useMemo(
    () =>
      checks.filter((c) => {
        if (!q || (searchScope !== 'all' && searchScope !== 'checks')) return true;
        return (
          c.postcode?.toLowerCase().includes(q) ||
          c.fullAddress?.toLowerCase().includes(q) ||
          c.addressReferenceNumber?.toLowerCase().includes(q) ||
          c.result?.toLowerCase().includes(q)
        );
      }),
    [checks, q, searchScope]
  );

  const filteredTrash = useMemo(
    () =>
      trashItems.filter((t) => {
        if (trashFilter !== 'all' && t.resourceType !== trashFilter) return false;
        if (!q) return true;
        return (
          t.title?.toLowerCase().includes(q) ||
          t.summary?.toLowerCase().includes(q) ||
          t.itemId?.toLowerCase().includes(q) ||
          t.resourceType?.toLowerCase().includes(q)
        );
      }),
    [trashItems, trashFilter, q]
  );

  const ordersPagination = useMemo(() => paginateItems(filteredOrders, ordersPage), [filteredOrders, ordersPage]);
  const leadsPagination = useMemo(() => paginateItems(filteredLeads, leadsPage), [filteredLeads, leadsPage]);
  const checksPagination = useMemo(() => paginateItems(filteredChecks, checksPage), [filteredChecks, checksPage]);
  const pricingPagination = useMemo(() => paginateItems(pricingDraft, pricingPage), [pricingDraft, pricingPage]);
  const emailLogsPagination = useMemo(() => paginateItems(emailLogs, emailLogsPage), [emailLogs, emailLogsPage]);
  const webhookLogsPagination = useMemo(() => paginateItems(webhookLogs, webhookLogsPage), [webhookLogs, webhookLogsPage]);
  const trashPagination = useMemo(() => paginateItems(filteredTrash, trashPage), [filteredTrash, trashPage]);

  // ================= MODERN SPLIT-SCREEN LOGIN PAGE =================
  if (!token) {
    return (
      <div className="min-h-screen bg-white grid grid-cols-1 lg:grid-cols-12">
        {/* Left Side: Login with Email & Password */}
        <div className="lg:col-span-6 flex flex-col justify-between px-6 sm:px-12 lg:px-16 py-8 sm:py-12">
          <div className="flex items-center justify-between">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/');
              }}
              className="flex items-center text-[22px] sm:text-[24px] leading-none tracking-[-0.03em] text-[#0b5cd5] select-none"
            >
              <BrandLogo />
            </a>
            <span className="px-3 py-1 rounded-full bg-[#e7effb] text-[#0b5cd5] text-[11.5px] font-[500] uppercase tracking-[0.05em]">
              Admin Portal
            </span>
          </div>

          <div className="w-full max-w-[420px] mx-auto my-10">
            <div className="mb-7">
              <h1 className="text-[28px] sm:text-[34px] font-[500] text-[#0a0a0a] tracking-[-0.03em] leading-[1.15] mb-2">
                Welcome back
              </h1>
              <p className="text-[15px] text-[#4b5563] leading-[1.55]">
                Sign in with your administrator email and password to manage broadband orders, leads, checks, and pricing.
              </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <HoneypotField
                value={loginHoneypot}
                onChange={(e) => setLoginHoneypot(e.target.value)}
              />
              <div>
                <label className="block text-[13.5px] font-[500] text-[#0a0a0a] mb-1.5">
                  Email address
                </label>
                <div className="relative">
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#6b7280"
                    strokeWidth="1.8"
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  >
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                    <polyline points="22,6 12,13 2,6" />
                  </svg>
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full h-[48px] pl-10 pr-4 rounded-[8px] border border-[#d1d5db] bg-white text-[#0a0a0a] text-[15px] placeholder:text-[#9ca3af] focus:outline-none focus:border-[#0b5cd5] focus:ring-1 focus:ring-[#0b5cd5]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[13.5px] font-[500] text-[#0a0a0a] mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#6b7280"
                    strokeWidth="1.8"
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  >
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0110 0v4" />
                  </svg>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full h-[48px] pl-10 pr-12 rounded-[8px] border border-[#d1d5db] bg-white text-[#0a0a0a] text-[15px] placeholder:text-[#9ca3af] focus:outline-none focus:border-[#0b5cd5] focus:ring-1 focus:ring-[#0b5cd5]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[12px] font-[500] text-[#4b5563] hover:text-[#0b5cd5] cursor-pointer px-1.5 py-1"
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>

              {authError && (
                <div className="p-3.5 rounded-[8px] bg-red-50 border border-red-200 text-red-700 text-[13.5px]">
                  {authError}
                </div>
              )}

              <button
                type="submit"
                disabled={loggingIn}
                className="w-full h-[48px] mt-2 rounded-[8px] bg-[#0b5cd5] hover:bg-[#0952c2] active:scale-[0.99] disabled:opacity-60 text-white font-[500] text-[15.5px] flex items-center justify-center gap-2 cursor-pointer transition-all shadow-xs"
              >
                <span>{loggingIn ? 'Signing in...' : 'Sign in'}</span>
                {!loggingIn && <span>→</span>}
              </button>
            </form>

            <div className="mt-6 pt-5 border-t border-[#e8eaed] flex items-center justify-between text-[13px]">
              <button
                type="button"
                onClick={() => onNavigate('/broadband')}
                className="text-[#0b5cd5] font-[500] hover:underline cursor-pointer"
              >
                ← Go to Broadband Checker
              </button>
              <span className="text-[#6b7280]">Protected Access</span>
            </div>
          </div>

          <div className="text-[12.5px] text-[#6b7280] flex flex-wrap items-center justify-between gap-2">
            <span>OPTIMUS NETWORKS LTD</span>
            <span>24/7 Support · 0333 016 4050</span>
          </div>
        </div>

        {/* Right Side: Services / Engineering Image Showcase */}
        <div className="lg:col-span-6 relative min-h-[280px] sm:min-h-[340px] lg:min-h-screen bg-[#0a1628] overflow-hidden order-first lg:order-last">
          <img
            src={SERVICES_HERO_IMAGE}
            alt="Optimus Networks Engineering & Connectivity Services"
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#081326]/95 via-[#081326]/55 to-[#0b5cd5]/30" />

          <div className="relative z-10 h-full flex flex-col justify-between p-6 sm:p-10 lg:p-12 text-white">
            <div className="hidden lg:flex items-center gap-2 self-end px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-[12px] font-[500]">
              <span className="w-2 h-2 rounded-full bg-[#22c55e]" />
              <span>All systems operational</span>
            </div>

            <div className="mt-auto max-w-[480px]">
              <span className="inline-block px-3 py-1 rounded-full bg-[#0b5cd5] text-white text-[11px] font-[500] tracking-[0.06em] uppercase mb-3">
                CONNECTIVITY & OPERATIONS
              </span>
              <h2 className="text-[22px] sm:text-[28px] lg:text-[32px] font-[500] tracking-[-0.03em] leading-[1.2] mb-3">
                Full fibre provisioning, orders & pricing in one place.
              </h2>
              <p className="text-[14px] sm:text-[15px] text-white/80 leading-[1.55] hidden sm:block mb-5">
                Track every Openreach availability check, manage customer orders and Supplier REFs, and update pricing workbooks in real time.
              </p>

              <div className="hidden sm:flex flex-wrap gap-2">
                {['FTTP Orders', '24h Openreach Cache', 'Pricing Workbook', 'Brevo & Stripe Logs'].map(
                  (tag) => (
                    <span
                      key={tag}
                      className="px-3 py-1 rounded-[6px] bg-white/10 backdrop-blur-xs border border-white/15 text-[12px] font-[500]"
                    >
                      {tag}
                    </span>
                  )
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ================= ADMIN DASHBOARD SHELL (Reference Layout + Optimus Brand Palette) =================
  const formLeadSubItems = [
    { id: 'all', label: 'All Form Leads', count: leads.length },
    {
      id: 'optic_demo',
      label: 'Optic Leads',
      count: leads.filter((l) => l.type === 'optic_demo').length,
    },
    {
      id: 'contact_sales',
      label: 'Contact Sales',
      count: leads.filter((l) => l.type === 'contact_sales').length,
    },
    {
      id: 'find_out_more',
      label: 'Find Out More',
      count: leads.filter((l) => l.type === 'find_out_more').length,
    },
    {
      id: 'manual_address',
      label: 'Manual Address',
      count: leads.filter((l) => l.type === 'manual_address').length,
    },
    {
      id: 'silver_callback',
      label: 'Silver Callback',
      count: leads.filter((l) => l.type === 'silver_callback').length,
    },
    {
      id: 'planned_interest',
      label: 'Planned Fibre Interest',
      count: leads.filter((l) => l.type === 'planned_interest').length,
    },
    {
      id: 'unavailable_error',
      label: 'Unavailable / Error',
      count: leads.filter(
        (l) => l.type === 'not_available_callback' || l.type === 'api_error_callback'
      ).length,
    },
  ];

  const leadTypeLabels = {
    optic_demo: 'Optic Demo',
    contact_sales: 'Contact Sales',
    find_out_more: 'Find Out More',
    manual_address: 'Manual Address',
    silver_callback: 'Silver Callback',
    planned_interest: 'Planned Interest',
    not_available_callback: 'Not Available',
    api_error_callback: 'API Error Callback',
  };

  const navItems = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'orders', label: 'Orders', badge: orders.length },
    {
      id: 'leads',
      label: 'Form Leads',
      badge: data?.stats?.newLeads || 0,
      children: formLeadSubItems,
    },
    { id: 'checks', label: 'Availability Checks' },
    { id: 'pricing', label: 'Pricing Workbook' },
    { id: 'logs', label: 'Emails & Webhooks' },
    { id: 'trash', label: 'Deleted Items', badge: trashItems.length || null },
    { id: 'settings', label: 'Integrations & Settings' },
  ];

  const handleGlobalSearchChange = (val) => {
    setGlobalSearch(val);
    setOrdersPage(1);
    setLeadsPage(1);
    setChecksPage(1);
    setTrashPage(1);
    if (val.trim() && tab === 'dashboard') {
      if (searchScope === 'leads') setTab('leads');
      else if (searchScope === 'checks') setTab('checks');
      else setTab('orders');
    }
  };

  const activeNavLabel =
    tab === 'leads'
      ? `Form Leads · ${formLeadSubItems.find((s) => s.id === leadTypeFilter)?.label || 'All'}`
      : navItems.find((n) => n.id === tab)?.label || 'Dashboard';
  const alertCount = notifications.length;

  const kpiCards = data?.stats
    ? [
        {
          label: 'Total Orders',
          value: data.stats.totalOrders,
          bg: 'from-[#eaf2ff] to-[#dbeafe]',
          text: 'text-[#0b5cd5]',
          target: 'orders',
          icon: 'orders',
        },
        {
          label: 'Paid Orders',
          value: data.stats.paidOrders,
          bg: 'from-[#ecfdf5] to-[#d1fae5]',
          text: 'text-[#059669]',
          target: 'orders',
          icon: 'orders',
        },
        {
          label: 'Paid Today (inc VAT)',
          value: formatGBP(data.stats.todayRevenueIncVat),
          bg: 'from-[#ecfeff] to-[#cffafe]',
          text: 'text-[#0891b2]',
          target: 'orders',
          icon: 'pricing',
        },
        {
          label: 'Monthly MRC (ex VAT)',
          value: `${formatGBP(data.stats.recurringMrcExVat)}/mo`,
          bg: 'from-[#eef2ff] to-[#e0e7ff]',
          text: 'text-[#4f46e5]',
          target: 'orders',
          icon: 'pricing',
        },
        {
          label: 'Total Form Leads',
          value: data.stats.totalLeads,
          bg: 'from-[#fffbeb] to-[#fef3c7]',
          text: 'text-[#d97706]',
          target: 'leads',
          icon: 'leads',
        },
        {
          label: 'New Form Leads',
          value: data.stats.newLeads,
          bg: 'from-[#fff1f2] to-[#ffe4e6]',
          text: 'text-[#e11d48]',
          target: 'leads',
          icon: 'leads',
        },
        {
          label: 'Availability Checks',
          value: data.stats.totalChecks,
          bg: 'from-[#f5f3ff] to-[#ede9fe]',
          text: 'text-[#7c3aed]',
          target: 'checks',
          icon: 'checks',
        },
        {
          label: '24h Cached Items',
          value: `${data.stats.cachedPostcodes} / ${data.stats.cachedAddresses}`,
          bg: 'from-[#f0fdfa] to-[#ccfbf1]',
          text: 'text-[#0d9488]',
          target: 'checks',
          icon: 'checks',
        },
      ]
    : [];

  return (
    <div className="min-h-screen bg-[#f8fafc] text-[#1f2328] flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-white border-b border-[#e8eaed] h-[66px] px-4 sm:px-6 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setMobileNavOpen(!mobileNavOpen)}
            aria-label="Open navigation"
            className="lg:hidden w-9 h-9 rounded-[8px] border border-[#e8eaed] flex items-center justify-center text-[#0a0a0a] cursor-pointer"
          >
            ☰
          </button>

          <a
            href="/admin"
            onClick={(e) => {
              e.preventDefault();
              setTab('dashboard');
            }}
            className="flex items-center text-[20px] sm:text-[22px] leading-none tracking-[-0.03em] text-[#0b5cd5] select-none"
          >
            <BrandLogo />
          </a>
        </div>

        {/* Center Global Search Pill (matching reference design) */}
        <div className="hidden md:flex items-center flex-1 max-w-[460px] mx-4 h-[40px] rounded-full border border-[#e8eaed] bg-[#fafafa] focus-within:bg-white focus-within:border-[#0b5cd5] px-3 gap-2 transition-colors">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2">
            <circle cx="11" cy="11" r="8" />
            <path d="M21 21l-4.35-4.35" />
          </svg>
          <select
            value={searchScope}
            onChange={(e) => {
              setSearchScope(e.target.value);
              setOrdersPage(1);
              setLeadsPage(1);
              setChecksPage(1);
            }}
            aria-label="Search scope"
            className="bg-transparent text-[13px] font-[500] text-[#0a0a0a] focus:outline-none pr-2 border-r border-[#e8eaed] cursor-pointer"
          >
            <option value="all">All</option>
            <option value="orders">Orders</option>
            <option value="leads">Leads</option>
            <option value="checks">Checks</option>
          </select>
          <input
            type="text"
            value={globalSearch}
            onChange={(e) => handleGlobalSearchChange(e.target.value)}
            placeholder="Name, postcode, order ref or email..."
            className="flex-1 bg-transparent text-[13.5px] text-[#0a0a0a] placeholder:text-[#9ca3af] focus:outline-none"
          />
          {globalSearch && (
            <button
              type="button"
              onClick={() => handleGlobalSearchChange('')}
              className="text-[12px] text-[#6b7280] hover:text-[#0a0a0a] cursor-pointer"
            >
              ✕
            </button>
          )}
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={() => fetchOverview()}
            title="Refresh data"
            className="hidden sm:inline-flex items-center px-3 h-[36px] rounded-[8px] border border-[#e8eaed] hover:bg-[#f5f8fc] text-[13px] font-[500] text-[#1f2328] cursor-pointer"
          >
            {loading ? 'Syncing...' : 'Refresh'}
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setProfileMenuOpen(false);
                setNotificationsOpen(!notificationsOpen);
              }}
              title="Notifications"
              aria-label="Notifications"
              className="relative w-9 h-9 rounded-full border border-[#e8eaed] bg-[#fafafa] hover:bg-[#f5f8fc] flex items-center justify-center text-[#1f2328] cursor-pointer"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9" />
                <path d="M13.73 21a2 2 0 01-3.46 0" />
              </svg>
              {alertCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-red-600 text-white text-[10px] font-[500] flex items-center justify-center">
                  {alertCount}
                </span>
              )}
            </button>

            {notificationsOpen && (
              <div className="fixed sm:absolute right-3 sm:right-0 left-3 sm:left-auto top-[66px] sm:top-auto sm:mt-2 sm:w-[370px] bg-white border border-[#e8eaed] rounded-[14px] shadow-xl z-50 overflow-hidden">
                <div className="px-4 py-3 border-b border-[#e8eaed] flex items-center justify-between bg-[#fafafa]">
                  <div className="text-[13.5px] font-[500] text-[#0a0a0a]">
                    Notifications {alertCount > 0 ? `(${alertCount})` : ''}
                  </div>
                  {alertCount > 0 && (
                    <button
                      type="button"
                      onClick={handleMarkAllNotificationsRead}
                      className="text-[12px] font-[500] text-[#0b5cd5] hover:underline cursor-pointer"
                    >
                      Mark all as read
                    </button>
                  )}
                </div>

                <div className="max-h-[360px] overflow-y-auto divide-y divide-[#e8eaed]">
                  {notifications.length === 0 ? (
                    <div className="p-6 text-center text-[13px] text-[#6b7280]">
                      No unread notifications. You&apos;re all caught up.
                    </div>
                  ) : (
                    notifications.map((n) => (
                      <div
                        key={n.id}
                        className="p-3.5 hover:bg-[#f5f8fc] transition-colors flex items-start gap-2.5"
                      >
                        <button
                          type="button"
                          onClick={() => handleMarkNotificationRead(n, true)}
                          className="flex-1 text-left cursor-pointer min-w-0"
                        >
                          <div className="flex items-center gap-2 mb-0.5">
                            <span
                              className={`w-2 h-2 rounded-full shrink-0 ${
                                n.type === 'payment' || n.type === 'alert' || n.type === 'quota'
                                  ? 'bg-red-500'
                                  : n.type === 'order'
                                  ? 'bg-emerald-500'
                                  : 'bg-[#0b5cd5]'
                              }`}
                            />
                            <span className="text-[13px] font-[500] text-[#0a0a0a] truncate">
                              {n.title}
                            </span>
                          </div>
                          <div className="text-[12px] text-[#4b5563] leading-[1.45] pl-4">
                            {n.message}
                          </div>
                          <div className="text-[11px] text-[#9ca3af] mt-1 pl-4">
                            {new Date(n.createdAt).toLocaleString()}
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMarkNotificationRead(n, false)}
                          title="Mark as read"
                          className="px-2 py-1 rounded text-[11px] font-[500] text-[#6b7280] hover:text-[#0a0a0a] hover:bg-[#e8eaed]/60 shrink-0 cursor-pointer"
                        >
                          ✓ Read
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setNotificationsOpen(false);
                setProfileMenuOpen(!profileMenuOpen);
              }}
              className="flex items-center gap-2.5 pl-1.5 pr-2.5 py-1 rounded-full hover:bg-[#f5f8fc] border border-transparent hover:border-[#e8eaed] cursor-pointer transition-colors"
            >
              <span className="w-8 h-8 rounded-full bg-[#0b5cd5] text-white text-[12px] font-[500] flex items-center justify-center shrink-0">
                ON
              </span>
              <span className="hidden sm:block text-left leading-tight">
                <span className="block text-[13px] font-[500] text-[#0a0a0a]">
                  {data?.admin?.name || 'Optimus Admin'}
                </span>
                <span className="block text-[11px] text-[#6b7280]">
                  {data?.admin?.email || 'admin@optimusnetworks.co.uk'}
                </span>
              </span>
            </button>

            {profileMenuOpen && (
              <div className="absolute right-0 mt-2 w-52 bg-white border border-[#e8eaed] rounded-[12px] shadow-lg py-1.5 z-50 text-[13.5px]">
                <button
                  type="button"
                  onClick={() => {
                    setProfileMenuOpen(false);
                    onNavigate('/broadband');
                  }}
                  className="w-full text-left px-4 py-2 hover:bg-[#f5f8fc] cursor-pointer"
                >
                  Open Broadband Page
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setProfileMenuOpen(false);
                    setTab('settings');
                  }}
                  className="w-full text-left px-4 py-2 hover:bg-[#f5f8fc] cursor-pointer"
                >
                  Integrations & Settings
                </button>
                <div className="my-1 border-t border-[#e8eaed]" />
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full text-left px-4 py-2 text-red-600 font-[500] hover:bg-red-50 cursor-pointer"
                >
                  Sign out
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Center Toast Pill (like reference screenshot) */}
      {toast && (
        <div className="fixed top-[76px] left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-white border border-[#e8eaed] shadow-md flex items-center gap-2 text-[13px] font-[500] text-[#0a0a0a]">
          <span className="w-4 h-4 rounded-full bg-emerald-600 text-white text-[10px] flex items-center justify-center">
            ✓
          </span>
          <span>{toast}</span>
        </div>
      )}

      <div className="flex flex-1 min-h-0 relative">
        {/* Mobile Sidebar Backdrop */}
        {mobileNavOpen && (
          <div
            onClick={() => setMobileNavOpen(false)}
            className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          />
        )}

        {/* Left Dark Sidebar (matching reference layout + Optimus palette) */}
        <aside
          className={`fixed lg:sticky top-[66px] left-0 z-40 h-[calc(100vh-66px)] bg-[#0a1628] text-slate-200 flex flex-col transition-all duration-200 shrink-0 ${
            sidebarCollapsed ? 'lg:w-[76px]' : 'lg:w-[248px]'
          } ${mobileNavOpen ? 'w-[248px] translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
        >
          <div className="px-4 py-4 flex items-center justify-between border-b border-white/10">
            {!sidebarCollapsed && (
              <span className="text-[11px] font-[500] uppercase tracking-[0.08em] text-slate-400">
                MENU
              </span>
            )}
            <button
              type="button"
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="hidden lg:flex w-7 h-7 rounded-[6px] hover:bg-white/10 items-center justify-center text-slate-400 hover:text-white cursor-pointer ml-auto"
              title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {sidebarCollapsed ? '»' : '«'}
            </button>
            <button
              type="button"
              onClick={() => setMobileNavOpen(false)}
              className="lg:hidden text-slate-400 hover:text-white cursor-pointer ml-auto"
            >
              ✕
            </button>
          </div>

          <nav className="flex-1 p-3 space-y-1 overflow-y-auto admin-sidebar-scroll">
            {navItems.map((item) => {
              const active = tab === item.id;
              const hasChildren = Array.isArray(item.children);
              return (
                <div key={item.id}>
                  <button
                    type="button"
                    onClick={() => {
                      if (hasChildren) {
                        if (sidebarCollapsed) {
                          setTab(item.id);
                          setMobileNavOpen(false);
                        } else {
                          const nextOpen = !formLeadsMenuOpen;
                          setFormLeadsMenuOpen(nextOpen);
                          if (nextOpen) {
                            setTab(item.id);
                          }
                        }
                      } else {
                        setTab(item.id);
                        setMobileNavOpen(false);
                      }
                    }}
                    title={sidebarCollapsed ? item.label : undefined}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-[8px] text-[13.5px] font-[500] transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#0b5cd5] text-white shadow-xs'
                        : 'text-slate-300 hover:bg-white/8 hover:text-white'
                    }`}
                  >
                    <span className="shrink-0">
                      <SidebarIcon name={item.id} active={active} />
                    </span>
                    {!sidebarCollapsed && (
                      <>
                        <span className="flex-1 text-left truncate">{item.label}</span>
                        {item.badge > 0 && (
                          <span
                            className={`px-2 py-0.5 rounded-full text-[11px] font-[500] ${
                              active ? 'bg-white/20 text-white' : 'bg-white/10 text-slate-200'
                            }`}
                          >
                            {item.badge}
                          </span>
                        )}
                        {hasChildren && (
                          <span
                            aria-hidden="true"
                            className={`w-5 h-5 rounded-[5px] flex items-center justify-center transition-transform duration-200 ${
                              active ? 'bg-white/20 text-white' : 'bg-white/10 text-slate-200'
                            } ${formLeadsMenuOpen ? 'rotate-180' : ''}`}
                          >
                            <svg
                              width="13"
                              height="13"
                              viewBox="0 0 16 16"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="M4 6l4 4 4-4" />
                            </svg>
                          </span>
                        )}
                      </>
                    )}
                  </button>

                  {hasChildren && formLeadsMenuOpen && !sidebarCollapsed && (
                    <div className="mt-1 ml-4 pl-2.5 border-l border-white/15 space-y-0.5">
                      {item.children.map((sub) => {
                        const subActive = tab === 'leads' && leadTypeFilter === sub.id;
                        return (
                          <button
                            key={sub.id}
                            type="button"
                            onClick={() => {
                              setTab('leads');
                              setLeadTypeFilter(sub.id);
                              setLeadsPage(1);
                              setMobileNavOpen(false);
                            }}
                            className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-[6px] text-[12px] transition-colors cursor-pointer ${
                              subActive
                                ? 'bg-white/15 text-white font-[500]'
                                : 'text-slate-400 hover:text-white hover:bg-white/6'
                            }`}
                          >
                            <span className="truncate text-left">{sub.label}</span>
                            <span className="text-[11px] opacity-80 tabular-nums">{sub.count}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          {!sidebarCollapsed && data?.outboundIp && (
            <div className="p-3.5 m-3 rounded-[10px] bg-white/5 border border-white/10 text-[12px]">
              <div className="text-slate-400 text-[11px] mb-0.5">Fixed Outbound IP</div>
              <div className="font-[500] text-white tracking-[0.02em]">{data.outboundIp}</div>
            </div>
          )}
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 space-y-6">
          {/* Mobile Search Bar */}
          <div className="md:hidden flex items-center h-[42px] rounded-full border border-[#e8eaed] bg-white px-3.5 gap-2">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2">
              <circle cx="11" cy="11" r="8" />
              <path d="M21 21l-4.35-4.35" />
            </svg>
            <input
              type="text"
              value={globalSearch}
              onChange={(e) => handleGlobalSearchChange(e.target.value)}
              placeholder="Search orders, leads, postcodes..."
              className="flex-1 bg-transparent text-[13.5px] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-[24px] sm:text-[28px] font-[500] text-[#0a0a0a] tracking-[-0.03em]">
              {activeNavLabel}
            </h1>
            <button
              type="button"
              onClick={() => onNavigate('/broadband')}
              className="sm:hidden px-3 py-1.5 rounded-[8px] border border-[#0b5cd5] text-[#0b5cd5] text-[12.5px] font-[500]"
            >
              Broadband Page →
            </button>
          </div>

          {/* VIEW: DASHBOARD (Matches reference pastel KPI cards + recent activity) */}
          {tab === 'dashboard' && data && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                {kpiCards.map((card) => (
                  <div
                    key={card.label}
                    className={`rounded-[16px] bg-gradient-to-br ${card.bg} p-5 flex flex-col justify-between min-h-[144px] border border-black/[0.04] shadow-2xs`}
                  >
                    <div className="w-9 h-9 rounded-[10px] bg-white/90 flex items-center justify-center shadow-2xs mb-4">
                      <span className={card.text}>
                        <SidebarIcon name={card.icon} active={false} />
                      </span>
                    </div>
                    <div>
                      <div className="text-[13px] font-[500] text-[#4b5563] mb-1">{card.label}</div>
                      <div className="flex items-end justify-between gap-2">
                        <span className={`text-[26px] sm:text-[28px] font-[500] tracking-[-0.02em] leading-none ${card.text}`}>
                          {card.value}
                        </span>
                        <button
                          type="button"
                          onClick={() => setTab(card.target)}
                          className={`text-[12px] font-[500] ${card.text} hover:underline cursor-pointer whitespace-nowrap`}
                        >
                          View Details →
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* System & Integration Health Strip */}
              <div className="bg-white border border-[#e8eaed] rounded-[14px] p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 text-[13px]">
                <div className="flex flex-wrap items-center gap-3">
                  <div>
                    <span className="text-[#6b7280]">Outbound IP: </span>
                    <code className="px-2 py-0.5 rounded bg-[#f5f8fc] border border-[#dbeafe] text-[#0b5cd5] font-[500]">
                      {data.outboundIp}
                    </code>
                  </div>
                  <span className="text-[#e8eaed] hidden sm:inline">|</span>
                  <span>
                    Supplier: <strong className="uppercase">{data.settings?.supplierMode}</strong>
                  </span>
                  <span className="text-[#e8eaed] hidden sm:inline">|</span>
                  <span>
                    Payments: <strong className="uppercase">{data.settings?.paymentMode}</strong>
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {[
                    ['Elite Keys', data.secretStatus?.eliteConfigured],
                    ['Stripe Keys', data.secretStatus?.stripeConfigured],
                    ['PayPal Keys', data.secretStatus?.paypalConfigured],
                    ['Brevo Email', data.secretStatus?.brevoConfigured],
                  ].map(([label, ok]) => (
                    <span
                      key={label}
                      className={`px-2.5 py-0.5 rounded-full text-[11.5px] font-[500] ${
                        ok
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-amber-50 text-amber-800 border border-amber-200'
                      }`}
                    >
                      {label}: {ok ? 'Ready' : 'Pending'}
                    </span>
                  ))}
                </div>
              </div>

              {/* Recent Orders & Recent Leads Quick Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <div className="bg-white border border-[#e8eaed] rounded-[14px] p-5">
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="text-[16px] font-[500] text-[#0a0a0a]">Recent Orders</h2>
                    <button
                      type="button"
                      onClick={() => setTab('orders')}
                      className="text-[13px] font-[500] text-[#0b5cd5] hover:underline cursor-pointer"
                    >
                      View all →
                    </button>
                  </div>
                  {orders.length === 0 ? (
                    <p className="text-[13.5px] text-[#6b7280] py-6 text-center">
                      No broadband orders yet.
                    </p>
                  ) : (
                    <div className="divide-y divide-[#e8eaed]">
                      {orders.slice(0, 5).map((o) => (
                        <div
                          key={o.orderRef}
                          onClick={() => {
                            setTab('orders');
                            setSelectedOrder(o);
                            setOrderStatusDraft(o.status);
                            setOrderNotesDraft(o.adminNotes || '');
                          }}
                          className="py-3 flex items-center justify-between gap-3 cursor-pointer hover:bg-[#fafafa] px-2 rounded"
                        >
                          <div className="min-w-0">
                            <div className="text-[13.5px] font-[500] text-[#0b5cd5]">{o.orderRef}</div>
                            <div className="text-[12.5px] text-[#4b5563] truncate">
                              {o.customer?.fullName} · {formatPackageTitle(o.selection?.tier)}
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <div className="text-[13.5px] font-[500] text-[#0a0a0a]">
                              {formatGBP(o.pricing?.todayTotalIncVat)}
                            </div>
                            <div className="text-[11px] text-[#6b7280]">{o.paymentStatus}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="bg-white border border-[#e8eaed] rounded-[14px] p-5">
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="text-[16px] font-[500] text-[#0a0a0a]">Recent Form Leads</h2>
                    <button
                      type="button"
                      onClick={() => {
                        setLeadTypeFilter('all');
                        setTab('leads');
                      }}
                      className="text-[13px] font-[500] text-[#0b5cd5] hover:underline cursor-pointer"
                    >
                      View all →
                    </button>
                  </div>
                  {leads.length === 0 ? (
                    <p className="text-[13.5px] text-[#6b7280] py-6 text-center">
                      No form leads captured yet.
                    </p>
                  ) : (
                    <div className="divide-y divide-[#e8eaed]">
                      {leads.slice(0, 5).map((l) => (
                        <div key={l.id} className="py-3 flex items-center justify-between gap-3 px-2">
                          <div className="min-w-0">
                            <div className="text-[13.5px] font-[500] text-[#0a0a0a] truncate">{l.name}</div>
                            <div className="text-[12px] text-[#4b5563] truncate">
                              {leadTypeLabels[l.type] || l.type} · {l.sourceLabel || l.postcode || l.company || l.sourcePage || 'Website'}
                            </div>
                          </div>
                          <span className="px-2.5 py-0.5 rounded-full bg-[#e7effb] text-[#0b5cd5] text-[11px] font-[500] shrink-0">
                            {l.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* VIEW: ORDERS */}
          {tab === 'orders' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div
                className={`${
                  selectedOrder ? 'lg:col-span-7' : 'lg:col-span-12'
                } bg-white border border-[#e8eaed] rounded-[14px] overflow-hidden`}
              >
                <div className="p-4 border-b border-[#e8eaed] flex flex-wrap items-center justify-between gap-3">
                  <span className="text-[13.5px] text-[#4b5563]">
                    Showing <strong>{filteredOrders.length}</strong> orders
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      downloadCsv(
                        'optimus-broadband-orders.csv',
                        [
                          'OrderRef',
                          'CreatedAt',
                          'CustomerName',
                          'Business',
                          'Phone',
                          'Email',
                          'Postcode',
                          'Address',
                          'AddressRef',
                          'DistrictCode',
                          'Tier',
                          'Term',
                          'InstallType',
                          'SupplierREF',
                          'MonthlyExVat',
                          'TodayIncVat',
                          'PaymentProvider',
                          'PaymentStatus',
                          'OrderStatus',
                        ],
                        orders.map((o) => [
                          o.orderRef,
                          o.createdAt,
                          o.customer?.fullName,
                          o.customer?.businessName,
                          o.customer?.phone,
                          o.customer?.email,
                          o.address?.postcode,
                          o.address?.fullAddress,
                          o.address?.addressReferenceNumber,
                          o.address?.districtCode,
                          o.selection?.tier,
                          o.selection?.term,
                          o.selection?.installType,
                          o.pricing?.supplierRef,
                          o.pricing?.monthlyExVat,
                          o.pricing?.todayTotalIncVat,
                          o.paymentProvider,
                          o.paymentStatus,
                          o.status,
                        ])
                      )
                    }
                    className="px-3.5 h-[36px] rounded-[6px] border border-[#e8eaed] hover:bg-[#f5f8fc] text-[13px] font-[500] cursor-pointer"
                  >
                    Export CSV
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-[13px]">
                    <thead className="bg-[#fafafa] border-b border-[#e8eaed] text-[#4b5563]">
                      <tr>
                        <th className="p-3 font-[500]">Order Ref</th>
                        <th className="p-3 font-[500]">Customer</th>
                        <th className="p-3 font-[500]">Package</th>
                        <th className="p-3 font-[500]">Supplier REF</th>
                        <th className="p-3 font-[500]">Today</th>
                        <th className="p-3 font-[500]">Payment</th>
                        <th className="p-3 font-[500]">Status</th>
                        <th className="p-3 font-[500] text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#e8eaed]">
                      {ordersPagination.pageItems.length === 0 ? (
                        <tr>
                          <td colSpan={8} className="p-8 text-center text-[#6b7280]">
                            No broadband orders found.
                          </td>
                        </tr>
                      ) : (
                        ordersPagination.pageItems.map((o) => (
                          <tr
                            key={o.orderRef}
                            onClick={() => {
                              setSelectedOrder(o);
                              setOrderStatusDraft(o.status);
                              setOrderNotesDraft(o.adminNotes || '');
                            }}
                            className={`cursor-pointer hover:bg-[#f5f8fc] ${
                              selectedOrder?.orderRef === o.orderRef ? 'bg-[#e7effb]/50' : ''
                            }`}
                          >
                            <td className="p-3 font-[500] text-[#0b5cd5] whitespace-nowrap">{o.orderRef}</td>
                            <td className="p-3">
                              <div className="font-[500] text-[#0a0a0a]">{o.customer?.fullName}</div>
                              <div className="text-[11.5px] text-[#6b7280]">{o.address?.postcode}</div>
                            </td>
                            <td className="p-3 whitespace-nowrap">
                              <div>{formatPackageTitle(o.selection?.tier)}</div>
                              <div className="text-[11.5px] text-[#6b7280]">
                                {o.selection?.term}m · {o.selection?.installType}
                              </div>
                            </td>
                            <td className="p-3 font-[500] text-[#0a0a0a]">{o.pricing?.supplierRef}</td>
                            <td className="p-3 font-[500]">{formatGBP(o.pricing?.todayTotalIncVat)}</td>
                            <td className="p-3">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[11px] font-[500] ${
                                  o.paymentStatus === 'paid' ||
                                  o.paymentStatus === 'paid_sandbox' ||
                                  o.paymentStatus === 'active_subscription'
                                    ? 'bg-emerald-50 text-emerald-700'
                                    : o.paymentStatus === 'failed' || o.paymentStatus === 'past_due'
                                    ? 'bg-red-50 text-red-700'
                                    : 'bg-amber-50 text-amber-800'
                                }`}
                              >
                                {o.paymentStatus}
                              </span>
                            </td>
                            <td className="p-3 text-[12px] font-[500]">{o.status}</td>
                            <td className="p-3 text-right" onClick={(e) => e.stopPropagation()}>
                              <button
                                type="button"
                                onClick={() => {
                                  if (selectedOrder?.orderRef === o.orderRef) setSelectedOrder(null);
                                  handleSoftDelete(
                                    `/api/admin/orders/${encodeURIComponent(o.orderRef)}`,
                                    'Order'
                                  );
                                }}
                                className="px-2.5 py-1 rounded border border-red-200 text-red-600 hover:bg-red-50 text-[12px] font-[500] cursor-pointer"
                              >
                                Delete
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
                <PaginationBar pagination={ordersPagination} onPageChange={setOrdersPage} />
              </div>

              {selectedOrder && (
                <div className="lg:col-span-5 bg-white border border-[#e8eaed] rounded-[14px] p-5 space-y-4">
                  <div className="flex items-center justify-between border-b border-[#e8eaed] pb-3">
                    <div>
                      <div className="text-[12px] text-[#6b7280]">Order Detail</div>
                      <div className="text-[18px] font-[500] text-[#0b5cd5]">{selectedOrder.orderRef}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedOrder(null)}
                      className="text-[13px] text-[#6b7280] hover:text-[#0a0a0a] cursor-pointer"
                    >
                      Close ✕
                    </button>
                  </div>

                  <div className="text-[13px] space-y-2">
                    <div>
                      <strong>Customer:</strong> {selectedOrder.customer?.fullName} (
                      {selectedOrder.customer?.businessName || 'No business name'})
                    </div>
                    <div>
                      <strong>Contact:</strong> {selectedOrder.customer?.phone} ·{' '}
                      {selectedOrder.customer?.email}
                    </div>
                    <div>
                      <strong>Address:</strong> {selectedOrder.address?.fullAddress}
                    </div>
                    <div className="p-3 rounded-[8px] bg-[#f5f8fc] border border-[#dbeafe] text-[12.5px] space-y-1">
                      <div>
                        <strong>Supplier REF (Internal):</strong> {selectedOrder.pricing?.supplierRef}
                      </div>
                      <div>
                        <strong>addressReferenceNumber:</strong>{' '}
                        {selectedOrder.address?.addressReferenceNumber || 'N/A'}
                      </div>
                      <div>
                        <strong>districtCode:</strong> {selectedOrder.address?.districtCode || 'N/A'}
                      </div>
                      <div>
                        <strong>availabilityReference:</strong>{' '}
                        {selectedOrder.checkContext?.availabilityReference || 'N/A'}
                      </div>
                      <div>
                        <strong>Install Type:</strong> {selectedOrder.selection?.installType} ·{' '}
                        {selectedOrder.selection?.installOption}
                      </div>
                      {selectedOrder.selection?.currentProvider && (
                        <div>
                          <strong>Current Provider:</strong> {selectedOrder.selection.currentProvider}
                          {selectedOrder.selection?.customerWants
                            ? ` (${selectedOrder.selection.customerWants})`
                            : ''}
                        </div>
                      )}
                      {selectedOrder.checkContext?.unmatchedDetail && (
                        <div>
                          <strong>Unmatched Check:</strong>{' '}
                          <span
                            className={
                              selectedOrder.checkContext.unmatchedStatus === 'UNMATCHED'
                                ? 'text-red-700 font-[500]'
                                : 'font-[500]'
                            }
                          >
                            {selectedOrder.checkContext.unmatchedDetail}
                          </span>
                        </div>
                      )}
                      <div>
                        <strong>Payment:</strong>{' '}
                        <span className="uppercase">{selectedOrder.paymentProvider}</span> ·{' '}
                        <span>{selectedOrder.paymentStatus}</span>
                      </div>
                      {selectedOrder.bacsMandate && (
                        <div className="p-2.5 rounded bg-white border border-[#dbeafe] space-y-0.5 mt-1">
                          <div>
                            <strong>Customer BACS Account:</strong>{' '}
                            {selectedOrder.bacsMandate.accountHolderName}
                            {selectedOrder.bacsMandate.bankName
                              ? ` (${selectedOrder.bacsMandate.bankName})`
                              : ''}
                          </div>
                          <div>
                            <strong>Sort Code:</strong> {selectedOrder.bacsMandate.sortCode} ·{' '}
                            <strong>Account No:</strong> {selectedOrder.bacsMandate.accountNumber}
                          </div>
                        </div>
                      )}
                      <div>
                        <strong>T&Cs Accepted:</strong> {selectedOrder.termsAcceptedAt}
                      </div>
                    </div>
                  </div>

                  {selectedOrder.paymentProvider === 'bacs' && selectedOrder.paymentStatus !== 'paid' && (
                    <button
                      type="button"
                      onClick={() => handleMarkBacsPaid(selectedOrder.orderRef)}
                      className="w-full h-[40px] rounded-[6px] bg-emerald-600 hover:bg-emerald-700 text-white font-[500] text-[13.5px] cursor-pointer transition-colors"
                    >
                      Mark BACS Payment Received & Notify Customer
                    </button>
                  )}

                  <div className="space-y-3 pt-2 border-t border-[#e8eaed]">
                    <div>
                      <label className="block text-[12px] font-[500] mb-1">Order Fulfilment Status</label>
                      <select
                        value={orderStatusDraft}
                        onChange={(e) => setOrderStatusDraft(e.target.value)}
                        className="w-full h-[38px] px-3 rounded-[6px] border border-[#d1d5db] text-[13.5px]"
                      >
                        <option value="pending_payment">pending_payment</option>
                        <option value="confirmed">confirmed</option>
                        <option value="submitted_to_supplier">submitted_to_supplier</option>
                        <option value="scheduled">scheduled</option>
                        <option value="active">active</option>
                        <option value="cancelled">cancelled</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[12px] font-[500] mb-1">
                        Admin Notes (Supplier Order ID, etc.)
                      </label>
                      <textarea
                        rows={3}
                        value={orderNotesDraft}
                        onChange={(e) => setOrderNotesDraft(e.target.value)}
                        className="w-full p-2.5 rounded-[6px] border border-[#d1d5db] text-[13px]"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleUpdateOrder}
                      className="w-full h-[40px] rounded-[6px] bg-[#0b5cd5] text-white font-[500] text-[13.5px] cursor-pointer"
                    >
                      Save Order Changes
                    </button>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => handleResendEmail(selectedOrder.orderRef, 'sales')}
                        className="h-[36px] rounded-[6px] border border-[#e8eaed] hover:bg-[#f5f8fc] text-[12.5px] font-[500] cursor-pointer"
                      >
                        Resend Sales Email
                      </button>
                      <button
                        type="button"
                        onClick={() => handleResendEmail(selectedOrder.orderRef, 'customer')}
                        className="h-[36px] rounded-[6px] border border-[#e8eaed] hover:bg-[#f5f8fc] text-[12.5px] font-[500] cursor-pointer"
                      >
                        Resend Customer Email
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const ref = selectedOrder.orderRef;
                        setSelectedOrder(null);
                        handleSoftDelete(`/api/admin/orders/${encodeURIComponent(ref)}`, 'Order');
                      }}
                      className="w-full h-[36px] rounded-[6px] border border-red-200 text-red-600 hover:bg-red-50 text-[12.5px] font-[500] cursor-pointer"
                    >
                      Move Order to Deleted Items
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* VIEW: FORM LEADS (All Website + Broadband Forms) */}
          {tab === 'leads' && (
            <div className="space-y-4">
              {/* Sub-navigation quick filter pills */}
              <div className="flex flex-wrap gap-2">
                {formLeadSubItems.map((sub) => {
                  const active = leadTypeFilter === sub.id;
                  return (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => {
                        setLeadTypeFilter(sub.id);
                        setLeadsPage(1);
                      }}
                      className={`px-3.5 py-1.5 rounded-full text-[12.5px] font-[500] border transition-colors cursor-pointer flex items-center gap-1.5 ${
                        active
                          ? 'bg-[#0b5cd5] text-white border-[#0b5cd5]'
                          : 'bg-white text-[#4b5563] border-[#e8eaed] hover:border-[#0b5cd5]/50 hover:text-[#0a0a0a]'
                      }`}
                    >
                      <span>{sub.label}</span>
                      <span
                        className={`px-1.5 py-0.2 rounded-full text-[11px] ${
                          active ? 'bg-white/20 text-white' : 'bg-[#f5f8fc] text-[#0b5cd5]'
                        }`}
                      >
                        {sub.count}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="bg-white border border-[#e8eaed] rounded-[14px] overflow-hidden">
                <div className="p-4 border-b border-[#e8eaed] flex flex-wrap justify-between items-center gap-2">
                  <div className="text-[14px] font-[500]">
                    {formLeadSubItems.find((s) => s.id === leadTypeFilter)?.label || 'All Form Leads'} ({filteredLeads.length})
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      downloadCsv(
                        `optimus-form-leads-${leadTypeFilter}.csv`,
                        ['ID', 'FormType', 'FormSource', 'Status', 'Name', 'Phone', 'Email', 'Company', 'SourcePage', 'Postcode', 'Address', 'CreatedAt'],
                        filteredLeads.map((l) => [
                          l.id,
                          leadTypeLabels[l.type] || l.type,
                          l.sourceLabel || '',
                          l.status,
                          l.name,
                          l.phone,
                          l.email,
                          l.company,
                          l.sourcePage || '',
                          l.postcode,
                          l.fullAddress,
                          l.createdAt,
                        ])
                      )
                    }
                    className="px-3.5 h-[36px] rounded-[6px] border border-[#e8eaed] hover:bg-[#f5f8fc] text-[13px] font-[500] cursor-pointer"
                  >
                    Export CSV
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-[13px]">
                    <thead className="bg-[#fafafa] border-b border-[#e8eaed] text-[#4b5563]">
                      <tr>
                        <th className="p-3 font-[500]">Date</th>
                        <th className="p-3 font-[500]">Form Type</th>
                        <th className="p-3 font-[500]">Contact</th>
                        <th className="p-3 font-[500]">Location / Source</th>
                        <th className="p-3 font-[500]">Mail Sent</th>
                        <th className="p-3 font-[500]">Status</th>
                        <th className="p-3 font-[500] text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#e8eaed]">
                      {leadsPagination.pageItems.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="p-8 text-center text-[#6b7280]">
                            No form leads found for this category.
                          </td>
                        </tr>
                      ) : (
                        leadsPagination.pageItems.map((l) => (
                          <tr key={l.id} className="hover:bg-[#fafafa]">
                            <td className="p-3 whitespace-nowrap text-[12px] text-[#6b7280]">
                              {new Date(l.createdAt).toLocaleString()}
                            </td>
                            <td className="p-3 whitespace-nowrap">
                              <span className="px-2.5 py-1 rounded-full bg-[#e7effb] text-[#0b5cd5] text-[11.5px] font-[500]">
                                {leadTypeLabels[l.type] || l.type}
                              </span>
                            </td>
                            <td className="p-3">
                              <div className="font-[500] text-[#0a0a0a]">{l.name || l.email || 'Website Visitor'}</div>
                              {(l.phone || l.email) && (
                                <div className="text-[12px] text-[#4b5563]">
                                  {[l.phone, l.email].filter(Boolean).join(' · ')}
                                </div>
                              )}
                              {l.company && <div className="text-[11.5px] text-[#6b7280]">{l.company}</div>}
                            </td>
                            <td className="p-3">
                              {l.postcode || l.fullAddress ? (
                                <>
                                  <div className="font-[500]">{l.postcode}</div>
                                  <div className="text-[12px] text-[#4b5563]">{l.fullAddress}</div>
                                </>
                              ) : null}
                              {l.sourceLabel && (
                                <div className="text-[12px] font-[500] text-[#081e45]">
                                  Form: {l.sourceLabel}
                                </div>
                              )}
                              <div className="text-[12px] text-[#4b5563]">
                                Page: {l.sourcePage || '/'}
                              </div>
                              {l.notes && (
                                <div className="text-[11.5px] text-[#6b7280] mt-0.5 italic">
                                  Note: {l.notes}
                                </div>
                              )}
                            </td>
                            <td className="p-3 whitespace-nowrap">
                              <span className={l.emailSent ? 'text-emerald-700 font-[500]' : 'text-red-700 font-[500]'}>
                                {l.emailSent ? '✓ Sent' : '✗ Failed'}
                              </span>
                            </td>
                            <td className="p-3">
                              <select
                                value={l.status}
                                onChange={(e) => handleLeadStatusChange(l.id, e.target.value)}
                                className="h-[32px] px-2 rounded border border-[#d1d5db] bg-white text-[12.5px]"
                              >
                                <option value="new">new</option>
                                <option value="contacted">contacted</option>
                                <option value="resolved">resolved</option>
                              </select>
                            </td>
                            <td className="p-3 text-right">
                              <button
                                type="button"
                                onClick={() =>
                                  handleSoftDelete(
                                    `/api/admin/leads/${encodeURIComponent(l.id)}`,
                                    'Lead'
                                  )
                                }
                                className="px-2.5 py-1 rounded border border-red-200 text-red-600 hover:bg-red-50 text-[12px] font-[500] cursor-pointer"
                              >
                                Delete
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
                <PaginationBar pagination={leadsPagination} onPageChange={setLeadsPage} />
              </div>
            </div>
          )}

          {/* VIEW: AVAILABILITY CHECKS & CACHE */}
          {tab === 'checks' && (
            <div className="bg-white border border-[#e8eaed] rounded-[14px] overflow-hidden">
              <div className="p-4 border-b border-[#e8eaed] flex flex-wrap justify-between items-center gap-3">
                <div className="text-[14px] font-[500]">
                  Logged Availability Checks ({filteredChecks.length})
                </div>
                <button
                  type="button"
                  onClick={handleClearCache}
                  className="px-3.5 h-[36px] rounded-[6px] border border-red-300 text-red-700 hover:bg-red-50 text-[13px] font-[500] cursor-pointer"
                >
                  Clear 24h Cache
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-[13px]">
                  <thead className="bg-[#fafafa] border-b border-[#e8eaed] text-[#4b5563]">
                    <tr>
                      <th className="p-3 font-[500]">Time</th>
                      <th className="p-3 font-[500]">Postcode</th>
                      <th className="p-3 font-[500]">Address & Key</th>
                      <th className="p-3 font-[500]">Qualifier</th>
                      <th className="p-3 font-[500]">Result</th>
                      <th className="p-3 font-[500]">Source</th>
                      <th className="p-3 font-[500]">IP</th>
                      <th className="p-3 font-[500] text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#e8eaed]">
                    {checksPagination.pageItems.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="p-8 text-center text-[#6b7280]">
                          No checks logged yet.
                        </td>
                      </tr>
                    ) : (
                      checksPagination.pageItems.map((c) => (
                        <tr key={c.id}>
                          <td className="p-3 whitespace-nowrap text-[12px] text-[#6b7280]">
                            {new Date(c.createdAt).toLocaleString()}
                          </td>
                          <td className="p-3 font-[500]">{c.postcode}</td>
                          <td className="p-3">
                            <div className="text-[12.5px]">{c.fullAddress || '—'}</div>
                            <div className="text-[11px] text-[#6b7280]">
                              Ref: {c.addressReferenceNumber || '—'} · Dist: {c.districtCode || '—'}
                            </div>
                          </td>
                          <td className="p-3">{c.qualifier || '—'}</td>
                          <td className="p-3">
                            <span className="px-2 py-0.5 rounded bg-[#f5f8fc] font-[500] text-[12px]">
                              {c.result} {c.technology ? `(${c.technology})` : ''}{' '}
                              {c.installType ? `· ${c.installType}` : ''}
                            </span>
                            {Array.isArray(c.otherTechnologies) && c.otherTechnologies.length > 0 && (
                              <div className="text-[11px] text-[#6b7280] mt-0.5">
                                Other: {c.otherTechnologies.map((o) => o.broadbandType || o).join(', ')}
                              </div>
                            )}
                            {c.remainingChecks != null && (
                              <div className="text-[11px] text-[#6b7280] mt-0.5">
                                Remaining checks: {c.remainingChecks}
                              </div>
                            )}
                          </td>
                          <td className="p-3 text-[12px]">
                            {c.source} {c.cached ? '(cached)' : ''}
                          </td>
                          <td className="p-3 text-[12px] text-[#6b7280]">{c.ip}</td>
                          <td className="p-3 text-right">
                            <button
                              type="button"
                              onClick={() =>
                                handleSoftDelete(
                                  `/api/admin/checks/${encodeURIComponent(c.id)}`,
                                  'Check'
                                )
                              }
                              className="px-2.5 py-1 rounded border border-red-200 text-red-600 hover:bg-red-50 text-[12px] font-[500] cursor-pointer"
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
              <PaginationBar pagination={checksPagination} onPageChange={setChecksPage} />
            </div>
          )}

          {/* VIEW: PRICING WORKBOOK */}
          {tab === 'pricing' && (
            <div className="bg-white border border-[#e8eaed] rounded-[14px] p-5 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-[18px] font-[500] text-[#0a0a0a]">
                    Optimus Website API Pricing Workbook (ex VAT)
                  </h2>
                  <p className="text-[13px] text-[#4b5563]">
                    Customer prices come strictly from this table. Supplier REF is internal and only included in sales emails.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleSavePricing}
                  className="px-5 h-[40px] rounded-[6px] bg-[#0b5cd5] text-white font-[500] text-[13.5px] cursor-pointer"
                >
                  Save Workbook
                </button>
              </div>

              {addonsDraft && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-[10px] bg-[#f5f8fc] border border-[#e8eaed]">
                  <div>
                    <label className="block text-[12px] font-[500] mb-1">
                      Default WiFi 7 Router Fallback (£ ex VAT)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={addonsDraft.wifiRouter?.priceExVat ?? 75}
                      onChange={(e) =>
                        setAddonsDraft({
                          ...addonsDraft,
                          wifiRouter: { ...addonsDraft.wifiRouter, priceExVat: e.target.value },
                        })
                      }
                      className="w-full h-[38px] px-3 rounded border border-[#d1d5db] bg-white text-[14px]"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] font-[500] mb-1">
                      5G Backup (£/mo ex VAT)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={addonsDraft.backup5g?.priceExVat ?? 35}
                      onChange={(e) =>
                        setAddonsDraft({
                          ...addonsDraft,
                          backup5g: { ...addonsDraft.backup5g, priceExVat: e.target.value },
                        })
                      }
                      className="w-full h-[38px] px-3 rounded border border-[#d1d5db] bg-white text-[14px]"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] font-[500] mb-1">
                      UK VAT Rate (e.g. 0.2 for 20%)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={settingsDraft?.vatRate ?? 0.2}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, vatRate: Number(e.target.value) })
                      }
                      className="w-full h-[38px] px-3 rounded border border-[#d1d5db] bg-white text-[14px]"
                    />
                  </div>
                </div>
              )}

              <div className="overflow-x-auto border border-[#e8eaed] rounded-[10px]">
                <table className="w-full text-left text-[13px]">
                  <thead className="bg-[#fafafa] border-b border-[#e8eaed]">
                    <tr>
                      <th className="p-2.5">Term (mo)</th>
                      <th className="p-2.5">Tier</th>
                      <th className="p-2.5">Supplier REF (Internal)</th>
                      <th className="p-2.5">MRC £/mo</th>
                      <th className="p-2.5">NRC New Install £</th>
                      <th className="p-2.5">NRC Migrate £</th>
                      <th className="p-2.5">Kit / Router £</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#e8eaed]">
                    {pricingPagination.pageItems.map((row, localIdx) => {
                      const idx = pricingPagination.startIndex + localIdx;
                      return (
                      <tr key={row.id}>
                        <td className="p-2 font-[500]">{row.term}</td>
                        <td className="p-2 font-[500]">{row.tier}</td>
                        <td className="p-2">
                          <input
                            type="text"
                            value={row.supplierRef}
                            onChange={(e) => {
                              const next = [...pricingDraft];
                              next[idx] = { ...row, supplierRef: e.target.value };
                              setPricingDraft(next);
                            }}
                            className="h-[34px] px-2 rounded border border-[#d1d5db] w-28"
                          />
                        </td>
                        <td className="p-2">
                          <input
                            type="number"
                            step="0.01"
                            value={row.mrc}
                            onChange={(e) => {
                              const next = [...pricingDraft];
                              next[idx] = { ...row, mrc: e.target.value };
                              setPricingDraft(next);
                            }}
                            className="h-[34px] px-2 rounded border border-[#d1d5db] w-24"
                          />
                        </td>
                        <td className="p-2">
                          <input
                            type="number"
                            step="0.01"
                            value={row.nrcNew}
                            onChange={(e) => {
                              const next = [...pricingDraft];
                              next[idx] = { ...row, nrcNew: e.target.value };
                              setPricingDraft(next);
                            }}
                            className="h-[34px] px-2 rounded border border-[#d1d5db] w-24"
                          />
                        </td>
                        <td className="p-2">
                          <input
                            type="number"
                            step="0.01"
                            value={row.nrcMigrate}
                            onChange={(e) => {
                              const next = [...pricingDraft];
                              next[idx] = { ...row, nrcMigrate: e.target.value };
                              setPricingDraft(next);
                            }}
                            className="h-[34px] px-2 rounded border border-[#d1d5db] w-24"
                          />
                        </td>
                        <td className="p-2">
                          <input
                            type="number"
                            step="0.01"
                            value={row.kitNrc ?? 75}
                            onChange={(e) => {
                              const next = [...pricingDraft];
                              next[idx] = { ...row, kitNrc: e.target.value };
                              setPricingDraft(next);
                            }}
                            className="h-[34px] px-2 rounded border border-[#d1d5db] w-24"
                          />
                        </td>
                      </tr>
                      );
                    })}
                  </tbody>
                </table>
                <PaginationBar pagination={pricingPagination} onPageChange={setPricingPage} />
              </div>
            </div>
          )}

          {/* VIEW: INTEGRATIONS & SETTINGS */}
          {tab === 'settings' && settingsDraft && (
            <div className="bg-white border border-[#e8eaed] rounded-[14px] p-5 sm:p-6 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e8eaed] pb-4">
                <div>
                  <h2 className="text-[18px] font-[500]">API, Payment, Security & Affiliate Settings</h2>
                  <p className="text-[13px] text-[#4b5563]">
                    Secret tokens (Elite Basic Auth, Stripe, PayPal) are stored in server env (`data/secrets.env`), never in git.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleSaveSettings}
                  className="px-5 h-[40px] rounded-[6px] bg-[#0b5cd5] text-white font-[500] text-[13.5px] cursor-pointer"
                >
                  Save Settings
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3 p-4 rounded-[12px] bg-[#fafafa] border border-[#e8eaed]">
                  <h3 className="font-[500] text-[15px]">Supplier Availability API</h3>
                  <div>
                    <label className="block text-[12px] font-[500] mb-1">Active Supplier Mode</label>
                    <select
                      value={settingsDraft.supplierMode}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, supplierMode: e.target.value })
                      }
                      className="w-full h-[40px] px-3 rounded border border-[#d1d5db] bg-white text-[14px]"
                    >
                      <option value="sample">Elite 1.2.4 Captured Samples (Test Postcodes)</option>
                      <option value="elite">Elite Customer API (Live 1.2.4)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[12px] font-[500] mb-1">Elite Base URL</label>
                    <input
                      type="text"
                      value={settingsDraft.eliteBaseUrl || ''}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, eliteBaseUrl: e.target.value })
                      }
                      className="w-full h-[38px] px-3 rounded border border-[#d1d5db] bg-white text-[13.5px]"
                    />
                  </div>
                  <div className="p-3 rounded-[8px] bg-[#f5f8fc] border border-[#dbeafe] text-[12px] text-[#1f2328] space-y-1">
                    <div>
                      <strong>Elite-Api-Version:</strong> <code>1.2.4</code> (auto-sent) ·{' '}
                      <strong>TLS:</strong> Let&apos;s Encrypt intermediate chain pinned
                    </div>
                    <div>
                      <strong>Whitelist IPv4:</strong> <code>{data?.outboundIp || '72.62.192.224'}</code> ·{' '}
                      <strong>Elite Quota:</strong>{' '}
                      <code>
                        {data?.eliteQuota?.remaining != null
                          ? `${data.eliteQuota.remaining} / ${data.eliteQuota.periodTotal || 1000}`
                          : 'Pending first live check'}
                      </code>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="password"
                      placeholder={
                        data?.secretStatus?.eliteConfigured
                          ? 'API User Token (configured)'
                          : 'Elite API User Token'
                      }
                      value={secretsDraft.ELITE_API_USER}
                      onChange={(e) =>
                        setSecretsDraft({ ...secretsDraft, ELITE_API_USER: e.target.value })
                      }
                      className="h-[38px] px-3 rounded border border-[#d1d5db] bg-white text-[13px]"
                    />
                    <input
                      type="password"
                      placeholder={
                        data?.secretStatus?.eliteConfigured
                          ? 'API Pass Token (configured)'
                          : 'Elite API Pass Token'
                      }
                      value={secretsDraft.ELITE_API_PASS}
                      onChange={(e) =>
                        setSecretsDraft({ ...secretsDraft, ELITE_API_PASS: e.target.value })
                      }
                      className="h-[38px] px-3 rounded border border-[#d1d5db] bg-white text-[13px]"
                    />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={handleSaveSecrets}
                      className="px-3.5 h-[36px] rounded-[6px] bg-[#0a0a0a] text-white text-[12.5px] font-[500] cursor-pointer"
                    >
                      Save API Tokens
                    </button>
                    <button
                      type="button"
                      onClick={handleTestEliteDatetime}
                      className="px-3.5 h-[36px] rounded-[6px] border border-[#0b5cd5] text-[#0b5cd5] text-[12.5px] font-[500] cursor-pointer"
                    >
                      Test Elite /tools/datetime
                    </button>
                    <button
                      type="button"
                      onClick={handleTestSupplier}
                      className="px-3.5 h-[36px] rounded-[6px] border border-[#e8eaed] bg-white text-[#1f2328] text-[12.5px] font-[500] cursor-pointer"
                    >
                      Test Active Supplier (CW12 2NX)
                    </button>
                  </div>
                  {testResult && (
                    <pre className="p-3 rounded bg-white border border-[#e8eaed] text-[11.5px] overflow-x-auto">
                      {JSON.stringify(testResult, null, 2)}
                    </pre>
                  )}
                </div>

                <div className="space-y-3 p-4 rounded-[12px] bg-[#fafafa] border border-[#e8eaed]">
                  <h3 className="font-[500] text-[15px]">Payments & Sales Notifications</h3>
                  <div>
                    <label className="block text-[12px] font-[500] mb-1">Payment Checkout Mode</label>
                    <select
                      value={settingsDraft.paymentMode}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, paymentMode: e.target.value })
                      }
                      className="w-full h-[40px] px-3 rounded border border-[#d1d5db] bg-white text-[14px]"
                    >
                      <option value="test">Test / Sandbox Hosted Checkout</option>
                      <option value="live">Live Stripe & PayPal Checkout</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[12px] font-[500] mb-1">
                      Sales Team Notification Email
                    </label>
                    <input
                      type="email"
                      value={settingsDraft.salesEmail || ''}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, salesEmail: e.target.value })
                      }
                      className="w-full h-[38px] px-3 rounded border border-[#d1d5db] bg-white text-[13.5px]"
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block text-[11.5px] font-[500] mb-1">Checks/hr</label>
                      <input
                        type="number"
                        value={settingsDraft.rateLimit?.maxPerHour ?? 10}
                        onChange={(e) =>
                          setSettingsDraft({
                            ...settingsDraft,
                            rateLimit: {
                              ...settingsDraft.rateLimit,
                              maxPerHour: Number(e.target.value),
                            },
                          })
                        }
                        className="w-full h-[36px] px-2 rounded border border-[#d1d5db] bg-white text-[13px]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11.5px] font-[500] mb-1">Checks/day</label>
                      <input
                        type="number"
                        value={settingsDraft.rateLimit?.maxPerDay ?? 30}
                        onChange={(e) =>
                          setSettingsDraft({
                            ...settingsDraft,
                            rateLimit: {
                              ...settingsDraft.rateLimit,
                              maxPerDay: Number(e.target.value),
                            },
                          })
                        }
                        className="w-full h-[36px] px-2 rounded border border-[#d1d5db] bg-white text-[13px]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11.5px] font-[500] mb-1">Cache (hrs)</label>
                      <input
                        type="number"
                        value={settingsDraft.rateLimit?.cacheTtlHours ?? 24}
                        onChange={(e) =>
                          setSettingsDraft({
                            ...settingsDraft,
                            rateLimit: {
                              ...settingsDraft.rateLimit,
                              cacheTtlHours: Number(e.target.value),
                            },
                          })
                        }
                        className="w-full h-[36px] px-2 rounded border border-[#d1d5db] bg-white text-[13px]"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-3 p-4 rounded-[12px] bg-[#fafafa] border border-[#e8eaed]">
                  <h3 className="font-[500] text-[15px]">Direct BACS Bank Transfer Details</h3>
                  <label className="flex items-center gap-2 text-[13px] font-[500]">
                    <input
                      type="checkbox"
                      checked={settingsDraft.bacs?.enabled !== false}
                      onChange={(e) =>
                        setSettingsDraft({
                          ...settingsDraft,
                          bacs: { ...(settingsDraft.bacs || {}), enabled: e.target.checked },
                        })
                      }
                      className="w-4 h-4 accent-[#0b5cd5]"
                    />
                    Enable Bank Transfer (BACS) option at broadband checkout
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11.5px] font-[500] mb-1">Account Name</label>
                      <input
                        type="text"
                        placeholder="Optimus Networks Ltd"
                        value={settingsDraft.bacs?.accountName || ''}
                        onChange={(e) =>
                          setSettingsDraft({
                            ...settingsDraft,
                            bacs: { ...(settingsDraft.bacs || {}), accountName: e.target.value },
                          })
                        }
                        className="w-full h-[36px] px-2.5 rounded border border-[#d1d5db] bg-white text-[13px]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11.5px] font-[500] mb-1">Bank Name</label>
                      <input
                        type="text"
                        placeholder="e.g. Barclays / HSBC / Lloyds"
                        value={settingsDraft.bacs?.bankName || ''}
                        onChange={(e) =>
                          setSettingsDraft({
                            ...settingsDraft,
                            bacs: { ...(settingsDraft.bacs || {}), bankName: e.target.value },
                          })
                        }
                        className="w-full h-[36px] px-2.5 rounded border border-[#d1d5db] bg-white text-[13px]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11.5px] font-[500] mb-1">Sort Code</label>
                      <input
                        type="text"
                        placeholder="e.g. 20-00-00"
                        value={settingsDraft.bacs?.sortCode || ''}
                        onChange={(e) =>
                          setSettingsDraft({
                            ...settingsDraft,
                            bacs: { ...(settingsDraft.bacs || {}), sortCode: e.target.value },
                          })
                        }
                        className="w-full h-[36px] px-2.5 rounded border border-[#d1d5db] bg-white text-[13px]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11.5px] font-[500] mb-1">Account Number</label>
                      <input
                        type="text"
                        placeholder="e.g. 12345678"
                        value={settingsDraft.bacs?.accountNumber || ''}
                        onChange={(e) =>
                          setSettingsDraft({
                            ...settingsDraft,
                            bacs: { ...(settingsDraft.bacs || {}), accountNumber: e.target.value },
                          })
                        }
                        className="w-full h-[36px] px-2.5 rounded border border-[#d1d5db] bg-white text-[13px]"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11.5px] font-[500] mb-1">
                      BACS Payment Instructions (Shown on confirmation & email)
                    </label>
                    <textarea
                      rows={2}
                      value={settingsDraft.bacs?.instructions || ''}
                      onChange={(e) =>
                        setSettingsDraft({
                          ...settingsDraft,
                          bacs: { ...(settingsDraft.bacs || {}), instructions: e.target.value },
                        })
                      }
                      className="w-full p-2.5 rounded border border-[#d1d5db] bg-white text-[13px]"
                    />
                  </div>
                </div>

                <div className="space-y-3 p-4 rounded-[12px] bg-[#fafafa] border border-[#e8eaed]">
                  <h3 className="font-[500] text-[15px]">Bot Protection (Invisible CAPTCHA)</h3>
                  <select
                    value={settingsDraft.captcha?.provider || 'none'}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        captcha: { ...settingsDraft.captcha, provider: e.target.value },
                      })
                    }
                    className="w-full h-[40px] px-3 rounded border border-[#d1d5db] bg-white text-[14px]"
                  >
                    <option value="none">Honeypot + Rate Limiting only</option>
                    <option value="turnstile">Cloudflare Turnstile (Invisible)</option>
                    <option value="recaptcha_v3">Google reCAPTCHA v3</option>
                  </select>
                  <input
                    type="text"
                    placeholder="CAPTCHA Public Site Key"
                    value={settingsDraft.captcha?.siteKey || ''}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        captcha: { ...settingsDraft.captcha, siteKey: e.target.value },
                      })
                    }
                    className="w-full h-[38px] px-3 rounded border border-[#d1d5db] bg-white text-[13.5px]"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <input
                      type="password"
                      placeholder={
                        data?.secretStatus?.captchaSecretConfigured
                          ? 'Turnstile Secret (configured)'
                          : 'Turnstile Secret Key'
                      }
                      value={secretsDraft.TURNSTILE_SECRET_KEY}
                      onChange={(e) =>
                        setSecretsDraft({ ...secretsDraft, TURNSTILE_SECRET_KEY: e.target.value })
                      }
                      className="sm:col-span-2 h-[38px] px-3 rounded border border-[#d1d5db] bg-white text-[13px]"
                    />
                    <button
                      type="button"
                      onClick={handleSaveSecrets}
                      className="h-[38px] px-3 rounded-[6px] bg-[#0a0a0a] text-white text-[12.5px] font-[500] cursor-pointer"
                    >
                      Save Secret
                    </button>
                  </div>
                </div>

                <div className="space-y-3 p-4 rounded-[12px] bg-[#fafafa] border border-[#e8eaed]">
                  <h3 className="font-[500] text-[15px]">Awin Affiliate Tracking</h3>
                  <label className="flex items-center gap-2 text-[13.5px]">
                    <input
                      type="checkbox"
                      checked={Boolean(settingsDraft.awin?.enabled)}
                      onChange={(e) =>
                        setSettingsDraft({
                          ...settingsDraft,
                          awin: { ...settingsDraft.awin, enabled: e.target.checked },
                        })
                      }
                    />
                    <span>Enable Awin MasterTag & Confirmation Conversion Tag</span>
                  </label>
                  <input
                    type="text"
                    placeholder="Awin Merchant ID (e.g. 12345)"
                    value={settingsDraft.awin?.merchantId || ''}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        awin: { ...settingsDraft.awin, merchantId: e.target.value },
                      })
                    }
                    className="w-full h-[38px] px-3 rounded border border-[#d1d5db] bg-white text-[13.5px]"
                  />
                </div>
              </div>
            </div>
          )}

          {/* VIEW: EMAIL & WEBHOOK LOGS */}
          {tab === 'logs' && (
            <div className="space-y-6">
              <div className="bg-white border border-[#e8eaed] rounded-[14px] overflow-hidden">
                <div className="p-4 border-b border-[#e8eaed] font-[500] text-[14px]">
                  Automated Email Logs (Sales & Customer)
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-[13px]">
                    <thead className="bg-[#fafafa] border-b border-[#e8eaed]">
                      <tr>
                        <th className="p-3">Time</th>
                        <th className="p-3">Kind</th>
                        <th className="p-3">To</th>
                        <th className="p-3">Subject</th>
                        <th className="p-3">Status</th>
                        <th className="p-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#e8eaed]">
                      {emailLogsPagination.pageItems.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="p-6 text-center text-[#6b7280]">
                            No emails logged yet.
                          </td>
                        </tr>
                      ) : (
                        emailLogsPagination.pageItems.map((e) => (
                          <tr key={e.id}>
                            <td className="p-3 text-[12px] text-[#6b7280] whitespace-nowrap">
                              {new Date(e.createdAt).toLocaleString()}
                            </td>
                            <td className="p-3 font-[500]">{e.kind}</td>
                            <td className="p-3">{e.to}</td>
                            <td className="p-3">{e.subject}</td>
                            <td className="p-3">
                              <span
                                className={
                                  e.ok ? 'text-emerald-700 font-[500]' : 'text-red-700 font-[500]'
                                }
                              >
                                {e.ok ? `Sent (${e.statusCode})` : `Failed (${e.statusCode})`}
                              </span>
                            </td>
                            <td className="p-3 text-right">
                              <button
                                type="button"
                                onClick={() =>
                                  handleSoftDelete(
                                    `/api/admin/logs/email/${encodeURIComponent(e.id)}`,
                                    'Email log'
                                  )
                                }
                                className="px-2.5 py-1 rounded border border-red-200 text-red-600 hover:bg-red-50 text-[12px] font-[500] cursor-pointer"
                              >
                                Delete
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
                <PaginationBar pagination={emailLogsPagination} onPageChange={setEmailLogsPage} />
              </div>

              <div className="bg-white border border-[#e8eaed] rounded-[14px] overflow-hidden">
                <div className="p-4 border-b border-[#e8eaed] font-[500] text-[14px]">
                  Payment Webhook Events (Stripe & PayPal)
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-[13px]">
                    <thead className="bg-[#fafafa] border-b border-[#e8eaed]">
                      <tr>
                        <th className="p-3">Time</th>
                        <th className="p-3">Provider</th>
                        <th className="p-3">Event Type</th>
                        <th className="p-3">Order Ref</th>
                        <th className="p-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#e8eaed]">
                      {webhookLogsPagination.pageItems.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="p-6 text-center text-[#6b7280]">
                            No webhook events received yet.
                          </td>
                        </tr>
                      ) : (
                        webhookLogsPagination.pageItems.map((w) => (
                          <tr key={w.id}>
                            <td className="p-3 text-[12px] text-[#6b7280]">
                              {new Date(w.createdAt).toLocaleString()}
                            </td>
                            <td className="p-3 font-[500] uppercase">{w.provider}</td>
                            <td className="p-3">{w.eventType}</td>
                            <td className="p-3">{w.orderRef || '—'}</td>
                            <td className="p-3 text-right">
                              <button
                                type="button"
                                onClick={() =>
                                  handleSoftDelete(
                                    `/api/admin/logs/webhook/${encodeURIComponent(w.id)}`,
                                    'Webhook log'
                                  )
                                }
                                className="px-2.5 py-1 rounded border border-red-200 text-red-600 hover:bg-red-50 text-[12px] font-[500] cursor-pointer"
                              >
                                Delete
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
                <PaginationBar pagination={webhookLogsPagination} onPageChange={setWebhookLogsPage} />
              </div>
            </div>
          )}

          {/* VIEW: DELETED ITEMS (TRASH - RESTORE & PERMANENT DELETE) */}
          {tab === 'trash' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-2">
                  {[
                    { id: 'all', label: 'All Deleted', count: trashItems.length },
                    { id: 'order', label: 'Orders', count: trashItems.filter((t) => t.resourceType === 'order').length },
                    { id: 'lead', label: 'Form Leads', count: trashItems.filter((t) => t.resourceType === 'lead').length },
                    { id: 'check', label: 'Checks', count: trashItems.filter((t) => t.resourceType === 'check').length },
                    { id: 'email_log', label: 'Email Logs', count: trashItems.filter((t) => t.resourceType === 'email_log').length },
                    { id: 'webhook_log', label: 'Webhook Logs', count: trashItems.filter((t) => t.resourceType === 'webhook_log').length },
                  ].map((f) => {
                    const active = trashFilter === f.id;
                    return (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => {
                          setTrashFilter(f.id);
                          setTrashPage(1);
                        }}
                        className={`px-3.5 py-1.5 rounded-full text-[12.5px] font-[500] border transition-colors cursor-pointer flex items-center gap-1.5 ${
                          active
                            ? 'bg-[#0b5cd5] text-white border-[#0b5cd5]'
                            : 'bg-white text-[#4b5563] border-[#e8eaed] hover:border-[#0b5cd5]/50 hover:text-[#0a0a0a]'
                        }`}
                      >
                        <span>{f.label}</span>
                        <span
                          className={`px-1.5 py-0.2 rounded-full text-[11px] ${
                            active ? 'bg-white/20 text-white' : 'bg-[#f5f8fc] text-[#0b5cd5]'
                          }`}
                        >
                          {f.count}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {filteredTrash.length > 0 && (
                  <button
                    type="button"
                    onClick={handleEmptyTrash}
                    className="px-4 h-[36px] rounded-[6px] bg-red-600 hover:bg-red-700 text-white text-[13px] font-[500] cursor-pointer"
                  >
                    Permanent Delete All ({filteredTrash.length})
                  </button>
                )}
              </div>

              <div className="bg-white border border-[#e8eaed] rounded-[14px] overflow-hidden">
                <div className="p-4 border-b border-[#e8eaed] flex items-center justify-between">
                  <div className="text-[14px] font-[500] text-[#0a0a0a]">
                    Deleted Items ({filteredTrash.length})
                  </div>
                  <span className="text-[12px] text-[#6b7280]">
                    Restore items back to their section or permanently delete them.
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-[13px]">
                    <thead className="bg-[#fafafa] border-b border-[#e8eaed] text-[#4b5563]">
                      <tr>
                        <th className="p-3 font-[500]">Deleted At</th>
                        <th className="p-3 font-[500]">Category</th>
                        <th className="p-3 font-[500]">Item</th>
                        <th className="p-3 font-[500]">Details</th>
                        <th className="p-3 font-[500] text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#e8eaed]">
                      {trashPagination.pageItems.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="p-8 text-center text-[#6b7280]">
                            No deleted items here.
                          </td>
                        </tr>
                      ) : (
                        trashPagination.pageItems.map((t) => {
                          const typeLabels = {
                            order: 'Order',
                            lead: 'Form Lead',
                            check: 'Availability Check',
                            email_log: 'Email Log',
                            webhook_log: 'Webhook Log',
                          };
                          return (
                            <tr key={t.trashId} className="hover:bg-[#fafafa]">
                              <td className="p-3 whitespace-nowrap text-[12px] text-[#6b7280]">
                                {new Date(t.deletedAt).toLocaleString()}
                              </td>
                              <td className="p-3 whitespace-nowrap">
                                <span className="px-2.5 py-0.5 rounded-full bg-[#f5f8fc] text-[#0b5cd5] text-[11.5px] font-[500]">
                                  {typeLabels[t.resourceType] || t.resourceType}
                                </span>
                              </td>
                              <td className="p-3 font-[500] text-[#0a0a0a]">{t.title}</td>
                              <td className="p-3 text-[12.5px] text-[#4b5563]">{t.summary || '—'}</td>
                              <td className="p-3 text-right whitespace-nowrap space-x-2">
                                <button
                                  type="button"
                                  onClick={() => handleRestoreTrash(t.trashId)}
                                  className="px-3 py-1 rounded border border-[#0b5cd5] text-[#0b5cd5] hover:bg-[#e7effb]/60 text-[12px] font-[500] cursor-pointer"
                                >
                                  Restore
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handlePermanentDeleteTrash(t.trashId)}
                                  className="px-3 py-1 rounded bg-red-600 hover:bg-red-700 text-white text-[12px] font-[500] cursor-pointer"
                                >
                                  Permanent Delete
                                </button>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
                <PaginationBar pagination={trashPagination} onPageChange={setTrashPage} />
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
