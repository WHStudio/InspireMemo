import { useQuery } from '@tanstack/react-query'
import { apiProfile, User } from '@/api/endpoints'

export function useProfile() {
  const q = useQuery<User>({
    queryKey: ['profile'],
    queryFn: apiProfile,
    staleTime: 5 * 60 * 1000
  })
  return q
}
