import React, { useState, useEffect } from 'react';
import { useFireflyApi, useFireflyQuery } from '@/lib/api';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { FireflyAccount, FireflyResponse, FireflyTransaction, FireflyCategory, FireflyTag } from '@/types/firefly';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Badge } from '@/components/ui/badge';
import { Loader2, Check, CalendarIcon, Tag, X } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { cn } from '@/lib/utils';

interface TransactionFormProps {
  transaction?: FireflyTransaction;
  onSuccess?: () => void;
}

export const TransactionForm: React.FC<TransactionFormProps> = ({ transaction, onSuccess }) => {
  const queryClient = useQueryClient();
  const { fetcher } = useFireflyApi();
  
  const isEditing = !!transaction;
  const initialData = transaction?.attributes.transactions[0];

  const [description, setDescription] = useState(initialData?.description || '');
  const [amount, setAmount] = useState(initialData ? parseFloat(initialData.amount).toFixed(2) : '');
  const [sourceId, setSourceId] = useState('');
  const [destinationId, setDestinationId] = useState('');
  const [type, setType] = useState<'withdrawal' | 'deposit' | 'transfer'>(initialData?.type || 'withdrawal');
  const [date, setDate] = useState<Date>(initialData?.date ? new Date(initialData.date) : new Date());
  const [categoryName, setCategoryName] = useState(initialData?.category_name || '');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  // Datos de Firefly
  const { data: accountsData } = useFireflyQuery<FireflyResponse<FireflyAccount>>(['accounts', 'asset'], '/api/v1/accounts?type=asset');
  const { data: categoriesData } = useFireflyQuery<FireflyResponse<FireflyCategory>>(['categories'], '/api/v1/categories');
  const { data: tagsData } = useFireflyQuery<FireflyResponse<FireflyTag>>(['tags'], '/api/v1/tags');

  useEffect(() => {
    if (isEditing && accountsData) {
      const sourceAccount = accountsData.data.find(a => a.attributes.name === initialData?.source_name);
      const destAccount = accountsData.data.find(a => a.attributes.name === initialData?.destination_name);
      if (sourceAccount) setSourceId(sourceAccount.id);
      if (destAccount) setDestinationId(destAccount.id);
      
      // En Firefly las etiquetas a veces vienen en campos variados, intentamos extraerlas
      // Nota: La API de edición suele requerir el array de etiquetas
    }
  }, [isEditing, accountsData]);

  const mutation = useMutation({
    mutationFn: (payload: any) => 
      fetcher(isEditing ? `/api/v1/transactions/${transaction.id}` : '/api/v1/transactions', {
        method: isEditing ? 'PUT' : 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['accounts'] });
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      if (onSuccess) onSuccess();
    },
  });

  const toggleTag = (tagName: string) => {
    setSelectedTags(prev => 
      prev.includes(tagName) ? prev.filter(t => t !== tagName) : [...prev, tagName]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const payload = {
      transactions: [{
        type,
        description,
        amount,
        date: date.toISOString(),
        category_name: categoryName === 'none' ? null : categoryName,
        tags: selectedTags,
        source_id: (type === 'withdrawal' || type === 'transfer') ? sourceId : undefined,
        destination_id: (type === 'deposit' || type === 'transfer') ? destinationId : undefined,
        destination_name: type === 'withdrawal' ? 'Gastos generales' : undefined,
        source_name: type === 'deposit' ? 'Ingresos generales' : undefined,
      }]
    };

    mutation.mutate(payload);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 py-4 max-h-[85vh] overflow-y-auto px-1 scrollbar-hide">
      <div className="flex bg-slate-100 p-1 rounded-lg sticky top-0 z-10">
        {(['withdrawal', 'deposit', 'transfer'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setType(t)}
            className={`flex-1 py-2 text-xs font-bold rounded-md transition-all capitalize ${type === t ? 'bg-white shadow-sm text-primary' : 'text-slate-500'}`}
          >
            {t === 'withdrawal' ? 'Gasto' : t === 'deposit' ? 'Ingreso' : 'Transf.'}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="amount">Monto</Label>
          <Input id="amount" type="number" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} required className="font-bold text-lg" />
        </div>
        <div className="space-y-2">
          <Label>Fecha</Label>
          <Popover>
            <PopoverTrigger asChild>
              <Button variant={"outline"} className={cn("w-full justify-start text-left font-normal", !date && "text-muted-foreground")}>
                <CalendarIcon className="mr-2 h-4 w-4" />
                {date ? format(date, "dd MMM", { locale: es }) : <span>Hoy</span>}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar mode="single" selected={date} onSelect={(d) => d && setDate(d)} initialFocus />
            </PopoverContent>
          </Popover>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Descripción</Label>
        <Input id="description" value={description} onChange={(e) => setDescription(e.target.value)} required placeholder="Ej: Supermercado, Alquiler..." />
      </div>

      <div className="space-y-2">
        <Label>Categoría</Label>
        <Select value={categoryName} onValueChange={setCategoryName}>
          <SelectTrigger><SelectValue placeholder="Sin categoría" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="none">Sin categoría</SelectItem>
            {categoriesData?.data.map((cat) => (
              <SelectItem key={cat.id} value={cat.attributes.name}>{cat.attributes.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-3">
        <Label className="flex items-center gap-2 text-slate-600">
          <Tag size={14} /> Etiquetas seleccionadas
        </Label>
        <div className="flex flex-wrap gap-2 min-h-[32px] p-2 rounded-lg border border-dashed border-slate-200">
          {selectedTags.length === 0 && <span className="text-xs text-slate-400">Ninguna etiqueta</span>}
          {selectedTags.map(tag => (
            <Badge key={tag} variant="secondary" className="gap-1 pl-2 pr-1 py-1">
              {tag}
              <button type="button" onClick={() => toggleTag(tag)} className="hover:text-destructive">
                <X size={12} />
              </button>
            </Badge>
          ))}
        </div>
        
        <div className="space-y-2">
          <p className="text-[10px] font-bold text-slate-400 uppercase">Sugerencias</p>
          <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto p-1">
            {tagsData?.data.map(t => (
              <button
                key={t.id}
                type="button"
                onClick={() => toggleTag(t.attributes.tag)}
                className={cn(
                  "px-2 py-1 rounded-md text-[11px] border transition-all",
                  selectedTags.includes(t.attributes.tag)
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-white text-slate-600 border-slate-200 hover:border-primary/50"
                )}
              >
                {t.attributes.tag}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 border-t border-slate-100 pt-4">
        {(type === 'withdrawal' || type === 'transfer') && (
          <div className="space-y-2">
            <Label>{type === 'transfer' ? 'Desde' : 'Cuenta de Origen'}</Label>
            <Select value={sourceId} onValueChange={setSourceId} required>
              <SelectTrigger><SelectValue placeholder="Selecciona origen" /></SelectTrigger>
              <SelectContent>
                {accountsData?.data.map((a) => (
                  <SelectItem key={a.id} value={a.id}>{a.attributes.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        {(type === 'deposit' || type === 'transfer') && (
          <div className="space-y-2">
            <Label>{type === 'transfer' ? 'Hacia' : 'Cuenta de Destino'}</Label>
            <Select value={destinationId} onValueChange={setDestinationId} required>
              <SelectTrigger><SelectValue placeholder="Selecciona destino" /></SelectTrigger>
              <SelectContent>
                {accountsData?.data.map((a) => (
                  <SelectItem key={a.id} value={a.id}>{a.attributes.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
      </div>

      <div className="flex gap-2 pt-4 sticky bottom-0 bg-white border-t border-slate-50 mt-4">
        <Button type="submit" className="flex-1 h-12 text-md font-bold shadow-lg shadow-primary/20" disabled={mutation.isPending}>
          {mutation.isPending ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : <Check className="h-5 w-5 mr-2" />}
          {isEditing ? 'Guardar Cambios' : 'Registrar'}
        </Button>
      </div>
    </form>
  );
};
