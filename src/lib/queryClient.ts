import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60, // 1 minuto
      gcTime: 1000 * 60 * 60 * 24, // Mantener en caché 24 horas (Garbage Collection)
      retry: 1,
      refetchOnWindowFocus: true,
    },
  },
});
