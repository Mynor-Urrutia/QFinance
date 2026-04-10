import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import {
  Wallet,
  TrendingUp,
  CreditCard,
  Target,
  ShoppingBag,
  Bell,
  LogOut,
  Menu,
  X,
  Landmark,
  Building2,
  Clock,
  User,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { useState } from 'react';

const navItems = [
  { icon: Wallet, label: 'Dashboard', path: '/dashboard' },
  { icon: TrendingUp, label: 'Transacciones', path: '/transactions' },
  { icon: Landmark, label: 'Cuentas', path: '/accounts' },
  { icon: Building2, label: 'Activos', path: '/bienes' },
  { icon: CreditCard, label: 'Deudas', path: '/debts' },
  { icon: Clock, label: 'Gastos Fijos', path: '/fixed-expenses' },
  { icon: Target, label: 'Metas', path: '/goals' },
  { icon: ShoppingBag, label: 'Evaluar Compra', path: '/evaluate' },
  { icon: Bell, label: 'Notificaciones', path: '/notifications' },
];

export function MainLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const displayName = user?.first_name || user?.email?.split('@')[0];

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col">

      {/* Desktop Navbar */}
      <header className="hidden md:flex items-center justify-between bg-slate-900 border-b border-slate-800 px-6 py-3 flex-shrink-0">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-emerald-500/10 border border-emerald-500/20 rounded-lg">
            <Wallet className="h-5 w-5 text-emerald-400" />
          </div>
          <span className="font-bold text-lg text-white">Finanzas</span>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-sm text-slate-300">
            <div className="p-1.5 bg-slate-800 rounded-full">
              <User className="h-4 w-4 text-slate-400" />
            </div>
            <div className="text-right">
              <p className="font-medium leading-none">{displayName}</p>
              <p className="text-xs text-slate-500 mt-0.5">{user?.email}</p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleLogout}
            className="text-slate-400 hover:text-red-400 hover:bg-red-950/40"
          >
            <LogOut className="h-4 w-4 mr-2" />
            Salir
          </Button>
        </div>
      </header>

      <div className="flex flex-1 min-h-0">
        {/* Sidebar - Desktop */}
        <aside
          className={`hidden md:flex flex-col bg-gradient-to-b from-slate-900 to-slate-950 border-r border-slate-800 transition-all duration-300 flex-shrink-0 ${
            collapsed ? 'w-20' : 'w-64'
          }`}
        >
          {/* Collapse Toggle */}
          <div className="border-b border-slate-800">
            <button
              onClick={() => setCollapsed(!collapsed)}
              className={`w-full flex items-center gap-2.5 px-3 py-3 text-slate-400 hover:text-slate-100 hover:bg-slate-800/60 transition-all duration-150 group ${
                collapsed ? 'justify-center' : ''
              }`}
              title={collapsed ? 'Expandir menú' : 'Colapsar menú'}
            >
              {collapsed ? (
                <PanelLeftOpen className="h-5 w-5 flex-shrink-0 text-slate-500 group-hover:text-emerald-400 transition-colors" />
              ) : (
                <>
                  <PanelLeftClose className="h-5 w-5 flex-shrink-0 text-slate-500 group-hover:text-emerald-400 transition-colors" />
                  <span className="text-sm font-medium">Colapsar menú</span>
                </>
              )}
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 py-4 px-2 space-y-1 overflow-y-auto">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path ||
                (item.path !== '/dashboard' && location.pathname.startsWith(item.path));
              return (
                <button
                  key={item.path}
                  onClick={() => navigate(item.path)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-150 ${
                    isActive
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                      : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-100 border border-transparent'
                  }`}
                  title={collapsed ? item.label : undefined}
                >
                  <item.icon className="h-5 w-5 flex-shrink-0" />
                  {!collapsed && <span className="font-medium">{item.label}</span>}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Sidebar - Mobile Overlay */}
        {mobileOpen && (
          <div
            className="fixed inset-0 bg-black/70 z-40 md:hidden"
            onClick={() => setMobileOpen(false)}
          />
        )}

        {/* Sidebar - Mobile */}
        <aside
          className={`fixed inset-y-0 left-0 z-50 bg-slate-900 w-72 transform transition-transform duration-300 md:hidden ${
            mobileOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="flex items-center justify-between p-4 border-b border-slate-800">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-emerald-500/10 border border-emerald-500/20 rounded-lg">
                <Wallet className="h-6 w-6 text-emerald-400" />
              </div>
              <span className="font-bold text-xl text-white">Finanzas</span>
            </div>
            <button
              onClick={() => setMobileOpen(false)}
              className="p-2 text-slate-500 hover:text-slate-300"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          <nav className="py-4 px-2 space-y-1">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path ||
                (item.path !== '/dashboard' && location.pathname.startsWith(item.path));
              return (
                <button
                  key={item.path}
                  onClick={() => {
                    navigate(item.path);
                    setMobileOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-150 ${
                    isActive
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                      : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-100 border border-transparent'
                  }`}
                >
                  <item.icon className="h-5 w-5" />
                  <span className="font-medium">{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-slate-800">
            <div className="text-sm text-slate-300 mb-3">
              <p className="font-medium">{displayName}</p>
              <p className="text-xs text-slate-500">{user?.email}</p>
            </div>
            <Button
              variant="outline"
              className="w-full justify-start text-red-400 border-red-900 hover:bg-red-950/40"
              onClick={handleLogout}
            >
              <LogOut className="h-4 w-4 mr-2" />
              Cerrar sesión
            </Button>
          </div>
        </aside>

        {/* Main Content */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Mobile Header */}
          <header className="md:hidden bg-slate-900 border-b border-slate-800 px-4 py-3 flex items-center gap-4">
            <button
              onClick={() => setMobileOpen(true)}
              className="p-2 -ml-2 text-slate-400 hover:text-slate-100"
            >
              <Menu className="h-6 w-6" />
            </button>
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-emerald-500/10 border border-emerald-500/20 rounded-lg">
                <Wallet className="h-5 w-5 text-emerald-400" />
              </div>
              <span className="font-bold text-lg text-white">Finanzas</span>
            </div>
          </header>

          {/* Page Content */}
          <main className="flex-1 p-4 md:p-6 overflow-y-auto">
            <div className="w-full">
              <Outlet />
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
