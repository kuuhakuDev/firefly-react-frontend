import { useConfig } from '@/context/ConfigContext';
import { useQuery, useMutation } from '@tanstack/react-query';
import type { UseQueryOptions } from '@tanstack/react-query';

export const useFireflyApi = () => {
  const { config } = useConfig();

  const fetcher = async (endpoint: string, options: RequestInit = {}) => {
    if (!config) throw new Error('No hay configuración de Firefly III');

    const url = `${config.baseUrl}${endpoint}`;
    const response = await fetch(url, {
      ...options,
      headers: {
        'Authorization': `Bearer ${config.token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        ...options.headers,
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `Error en la petición: ${response.status}`);
    }

    return response.json();
  };

  return { fetcher };
};

// Hook genérico para queries
export const useFireflyQuery = <T>(
  key: string[],
  endpoint: string,
  options?: Partial<UseQueryOptions<T, Error>>
) => {
  const { fetcher } = useFireflyApi();
  
  return useQuery<T, Error>({
    queryKey: key,
    queryFn: () => fetcher(endpoint),
    ...options,
  });
};
