'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { IMaskInput } from 'react-imask'
import { z } from 'zod'
import { toast } from '@/components/ui/toast'
import { createdLeadToastTitle } from '@/features/leads/created-lead-toast'
import { phoneMask } from '@/features/leads/lead-form/masks'
import { LEAD_SOURCES } from '@/features/leads/sources'
import { invalidateMyDayQueries } from '@/features/meu-dia/invalidate-my-day-queries'
import { ResponsiveModal } from '@/features/meu-dia/components/responsive-modal'
import { leadsService } from '@/services/leads.service'
import { organizationsService } from '@/services/organizations.service'
import type { LeadSource } from '@/types'
import { useQuickLeadStore } from './quick-lead-store'

const SOURCE_VALUES = LEAD_SOURCES.map((source) => source.value) as [LeadSource, ...LeadSource[]]
const FALLBACK_SOURCE: LeadSource = 'indicacao'

const quickLeadSchema = z.object({
  name: z.string().trim().min(1, 'Informe o nome'),
  phone: z.string().refine((value) => value.replace(/\D/g, '').length >= 10, 'Informe um telefone com DDD'),
  source: z.enum(SOURCE_VALUES, { message: 'Selecione a origem' }),
})

type QuickLeadValues = z.infer<typeof quickLeadSchema>

const inputClassName =
  'w-full rounded-[12px] border-[1.5px] border-line bg-paper px-3 py-2.5 text-base text-brand outline-none transition-colors placeholder:text-muted-foreground focus:border-brand sm:text-[15px]'
const labelClassName = 'mb-1.5 block text-[13px] font-medium text-brand'
const errorClassName = 'mt-1 text-[12px] text-danger'

/** Origem padrão da organização (Configurações → Cadastro de leads); sem resposta, "Indicação" */
function useDefaultLeadSource(enabled: boolean): LeadSource {
  const { data } = useQuery({
    queryKey: ['lead-defaults'],
    queryFn: organizationsService.getLeadDefaults,
    enabled,
    staleTime: 5 * 60 * 1000,
    meta: { silent: true },
  })
  const value = data?.defaultLeadSource
  return SOURCE_VALUES.includes(value as LeadSource) ? (value as LeadSource) : FALLBACK_SOURCE
}

function QuickLeadForm({ defaultSource, onDone }: { defaultSource: LeadSource; onDone: () => void }) {
  const router = useRouter()
  const queryClient = useQueryClient()
  const {
    register,
    control,
    handleSubmit,
    setError,
    setValue,
    getFieldState,
    formState: { errors, isSubmitting },
  } = useForm<QuickLeadValues>({
    resolver: zodResolver(quickLeadSchema),
    defaultValues: { name: '', phone: '', source: defaultSource },
  })

  // A origem padrão pode chegar depois da abertura: só aplica se a pessoa ainda não mexeu
  useEffect(() => {
    if (!getFieldState('source').isDirty) setValue('source', defaultSource)
  }, [defaultSource, getFieldState, setValue])

  const create = useMutation({
    // O resto do cadastro fica para a ficha; intent vai como "compra" (obrigatório na API)
    mutationFn: (values: QuickLeadValues) =>
      leadsService.create({ name: values.name.trim(), phone: values.phone, source: values.source, intent: 'compra' }),
    onSuccess: (lead) => {
      invalidateMyDayQueries(queryClient, lead.id)
      toast.add({ title: createdLeadToastTitle(lead.cadence), type: 'success' })
      onDone()
      router.push(`/leads/${lead.id}`)
    },
  })

  async function onSubmit(values: QuickLeadValues) {
    try {
      await create.mutateAsync(values)
    } catch (error) {
      // Telefone já cadastrado: a mensagem do backend diz quem é e em que etapa está
      if (isAxiosError(error) && error.response?.status === 409) {
        setError('phone', { type: 'server', message: error.response.data?.message ?? 'Telefone já cadastrado.' })
        return
      }
      toast.add({ title: 'Não foi possível criar o lead', type: 'error' })
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4 pb-2">
      <div>
        <label htmlFor="quick-lead-name" className={labelClassName}>
          Nome <span className="text-brand">*</span>
        </label>
        <input id="quick-lead-name" autoComplete="off" autoFocus className={inputClassName} {...register('name')} />
        {errors.name && <p className={errorClassName}>{errors.name.message}</p>}
      </div>

      <div>
        <label htmlFor="quick-lead-phone" className={labelClassName}>
          Telefone <span className="text-brand">*</span>
        </label>
        <Controller
          control={control}
          name="phone"
          render={({ field }) => (
            <IMaskInput
              {...phoneMask}
              id="quick-lead-phone"
              inputMode="tel"
              placeholder="(00) 00000-0000"
              className={inputClassName}
              value={field.value}
              unmask={false}
              onAccept={(value: string) => field.onChange(value)}
              onBlur={field.onBlur}
              inputRef={field.ref}
            />
          )}
        />
        {errors.phone && <p className={errorClassName}>{errors.phone.message}</p>}
      </div>

      <div>
        <label htmlFor="quick-lead-source" className={labelClassName}>
          Origem
        </label>
        <select id="quick-lead-source" className={inputClassName} {...register('source')}>
          {LEAD_SOURCES.map((source) => (
            <option key={source.value} value={source.value}>
              {source.label}
            </option>
          ))}
        </select>
        {errors.source && <p className={errorClassName}>{errors.source.message}</p>}
      </div>

      <p className="text-xs text-muted-foreground">O resto do cadastro você completa na ficha do lead, que abre ao salvar.</p>

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onDone}
          className="h-11 rounded-[8px] border-[1.5px] border-line px-4 text-sm font-medium text-muted-foreground hover:bg-canvas sm:h-10"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="h-11 rounded-[8px] bg-brand px-4 text-sm font-medium text-paper transition-colors hover:bg-ink disabled:cursor-not-allowed disabled:opacity-70 sm:h-10"
        >
          {isSubmitting ? 'Salvando...' : 'Salvar e abrir ficha'}
        </button>
      </div>
    </form>
  )
}

export function QuickLeadDialog() {
  const open = useQuickLeadStore((state) => state.open)
  const setOpen = useQuickLeadStore((state) => state.setOpen)
  const defaultSource = useDefaultLeadSource(open)

  return (
    <ResponsiveModal open={open} onOpenChange={setOpen} title="Cadastro rápido de lead">
      {/* Remonta limpo a cada abertura */}
      {open && <QuickLeadForm defaultSource={defaultSource} onDone={() => setOpen(false)} />}
    </ResponsiveModal>
  )
}
