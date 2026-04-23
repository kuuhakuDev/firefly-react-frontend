import React, { useState } from 'react';
import { useFireflyQuery } from '@/lib/api';
import type { FireflyAccount, FireflyResponse } from '@/types/firefly';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Wallet, Landmark, Banknote, Loader2, AlertCircle } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { AccountForm } from './AccountForm';

export const AccountsList: React.FC = () => {
  const [editingAccount, setEditingAccount] = useState<FireflyAccount | null>(null);

  const { data, isLoading, error } = useFireflyQuery<FireflyResponse<FireflyAccount>>(
    ['accounts', 'asset'],
    '/api/v1/accounts?type=asset'
  );

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center p-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary mb-4" />
        <p className="text-muted-foreground">Cargando tus cuentas...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center">
        <AlertCircle className="h-8 w-8 text-destructive mb-4" />
        <p className="font-semibold text-destructive">Error al cargar cuentas</p>
        <p className="text-sm text-muted-foreground">{error.message}</p>
      </div>
    );
  }

  const accounts = data?.data || [];

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {accounts.map((account) => (
          <button 
            key={account.id} 
            onClick={() => setEditingAccount(account)}
            className="text-left transition-transform hover:scale-[1.02]"
          >
            <AccountCard account={account} />
          </button>
        ))}
        
        {accounts.length === 0 && (
          <div className="col-span-full p-8 border-2 border-dashed rounded-xl flex flex-col items-center justify-center text-muted-foreground">
            <p>No tienes cuentas de activos configuradas.</p>
          </div>
        )}
      </div>

      <Dialog 
        open={!!editingAccount} 
        onOpenChange={(open) => !open && setEditingAccount(null)}
      >
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Editar Cuenta</DialogTitle>
          </DialogHeader>
          {editingAccount && (
            <AccountForm 
              account={editingAccount} 
              onSuccess={() => setEditingAccount(null)} 
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

const AccountCard = ({ account }: { account: FireflyAccount }) => {
  const { name, current_balance, currency_symbol, account_role } = account.attributes;
  const balance = parseFloat(current_balance);
  
  const getIcon = () => {
    switch (account_role) {
      case 'defaultAsset': return <Landmark className="h-5 w-5" />;
      case 'cashWalletAsset': return <Banknote className="h-5 w-5" />;
      default: return <Wallet className="h-5 w-5" />;
    }
  };

  return (
    <Card className="h-full hover:shadow-md transition-shadow overflow-hidden border-slate-200">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium truncate pr-2 text-slate-600">
          {name}
        </CardTitle>
        <div className="text-primary bg-primary/10 p-2 rounded-full">
          {getIcon()}
        </div>
      </CardHeader>
      <CardContent>
        <div className={`text-2xl font-bold ${balance < 0 ? 'text-destructive' : 'text-slate-900'}`}>
          {currency_symbol}{balance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </div>
        <p className="text-[10px] text-slate-400 uppercase font-bold mt-1 tracking-wider">
          {account_role.replace('Asset', '').replace('default', 'Principal')}
        </p>
      </CardContent>
    </Card>
  );
};
