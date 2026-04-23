import React, { useState } from 'react';
import { useFireflyApi } from '@/lib/api';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { FireflyAccount } from '@/types/firefly';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, Check } from 'lucide-react';

interface AccountFormProps {
  account?: FireflyAccount;
  onSuccess?: () => void;
}

export const AccountForm: React.FC<AccountFormProps> = ({ account, onSuccess }) => {
  const queryClient = useQueryClient();
  const { fetcher } = useFireflyApi();
  const isEditing = !!account;

  const [name, setName] = useState(account?.attributes.name || '');
  const [balance, setBalance] = useState(account?.attributes.current_balance || '0');
  const [role, setRole] = useState(account?.attributes.account_role || 'defaultAsset');

  const mutation = useMutation({
    mutationFn: (payload: any) => 
      fetcher(isEditing ? `/api/v1/accounts/${account.id}` : '/api/v1/accounts', {
        method: isEditing ? 'PUT' : 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['accounts'] });
      if (onSuccess) onSuccess();
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name,
      type: 'asset',
      account_role: role,
      // Solo enviamos balance inicial si estamos creando
      ...(isEditing ? {} : { opening_balance: balance, opening_balance_date: new Date().toISOString().split('T')[0] })
    };
    mutation.mutate(payload);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 py-4">
      <div className="space-y-2">
        <Label htmlFor="acc-name">Nombre de la cuenta</Label>
        <Input
          id="acc-name"
          placeholder="Ej: Cuenta Corriente, Efectivo..."
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
      </div>

      {!isEditing && (
        <div className="space-y-2">
          <Label htmlFor="acc-balance">Saldo Inicial</Label>
          <Input
            id="acc-balance"
            type="number"
            step="0.01"
            value={balance}
            onChange={(e) => setBalance(e.target.value)}
            required
          />
        </div>
      )}

      <div className="space-y-2">
        <Label>Tipo de cuenta</Label>
        <Select value={role} onValueChange={setRole}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="defaultAsset">Cuenta Estándar</SelectItem>
            <SelectItem value="cashWalletAsset">Efectivo / Cartera</SelectItem>
            <SelectItem value="savingAsset">Cuenta de Ahorros</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Button type="submit" className="w-full" disabled={mutation.isPending}>
        {mutation.isPending && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
        {isEditing ? 'Actualizar Cuenta' : 'Crear Cuenta'}
      </Button>
    </form>
  );
};
