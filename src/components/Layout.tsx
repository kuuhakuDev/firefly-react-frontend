import React from 'react';
import { Home, ArrowLeftRight, Wallet, Settings, LogOut, Menu } from 'lucide-react';
import { useConfig } from '@/context/ConfigContext';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';

interface NavItemProps {
  icon: React.ElementType;
  label: string;
  isActive?: boolean;
  onClick: () => void;
}

const NavItem = ({ icon: Icon, label, isActive, onClick }: NavItemProps) => (
  <button
    onClick={onClick}
    className={`flex flex-col md:flex-row items-center gap-2 p-3 rounded-lg transition-colors w-full ${
      isActive 
        ? 'text-primary bg-primary/10 font-medium' 
        : 'text-muted-foreground hover:text-primary hover:bg-primary/5'
    }`}
  >
    <Icon size={20} />
    <span className="text-[10px] md:text-sm">{label}</span>
  </button>
);

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  onTabChange: (id: string) => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, activeTab, onTabChange }) => {
  const { clearConfig } = useConfig();

  const navItems = [
    { id: 'dashboard', label: 'Inicio', icon: Home },
    { id: 'transactions', label: 'Transacciones', icon: ArrowLeftRight },
    { id: 'accounts', label: 'Cuentas', icon: Wallet },
  ];

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-slate-50">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex flex-col w-64 bg-white border-r border-slate-200 p-4">
        <div className="mb-8 px-2">
          <h2 className="text-xl font-bold text-primary flex items-center gap-2">
            <Wallet className="h-6 w-6" />
            Finanzas PWA
          </h2>
        </div>
        
        <nav className="flex-1 space-y-1">
          {navItems.map((item) => (
            <NavItem
              key={item.id}
              icon={item.icon}
              label={item.label}
              isActive={activeTab === item.id}
              onClick={() => onTabChange(item.id)}
            />
          ))}
        </nav>

        <div className="mt-auto pt-4 border-t border-slate-100">
          <Button 
            variant="ghost" 
            className="w-full justify-start gap-2 text-muted-foreground hover:text-destructive"
            onClick={clearConfig}
          >
            <LogOut size={20} />
            Desconectar
          </Button>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="md:hidden flex items-center justify-between p-4 bg-white border-b border-slate-200 sticky top-0 z-10">
        <h2 className="text-lg font-bold text-primary flex items-center gap-2">
          <Wallet className="h-5 w-5" />
          Finanzas
        </h2>
        <Button variant="ghost" size="icon" onClick={clearConfig}>
          <LogOut size={20} className="text-muted-foreground" />
        </Button>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto pb-20 md:pb-0">
        <div className="max-w-5xl mx-auto">
          {children}
        </div>
      </main>

      {/* Bottom Nav - Mobile */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 flex justify-around p-2 z-10">
        {navItems.map((item) => (
          <NavItem
            key={item.id}
            icon={item.icon}
            label={item.label}
            isActive={activeTab === item.id}
            onClick={() => onTabChange(item.id)}
          />
        ))}
      </nav>
    </div>
  );
};
