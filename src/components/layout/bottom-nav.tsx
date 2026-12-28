'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { Dialog as SheetPrimitive } from '@base-ui/react/dialog'
import {
  LayoutDashboard,
  CalendarCheck,
  Users,
  Target,
  Plus,
  Menu as MenuIcon,
  Building2,
  Calculator,
  UserPlus,
  CheckSquare,
  BarChart2,
  ChevronDown,
  LogOut,
  Settings,
  UserRound,
  X as XIcon,
  type LucideIcon,
} from 'lucide-react'
import { useIsSuperAdmin } from '@/features/assinatura/use-billing-me'
import { useQuickLeadStore } from '@/features/leads/quick-lead/quick-lead-store'
import { MyDayBadge } from '@/features/meu-dia/components/my-day-badge'
import { useHydrated } from '@/lib/use-hydrated'
import { cn } from '@/lib/utils'
import { useAuthStore } from '@/store/auth.store'
import { isNavItemActive, useSettingsGroup, visibleSettingsItems } from './settings-nav'

// href navega; 'quick-lead' abre o Cadastro rápido ali mesmo (nome, telefone e origem), sem sair da tela
const quickCreateItems: { href: string | 'quick-lead'; label: string; description: string; icon: LucideIcon }[] = [
  { href: 'quick-lead', label: 'Novo lead', description: 'Cadastro rápido: nome, telefone e origem', icon: UserPlus },
  { href: '/empreendimentos', label: 'Novo imóvel', description: 'Cadastrar empreendimento ou revenda', icon: Building2 },
  { href: '/simulador', label: 'Simulação rápida', description: 'Quanto o cliente pode financiar', icon: Calculator },
]

const menuNavItems: { href: string; label: string; icon: LucideIcon }[] = [
  { href: '/meu-dia', label: 'Meu dia', icon: CalendarCheck },
  { href: '/tarefas', label: 'Tarefas', icon: CheckSquare },
  { href: '/empreendimentos', label: 'Imóveis', icon: Building2 },
  { href: '/simulador', label: 'Simulador', icon: Calculator },
  { href: '/relatorios', label: 'Relatórios', icon: BarChart2 },
]

type ActiveSheet = 'create' | 'menu' | null

