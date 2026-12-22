import { useAuth } from '@/features/auth'
import { Savings } from '@/features/savings'

export function SavingsPage() {
  const { user } = useAuth()
  return user ? <Savings key={user.uid} uid={user.uid} /> : null
}
