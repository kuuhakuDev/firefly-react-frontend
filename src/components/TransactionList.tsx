import React, { useState } from 'react';
import { useFireflyQuery } from '@/lib/api';
import type { FireflyTransaction, FireflyResponse } from '@/types/firefly';
import { Loader2, ArrowUpRight, ArrowDownLeft, ArrowRightLeft, AlertCircle } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { TransactionForm } from './TransactionForm';

export const TransactionList: React.FC = () => {
  const [editingTransaction, setEditingTransaction] = useState<FireflyTransaction | null>(null);

  const { data, isLoading, error } = useFireflyQuery<FireflyResponse<FireflyTransaction>>(
    ['transactions'],
    '/api/v1/transactions'
  );

  if (isLoading) {
    return (
      <div className="flex justify-center p-8">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 text-center text-destructive">
        <AlertCircle className="mx-auto h-6 w-6 mb-2" />
        <p className="text-sm">Error al cargar transacciones</p>
      </div>
    );
  }

  const transactions = data?.data || [];

  return (
    <>
      <div className="space-y-1">
        {transactions.map((group) => {
          const t = group.attributes.transactions[0];
          const isExpense = t.type === 'withdrawal';
          const isTransfer = t.type === 'transfer';
          const date = new Date(t.date).toLocaleDateString(undefined, { 
            day: '2-digit', 
            month: 'short' 
          });

          return (
            <button
              key={group.id}
              onClick={() => setEditingTransaction(group)}
              className="w-full text-left flex items-center justify-between p-3 bg-white rounded-xl border border-transparent hover:border-primary/20 hover:bg-primary/[0.02] transition-all"
            >
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-full ${
                  isTransfer ? 'bg-blue-50 text-blue-500' :
                  isExpense ? 'bg-red-50 text-red-500' : 
                  'bg-green-50 text-green-500'
                }`}>
                  {isTransfer ? <ArrowRightLeft size={18} /> : 
                   isExpense ? <ArrowUpRight size={18} /> : 
                   <ArrowDownLeft size={18} />}
                </div>
                <div>
                  <p className="font-medium text-sm text-slate-900">{t.description}</p>
                  <p className="text-xs text-slate-500">
                    {t.source_name} {isTransfer ? '→' : ''} {t.destination_name}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className={`font-semibold text-sm ${
                  isTransfer ? 'text-blue-600' :
                  isExpense ? 'text-slate-900' : 
                  'text-green-600'
                }`}>
                  {isExpense ? '-' : isTransfer ? '' : '+'}{parseFloat(t.amount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
                <p className="text-[10px] text-slate-400 uppercase font-medium">{date}</p>
              </div>
            </button>
          );
        })}
        
        {transactions.length === 0 && (
          <div className="p-8 text-center text-slate-400 text-sm">
            No hay transacciones recientes.
          </div>
        )}
      </div>

      <Dialog 
        open={!!editingTransaction} 
        onOpenChange={(open) => !open && setEditingTransaction(null)}
      >
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Editar Transacción</DialogTitle>
          </DialogHeader>
          {editingTransaction && (
            <TransactionForm 
              transaction={editingTransaction} 
              onSuccess={() => setEditingTransaction(null)} 
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};