export function BottomNav() {
  const pathname = usePathname()
  const router = useRouter()
  const clearAuth = useAuthStore((state) => state.clearAuth)
  const role = useAuthStore((state) => state.user?.role)
  const isHydrated = useHydrated()
  const [activeSheet, setActiveSheet] = useState<ActiveSheet>(null)
  const openQuickLead = useQuickLeadStore((state) => state.openQuickLead)
  const settings = useSettingsGroup(pathname)
  // Filtro por cargo só depois da montagem, como no Sidebar
  const isSuperAdmin = useIsSuperAdmin(isHydrated, role !== undefined)
  const settingsItems = visibleSettingsItems(isHydrated, role, isSuperAdmin)

  const isMenuActive =
    settings.isActive ||
    isNavItemActive(pathname, '/perfil') ||
    menuNavItems.some(({ href }) => isNavItemActive(pathname, href))

  function closeSheet() {
    setActiveSheet(null)
  }

  function handleNavigate(href: string) {
    closeSheet()
    if (href === 'quick-lead') {
      openQuickLead()
      return
    }
    router.push(href)
  }

  function handleLogout() {
    closeSheet()
    clearAuth()
    router.push('/login')
  }

  return (
    <>
      <nav className="fixed inset-x-0 bottom-0 z-50 flex h-16 items-center justify-around border-t-[0.5px] border-line bg-paper pb-[env(safe-area-inset-bottom)] lg:hidden">
        <NavLink
          href="/dashboard"
          label="Dashboard"
          icon={LayoutDashboard}
          isActive={pathname === '/dashboard' || pathname.startsWith('/dashboard/')}
        />
        <NavLink
          href="/leads"
          label="Leads"
          icon={Users}
          isActive={pathname === '/leads' || pathname.startsWith('/leads/')}
        />

        <button
          type="button"
          onClick={() => setActiveSheet('create')}
          aria-label="Criar novo"
          className="-mt-2 flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-full bg-brand text-paper shadow-[0_4px_16px_rgba(255,56,92,0.35)]"
        >
          <Plus size={24} strokeWidth={2.5} />
        </button>

        <NavLink
          href="/metas"
          label="Metas"
          icon={Target}
          isActive={pathname === '/metas' || pathname.startsWith('/metas/')}
        />

        <button
          type="button"
          onClick={() => setActiveSheet('menu')}
          aria-label="Menu"
          className="relative flex flex-1 flex-col items-center justify-center gap-1 py-2.5"
        >
          <MenuIcon size={22} strokeWidth={2} className={isMenuActive ? 'text-brand' : 'text-muted-foreground'} />
          <MyDayBadge className="absolute left-1/2 top-1 ml-1" />
          <span className={cn('text-[10px]', isMenuActive ? 'font-semibold text-brand' : 'text-muted-foreground')}>
            Menu
          </span>
        </button>
      </nav>

      <BottomSheet open={activeSheet === 'create'} onClose={closeSheet} title="Criação rápida">
        {quickCreateItems.map((item) => (
          <button
            key={item.label}
            type="button"
            onClick={() => handleNavigate(item.href)}
            className="flex w-full items-center gap-3.5 border-b-[0.5px] border-[#F0F0F0] py-3.5 text-left"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-line text-brand">
              <item.icon size={20} strokeWidth={2} />
            </span>
            <span className="min-w-0">
              <span className="block text-[15px] font-medium text-brand">{item.label}</span>
              <span className="block text-xs text-muted-foreground">{item.description}</span>
            </span>
          </button>
        ))}
      </BottomSheet>

      <BottomSheet
        open={activeSheet === 'menu'}
        onClose={closeSheet}
        title="Navegação"
        brand={
          <Link href="/dashboard" onClick={closeSheet} className="absolute left-6 top-1 flex h-8 items-center">
            {/* eslint-disable-next-line @next/next/no-img-element -- SVG estático de public/ */}
            <img src="/logo-simbolo.svg" alt="Smart CRM" width={24} height={24} className="h-6 w-6" />
          </Link>
        }
      >
        <p className="px-0.5 pb-2 text-xs text-muted-foreground">Navegação</p>
        {menuNavItems.map((item) => (
          <button
            key={item.href}
            type="button"
            onClick={() => handleNavigate(item.href)}
            className="flex w-full items-center gap-3.5 border-b-[0.5px] border-[#F0F0F0] py-3.5 text-left text-[15px] font-medium text-brand"
          >
            <item.icon size={20} strokeWidth={2} />
            {item.label}
            {item.href === '/meu-dia' && <MyDayBadge className="ml-auto" />}
          </button>
        ))}
        {settingsItems.length > 0 && (
          <div className="border-b-[0.5px] border-[#F0F0F0]">
            <button
              type="button"
              onClick={settings.toggle}
              aria-expanded={settings.isOpen}
              aria-controls="menu-settings"
              className={cn(
                'flex min-h-11 w-full items-center gap-3.5 py-3.5 text-left text-[15px] font-medium',
                settings.isActive ? 'text-brand' : 'text-brand',
              )}
            >
              <Settings size={20} strokeWidth={2} />
              Configurações
              <ChevronDown size={18} className={cn('ml-auto transition-transform', settings.isOpen && 'rotate-180')} />
            </button>
            {settings.isOpen && (
              <div id="menu-settings" className="space-y-1 pb-2 pl-6">
                {settingsItems.map((item) => (
                  <button
                    key={item.href}
                    type="button"
                    onClick={() => handleNavigate(item.href)}
                    className={cn(
                      'flex min-h-11 w-full items-center gap-3 rounded-[8px] px-3 text-left text-[15px] font-medium',
                      isNavItemActive(pathname, item.href) ? 'bg-line text-brand' : 'text-brand',
                    )}
                  >
                    <item.icon size={18} strokeWidth={2} />
                    {item.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
        <button
          type="button"
          onClick={() => handleNavigate('/perfil')}
          className={cn(
            'flex min-h-11 w-full items-center gap-3.5 border-b-[0.5px] border-[#F0F0F0] py-3.5 text-left text-[15px] font-medium',
            isNavItemActive(pathname, '/perfil') ? 'text-brand' : 'text-brand',
          )}
        >
          <UserRound size={20} strokeWidth={2} />
          Meu perfil
        </button>
        <button
          type="button"
          onClick={handleLogout}
          className="mt-2 flex w-full items-center gap-3.5 py-3.5 text-left text-[15px] font-medium text-brand"
        >
          <LogOut size={20} strokeWidth={2} />
          Sair da conta
        </button>
      </BottomSheet>
    </>
  )
}

function NavLink({
  href,
  label,
  icon: Icon,
  isActive,
}: {
  href: string
  label: string
  icon: LucideIcon
  isActive: boolean
}) {
  return (
    <Link href={href} aria-label={label} className="flex flex-1 flex-col items-center justify-center gap-1 py-2.5">
      <Icon size={22} strokeWidth={2} className={isActive ? 'text-brand' : 'text-muted-foreground'} />
      <span className={cn('text-[10px]', isActive ? 'font-semibold text-brand' : 'text-muted-foreground')}>{label}</span>
    </Link>
  )
}

function BottomSheet({
  open,
  onClose,
  title,
  brand,
  children,
}: {
  open: boolean
  onClose: () => void
  title: string
  brand?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <SheetPrimitive.Root open={open} onOpenChange={(next) => !next && onClose()}>
      <SheetPrimitive.Portal>
        <SheetPrimitive.Backdrop className="fixed inset-0 z-[100] bg-ink/40 transition-opacity duration-300 ease-in-out data-ending-style:opacity-0 data-starting-style:opacity-0 lg:hidden" />
        <SheetPrimitive.Popup className="fixed inset-x-0 bottom-0 z-[101] rounded-t-[20px] bg-paper px-6 pt-3 pb-8 outline-none transition-transform duration-300 ease-in-out data-ending-style:translate-y-full data-starting-style:translate-y-full lg:hidden">
          <div className="mx-auto mb-5 h-1 w-10 rounded-full bg-line" />
          <SheetPrimitive.Title className="sr-only">{title}</SheetPrimitive.Title>
          <SheetPrimitive.Close
            aria-label="Fechar"
            className="absolute right-4 top-3 flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground"
          >
            <XIcon size={18} />
          </SheetPrimitive.Close>
          {brand}
          {children}
        </SheetPrimitive.Popup>
      </SheetPrimitive.Portal>
    </SheetPrimitive.Root>
  )
}
