import { useState } from 'react';
import { ConfigProvider, useConfig } from './context/ConfigContext';
import { Onboarding } from './components/Onboarding';
import { Layout } from './components/Layout';
import { AccountsList } from './components/AccountsList';
import { TransactionList } from './components/TransactionList';
import { TransactionForm } from './components/TransactionForm';
import { AccountForm } from './components/AccountForm';
import { Plus, Wallet, ArrowUpRight, ArrowDownLeft } from 'lucide-react';
import { Button } from './components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './components/ui/dialog';
import { useFireflyQuery } from './lib/api';
import type { FireflyAccount, FireflyResponse } from './types/firefly';

import { Dashboard } from './components/Dashboard';
import { PWABadge } from './components/PWABadge';

const AppContent = () => {
  const { config, isLoading } = useConfig();
  const [activeView, setActiveView] = useState('dashboard');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isAccountDialogOpen, setIsAccountDialogOpen] = useState(false);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!config) {
    return <Onboarding />;
  }

  const renderView = () => {
    switch (activeView) {
      case 'dashboard':
        return (
          <div className="p-4 md:p-8 space-y-8">
            <header className="flex justify-between items-center">
              <div>
                <h1 className="text-3xl font-black text-slate-900 tracking-tight">Mi Patrimonio</h1>
                <p className="text-slate-500 text-sm">Resumen general de tus finanzas</p>
              </div>
              
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="rounded-full md:rounded-xl h-12 w-12 md:h-11 md:w-auto gap-2 shadow-lg shadow-primary/20">
                    <Plus className="h-6 w-6 md:h-4 md:w-4" />
                    <span className="hidden md:inline">Nueva Transacción</span>
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[425px]">
                  <DialogHeader>
                    <DialogTitle>Registrar Movimiento</DialogTitle>
                  </DialogHeader>
                  <TransactionForm onSuccess={() => setIsDialogOpen(false)} />
                </DialogContent>
              </Dialog>
            </header>

            <Dashboard />

            <section className="space-y-4">
              <div className="flex justify-between items-center">
                <h2 className="text-lg font-bold flex items-center gap-2">
                  <ArrowUpRight className="h-5 w-5 text-primary" />
                  Últimos Movimientos
                </h2>
                <Button variant="ghost" onClick={() => setActiveView('transactions')} className="text-sm text-primary hover:text-primary hover:bg-primary/5">
                  Ver todas
                </Button>
              </div>
              <div className="bg-white rounded-2xl p-2 border border-slate-100 shadow-sm">
                <TransactionList />
              </div>
            </section>
          </div>
        );
      case 'transactions':
        return (
          <div className="p-4 md:p-8">
            <div className="flex justify-between items-center mb-6">
              <h1 className="text-2xl font-bold">Transacciones</h1>
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button size="sm" className="gap-2">
                    <Plus className="h-4 w-4" />
                    Nueva
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[425px]">
                  <DialogHeader>
                    <DialogTitle>Nueva Transacción</DialogTitle>
                  </DialogHeader>
                  <TransactionForm onSuccess={() => setIsDialogOpen(false)} />
                </DialogContent>
              </Dialog>
            </div>
            <div className="bg-white rounded-2xl p-2 border border-slate-100 shadow-sm">
              <TransactionList />
            </div>
          </div>
        );
      case 'accounts':
        return (
          <div className="p-4 md:p-8">
            <div className="flex justify-between items-center mb-6">
              <h1 className="text-2xl font-bold">Mis Cuentas</h1>
              <Dialog open={isAccountDialogOpen} onOpenChange={setIsAccountDialogOpen}>
                <DialogTrigger asChild>
                  <Button size="sm" className="gap-2">
                    <Plus className="h-4 w-4" />
                    Nueva Cuenta
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[425px]">
                  <DialogHeader>
                    <DialogTitle>Nueva Cuenta</DialogTitle>
                  </DialogHeader>
                  <AccountForm onSuccess={() => setIsAccountDialogOpen(false)} />
                </DialogContent>
              </Dialog>
            </div>
            <AccountsList />
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <Layout activeTab={activeView} onTabChange={setActiveView}>
       {renderView()}
       <PWABadge />
    </Layout>
  );
};

function App() {
  return (
    <ConfigProvider>
      <AppContent />
    </ConfigProvider>
  );
}

export default App;
