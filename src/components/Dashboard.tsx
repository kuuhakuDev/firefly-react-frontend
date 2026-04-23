import React from 'react';
import { useFireflyQuery } from '@/lib/api';
import type { FireflyAccount, FireflyResponse } from '@/types/firefly';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Wallet, Landmark, TrendingDown, TrendingUp, Scale, Loader2 } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

export const Dashboard: React.FC = () => {
  // Traemos todas las cuentas que pueden afectar al patrimonio
  const { data: assetsData, isLoading: loadingAssets } = useFireflyQuery<FireflyResponse<FireflyAccount>>(
    ['accounts', 'asset'],
    '/api/v1/accounts?type=asset'
  );

  const { data: liabilitiesData, isLoading: loadingLiabilities } = useFireflyQuery<FireflyResponse<FireflyAccount>>(
    ['accounts', 'liabilities'],
    '/api/v1/accounts?type=liabilities'
  );

  if (loadingAssets || loadingLiabilities) {
    return (
      <div className="flex items-center justify-center p-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // Combinamos todas las cuentas en una sola lista
  const allAccounts = [...(assetsData?.data || []), ...(liabilitiesData?.data || [])];

  // Nueva lógica basada puramente en el SALDO
  let totalAssets = 0;
  let totalLiabilities = 0;

  allAccounts.forEach(acc => {
    const balance = parseFloat(acc.attributes.current_balance);
    if (balance > 0) {
      totalAssets += balance;
    } else {
      totalLiabilities += balance; // Los pasivos ya vienen negativos de Firefly
    }
  });

  const netWorth = totalAssets + totalLiabilities;

  // Datos para el gráfico: Solo cuentas con saldo positivo (tus activos reales)
  const chartData = allAccounts
    .filter(a => parseFloat(a.attributes.current_balance) > 0)
    .map(a => ({
      name: a.attributes.name,
      value: parseFloat(a.attributes.current_balance)
    }))
    .sort((a, b) => b.value - a.value);

  const COLORS = ['#2563eb', '#7c3aed', '#db2777', '#ea580c', '#ca8a04', '#16a34a', '#0d9488'];

  return (
    <div className="space-y-6">
      {/* Tarjetas Principales con la nueva lógica */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard 
          title="Tus Activos" 
          value={totalAssets} 
          icon={TrendingUp} 
          color="text-green-600" 
          bgColor="bg-green-50"
          description="Suma de saldos positivos"
        />
        <StatCard 
          title="Tus Pasivos" 
          value={Math.abs(totalLiabilities)} // Mostramos valor absoluto para que sea legible
          icon={TrendingDown} 
          color="text-red-600" 
          bgColor="bg-red-50"
          description="Suma de saldos negativos"
        />
        <StatCard 
          title="Patrimonio Real" 
          value={netWorth} 
          icon={Scale} 
          color="text-blue-600" 
          bgColor="bg-blue-50"
          isHighlight
          description="Activos minus Pasivos"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-slate-200 shadow-sm">
          <CardHeader>
            <CardTitle className="text-sm font-bold text-slate-800 uppercase tracking-tight">Distribución de tu Capital</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={70}
                  outerRadius={90}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {chartData.map((_entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} strokeWidth={0} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value: number) => `$${value.toLocaleString(undefined, { minimumFractionDigits: 2 })}`}
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px rgba(0,0,0,0.1)' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm overflow-hidden">
          <CardHeader>
            <CardTitle className="text-sm font-bold text-slate-800 uppercase tracking-tight">Top Cuentas (Activos)</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-slate-100">
              {chartData.slice(0, 6).map((acc, idx) => (
                <div key={idx} className="flex justify-between items-center p-4 hover:bg-slate-50 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></div>
                    <span className="text-sm font-medium text-slate-700">{acc.name}</span>
                  </div>
                  <span className="text-sm font-black text-slate-900">${acc.value.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

interface StatCardProps {
  title: string;
  value: number;
  icon: React.ElementType;
  color: string;
  bgColor: string;
  isHighlight?: boolean;
  description: string;
}

const StatCard = ({ title, value, icon: Icon, color, bgColor, isHighlight, description }: StatCardProps) => (
  <Card className={`border-slate-200 shadow-sm ${isHighlight ? 'ring-2 ring-primary/20 border-primary/20' : ''}`}>
    <CardContent className="p-6">
      <div className="flex justify-between items-start">
        <div>
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.1em] mb-1">{title}</p>
          <h3 className={`text-2xl font-black ${color}`}>
            ${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </h3>
          <p className="text-[10px] text-slate-400 mt-1">{description}</p>
        </div>
        <div className={`p-2.5 rounded-2xl ${bgColor} ${color} shadow-sm`}>
          <Icon size={24} strokeWidth={2.5} />
        </div>
      </div>
    </CardContent>
  </Card>
);
