'use client'

import { useState, type FormEvent } from 'react'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'

const CONFIRMATION_WORD = 'excluir'

const REMOVED_DATA = [
  'nome (vira “Lead removido”)',
  'telefones e e-mail',
  'CPF, RG e PIS',
  'nome do pai e da mãe, naturalidade e data de nascimento',
  'endereço',
  'dados do cônjuge',
  'observações e a análise da IA',
]

const KEPT_DATA = ['vendas e comissões', 'interações da timeline', 'histórico de etapas', 'relatórios e metas (não mudam)']

/**
 * Remoção por anonimização (só diretor): para engano de cadastro ou pedido de LGPD. Não existe exclusão definitiva:
 * o registro fica, sem os dados pessoais, e só aparece no filtro Arquivados marcado como removido
 */
export function AnonymizeLeadDialog({
  open,
  onOpenChange,
  leadName,
  isPending,
  onConfirm,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  leadName: string
  isPending: boolean
  onConfirm: () => void
}) {
  const [confirmation, setConfirmation] = useState('')
  const isConfirmed = confirmation.trim().toLowerCase() === CONFIRMATION_WORD

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (isConfirmed && !isPending) onConfirm()
  }

  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next)
        if (!next) setConfirmation('')
      }}
    >
      <AlertDialogContent className="max-h-[90vh] w-[calc(100%-2rem)] gap-0 overflow-y-auto rounded-2xl border-[0.5px] border-line bg-paper p-0 ring-0 sm:max-w-md">
        <form onSubmit={handleSubmit}>
          <AlertDialogHeader className="p-4 sm:p-6">
            <AlertDialogTitle>Remover {leadName}?</AlertDialogTitle>
            <AlertDialogDescription>
              Use para cadastro feito por engano ou pedido de exclusão de dados (LGPD). Não dá para desfazer.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="space-y-4 px-4 pb-4 text-sm sm:px-6 sm:pb-6">
            <div className="rounded-[12px] bg-[#FFEBEE] p-3">
              <p className="font-medium text-danger">O que será apagado</p>
              <ul className="mt-1.5 list-disc space-y-0.5 pl-5 text-brand">
                {REMOVED_DATA.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-[12px] bg-canvas p-3">
              <p className="font-medium text-brand">O que continua</p>
              <ul className="mt-1.5 list-disc space-y-0.5 pl-5 text-muted-foreground">
                {KEPT_DATA.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <p className="mt-2 text-xs text-muted-foreground">
                As tarefas pendentes são canceladas. O lead some das listas e das buscas e aparece só no filtro
                Arquivados, marcado como removido.
              </p>
            </div>
            <div>
              <label htmlFor="anonymize-confirmation" className="mb-1.5 block text-[13px] font-medium text-brand">
                Para confirmar, digite {CONFIRMATION_WORD} abaixo
              </label>
              <input
                id="anonymize-confirmation"
                value={confirmation}
                onChange={(event) => setConfirmation(event.target.value)}
                autoComplete="off"
                className="w-full rounded-[12px] border-[1.5px] border-line bg-paper px-3 py-2.5 text-base text-brand outline-none focus:border-brand"
              />
            </div>
          </div>

          <AlertDialogFooter className="mx-0 mb-0 gap-2 rounded-b-2xl border-t-[0.5px] border-line bg-paper p-4 sm:p-6">
            <AlertDialogCancel className="h-11 rounded-[8px] border-[1.5px] border-line px-4 text-muted-foreground sm:h-10">
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              type="submit"
              disabled={!isConfirmed || isPending}
              className="h-11 rounded-[8px] bg-danger px-4 text-paper hover:bg-danger hover:opacity-90 sm:h-10"
            >
              {isPending ? 'Removendo...' : 'Remover dados do lead'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  )
}
