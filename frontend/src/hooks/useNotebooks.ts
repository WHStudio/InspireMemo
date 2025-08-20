import { useQuery } from '@tanstack/react-query'
import { apiListNotebook, Notebook } from '@/api/endpoints'

export function useNotebooks() {
  return useQuery<{ list: Notebook[]; total: number }>({
    queryKey: ['notebooks'],
    queryFn: apiListNotebook,
    staleTime: 60 * 1000
  })
}
