import { Plus, Trash2, UserRound } from 'lucide-react'
import { useState } from 'react'
import { useFieldArray, useFormContext } from 'react-hook-form'
import { PreponentForm } from './preponent-form'
import { PREPONENT_RELATION_META } from './options'
import type { LeadFormValues, PreponentInputValues } from './schema'
import { pluralizar } from '@/lib/pluralizar'
import { InfoHint } from '@/components/ui/info-hint'

export function TabPreponents() {
  const { control } = useFormContext<LeadFormValues>()
  const { fields, append, remove } = useFieldArray({ control, name: 'preponents' })
  const [isFormOpen, setIsFormOpen] = useState(false)

  function handleAdd(values: PreponentInputValues) {
    append({ id: crypto.randomUUID(), ...values })
    setIsFormOpen(false)
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1">
          <p className="text-sm text-muted-foreground">
            {fields.length === 0
              ? 'Nenhum preponente adicionado'
              : pluralizar(fields.length, 'preponente adicionado', 'preponentes adicionados')}
          </p>
          <InfoHint label="O que são preponentes">
            Preponentes são as pessoas que compõem renda com o cliente no financiamento (cônjuge, familiar ou
            sócio). A renda delas soma na análise de crédito, e os documentos delas também são pedidos.
          </InfoHint>
        </div>
        {!isFormOpen && (
          <button
            type="button"
            onClick={() => setIsFormOpen(true)}
            className="inline-flex items-center gap-2 rounded-[8px] bg-brand px-4 py-2.5 text-sm font-medium text-paper transition-colors hover:bg-ink"
          >
            <Plus className="h-4 w-4" />
            Novo preponente
          </button>
        )}
      </div>

      {isFormOpen && <PreponentForm onAdd={handleAdd} onClose={() => setIsFormOpen(false)} />}

      {fields.length > 0 && (
        <ul className="space-y-2">
          {fields.map((field, index) => (
            <li
              key={field.id}
              className="flex items-center justify-between rounded-[16px] border-[0.5px] border-line bg-paper p-4"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-line text-brand">
                  <UserRound className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-sm font-medium text-brand">{field.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {PREPONENT_RELATION_META[field.relation]} · {field.cpf}
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Remover preponente"
                onClick={() => remove(index)}
                className="rounded-[8px] p-2 text-muted-foreground hover:bg-[#FFEBEE] hover:text-danger"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
