import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { useConfig } from '@/context/ConfigContext';
import { Loader2 } from 'lucide-react';

export const Onboarding: React.FC = () => {
  const { setConfig } = useConfig();
  const [baseUrl, setBaseUrl] = useState('');
  const [token, setToken] = useState('');
  const [persist, setPersist] = useState(true);
  const [isTesting, setIsTesting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsTesting(true);

    // Normalizar URL (quitar barra final si existe)
    const normalizedUrl = baseUrl.replace(/\/$/, '');

    try {
      // Validar conexión con la API de Firefly III
      const response = await fetch(`${normalizedUrl}/api/v1/about/user`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('No se pudo conectar. Verifica la URL y el Token.');
      }

      const data = await response.json();
      console.log('Conexión exitosa:', data);

      // Si todo está bien, guardar configuración
      setConfig({
        baseUrl: normalizedUrl,
        token,
        persist,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error de conexión desconocido');
    } finally {
      setIsTesting(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-slate-50 p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Configuración de Firefly III</CardTitle>
          <CardDescription>
            Conecta tu instancia de Firefly III para comenzar a gestionar tus finanzas.
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="url">URL de la Instancia</Label>
              <Input
                id="url"
                placeholder="https://firefly.tuservidor.com"
                value={baseUrl}
                onChange={(e) => setBaseUrl(e.target.value)}
                required
                type="url"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="token">Personal Access Token</Label>
              <Input
                id="token"
                placeholder="Tu token de API"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                required
                type="password"
              />
              <p className="text-xs text-muted-foreground">
                Puedes generarlo en Opciones &gt; Perfil &gt; OAuth &gt; Personal Access Tokens.
              </p>
            </div>
            <div className="flex items-center justify-between space-x-2 pt-2">
              <div className="space-y-0.5">
                <Label htmlFor="persist">Recordar en este dispositivo</Label>
                <p className="text-xs text-muted-foreground">
                  Si se desactiva, los datos se borrarán al cerrar el navegador.
                </p>
              </div>
              <Switch
                id="persist"
                checked={persist}
                onCheckedChange={setPersist}
              />
            </div>
            {error && (
              <div className="p-3 text-sm bg-destructive/10 text-destructive rounded-md">
                {error}
              </div>
            )}
          </CardContent>
          <CardFooter>
            <Button className="w-full" type="submit" disabled={isTesting}>
              {isTesting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Verificando conexión...
                </>
              ) : (
                'Conectar'
              )}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
};
