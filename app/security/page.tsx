import SecurityDashboard from '@/components/security/SecurityDashboard'

export const metadata = {
  title: 'Prompt Security - arch.ai',
  description: 'Real-time prompt security analysis and attack detection',
}

export default function SecurityPage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <SecurityDashboard />
    </main>
  )
}
