import { useQuery } from '@tanstack/react-query'
import { apiListNote, Note } from '@/api/endpoints'

export function useNotes() {
  return useQuery<{ list: Note[]; total: number }>({
    queryKey: ['notes'],
    queryFn: apiListNote,
    staleTime: 30 * 1000
  })
}
