'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { toast } from '@/components/ui/toast'
import { DocumentsCard } from '@/features/documentos/components/documents-card'
import { SimulatorDialog } from '@/features/simulador/components/simulator-dialog'
import { DocumentsTab } from '@/features/documentos/components/documents-tab'
import { mapApiPropertyToProperty, type ApiProperty } from '@/features/empreendimentos/api'
import { mapApiTaskToTask, mapCompleteDataToDto, type ApiTask } from '@/features/tarefas/api'
import { invalidateMyDayQueries } from '@/features/meu-dia/invalidate-my-day-queries'
import { CompleteTaskModal, type CompleteTaskData } from '@/features/tarefas/components/complete-task-modal'
import { TaskDetailSheet } from '@/features/tarefas/components/task-detail-sheet'
import { documentsService } from '@/services/documents.service'
import { interactionsService } from '@/services/interactions.service'
import { leadsService, type LeadTimelineEvent } from '@/services/leads.service'
import { propertiesService } from '@/services/properties.service'
import { simulationsService } from '@/services/simulations.service'
import { tasksService } from '@/services/tasks.service'
import { usersService } from '@/services/users.service'
import type { Lead, LeadChecklist, LeadDocsSummary, Task, TaskType } from '@/types'
import { mapFormValuesToCreateLeadDto, type ApiLead } from '../../api-mapper'
import type { BrokerOption } from '../../lead-form/tab-basic-info'
import type { LeadFormValues } from '../../lead-form/schema'
import { NewLeadDialog } from '../../new-lead-dialog'
import { useMoveLeadToStage } from '../../use-move-lead-to-stage'
import { AiAnalysisDialog } from './ai-analysis-dialog'
import { CadenceCard } from './cadence-card'
import { mapApiLeadPropertiesToProperties } from './api'
import { DetailHeader } from './detail-header'
import { AnonymizeLeadDialog } from './anonymize-lead-dialog'
import { NewDevelopmentDialog } from '@/features/empreendimentos/new-development-dialog'
import { NewPropertyDialog } from '@/features/empreendimentos/new-property-dialog'
import { mapDevelopmentFormToDto } from '@/features/empreendimentos/api'
import { useHydrated } from '@/lib/use-hydrated'
import { useAuthStore } from '@/store/auth.store'
import { LinkedPropertiesTab } from './linked-properties-tab'
import { NewTaskDialog, type NewTaskFormValues } from './new-task-dialog'
import { RegistrationDataTab } from './registration-data-tab'
import { FinancialCard, NextTaskCard, ResponsibleCard, SummaryCard } from './sidebar-cards'
import { TasksTab } from './tasks-tab'
import { TimelineTab } from './timeline-tab'
import { pluralizar } from '@/lib/pluralizar'

const TABS = [
  { value: 'timeline', label: 'Timeline' },
  { value: 'dados', label: 'Dados cadastrais' },
  { value: 'tarefas', label: 'Tarefas' },
  { value: 'imoveis', label: 'Imóveis vinculados' },
  { value: 'documentos', label: 'Documentos' },
] as const

const tabTriggerClassName =
  'rounded-none border-transparent bg-transparent px-1 py-2.5 text-sm font-medium text-muted-foreground shadow-none after:bg-brand hover:text-muted-foreground data-active:border-transparent data-active:bg-transparent data-active:text-brand data-active:shadow-none'

function archivedLeadToastTitle(cancelledTasks: number) {
  if (cancelledTasks === 0) return 'Lead arquivado'
  return `Lead arquivado. ${pluralizar(cancelledTasks, 'tarefa pendente foi cancelada', 'tarefas pendentes foram canceladas')}.`
}

export function LeadDetailPage({ lead, apiLead }: { lead: Lead; apiLead: ApiLead }) {
  const router = useRouter()
  const isHydrated = useHydrated()
  // Remoção por anonimização: só diretor (o backend também confere)
  const isDirector = useAuthStore((state) => state.user?.role === 'diretor') && isHydrated
  const [isRemoveOpen, setIsRemoveOpen] = useState(false)
  // "Cadastrar imóvel" do Vincular imóvel vazio: cadastra aqui mesmo e já vincula ao lead
  const [creatingPropertyKind, setCreatingPropertyKind] = useState<'empreendimento' | 'revenda' | null>(null)
  const queryClient = useQueryClient()
  const { moveLead, markLost } = useMoveLeadToStage()

  const [activeTab, setActiveTab] = useState<string>('timeline')
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [editInitialTab, setEditInitialTab] = useState(0)
  const [isAiDialogOpen, setIsAiDialogOpen] = useState(false)
  const [isNewTaskDialogOpen, setIsNewTaskDialogOpen] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [completingTask, setCompletingTask] = useState<Task | null>(null)
  const [openingTask, setOpeningTask] = useState<Task | null>(null)
  const [newTaskId, setNewTaskId] = useState<string | null>(null)
  const [isSimulatorOpen, setIsSimulatorOpen] = useState(false)

  const { data: brokers } = useQuery<BrokerOption[]>({
    queryKey: ['users'],
    queryFn: () => usersService.findAll(),
  })
  const brokerOptions = (brokers ?? []).filter((user) => user.role !== 'administrativo')

  // Linha do tempo completa (interações, etapas, tarefas, imóveis, vendas, arquivamento) numa chamada só.
  // Invalidada por invalidateMyDayQueries (['lead-timeline']) depois de qualquer ação no lead
  const {
    data: timelineData,
    isLoading: isTimelineLoading,
    isError: isTimelineError,
  } = useQuery({
    queryKey: ['lead-timeline', lead.id],
    queryFn: () => leadsService.getTimeline(lead.id),
    meta: { silent: true },
  })
  // Sem o endpoint (API antiga no ar ou falha), cai nas interações que já vêm no GET /leads/:id, como antes
  const timelineEvents: LeadTimelineEvent[] = isTimelineError
    ? (apiLead.interactions ?? [])
        .map((interaction) => ({
          id: `interaction:${interaction.id}`,
          kind: 'interaction' as const,
          occurredAt: interaction.occurredAt,
          actor: interaction.user ? { id: interaction.user.id, name: interaction.user.name } : null,
          title: interaction.type,
          detail: interaction.notes,
          interactionType: interaction.type,
          interactionId: interaction.id,
        }))
        .sort((a, b) => b.occurredAt.localeCompare(a.occurredAt))
    : (timelineData ?? [])
  const linkedProperties = mapApiLeadPropertiesToProperties(apiLead.properties ?? [])

  const { data: tasksData, isLoading: isTasksLoading } = useQuery<{ data: ApiTask[] }>({
    queryKey: ['tasks', 'lead', lead.id],
    queryFn: () => tasksService.findAll({ leadId: lead.id, limit: '100' }),
  })
  const tasks = (tasksData?.data ?? []).map(mapApiTaskToTask)

  // Só lê o cache: quem busca (e gera o checklist) é a aba Documentos, ao abrir
  const { data: checklist } = useQuery<LeadChecklist>({
    queryKey: ['lead-docs', lead.id],
    queryFn: () => documentsService.getChecklist(lead.id),
    enabled: false,
  })
  const docs: LeadDocsSummary | null = checklist
    ? {
        requiredTotal: checklist.summary.requiredTotal,
        requiredApproved: checklist.summary.requiredApproved,
        received: checklist.summary.counts.recebido,
        pendingRequired: checklist.summary.pendingRequired,
      }
    : (apiLead.docs ?? null)

  const { data: incomeMatches } = useQuery<ApiProperty[]>({
    queryKey: ['properties', 'income-match', lead.income],
    queryFn: () => propertiesService.findByIncome(lead.income as number),
    enabled: lead.income !== undefined,
  })
  const linkedIds = new Set(linkedProperties.map((property) => property.id))

  // Linha "Imóvel de referência" do card Financeiro: silenciosa, sem imóveis, só com renda
  const { data: referenceSimulation } = useQuery({
    queryKey: ['simulation', 'lead-reference', lead.id, lead.income, lead.fgtsValue, lead.ownResources, lead.hasClt3Years],
    queryFn: () =>
      simulationsService.calculate({
        income: lead.income ?? 0,
        fgts: lead.fgtsValue ?? 0,
        ownResources: lead.ownResources ?? 0,
        hasClt3Years: lead.hasClt3Years,
        includeProperties: false,
      }),
    enabled: (lead.income ?? 0) > 0,
    staleTime: 5 * 60 * 1000,
    meta: { silent: true },
  })
  // Contagem sem o limite de 10 do income-match, mais quantos imóveis ficam fora por não ter faixa de renda
  const { data: incomeCoverage } = useQuery({
    queryKey: ['properties', 'income-coverage', lead.income],
    queryFn: () => propertiesService.incomeCoverage(lead.income as number),
    enabled: lead.income !== undefined,
    meta: { silent: true },
  })
  // Percentuais do tooltip do imóvel de referência: sempre de simulation.config.ts, via API
  const { data: simulationConfig } = useQuery({
    queryKey: ['simulation-config'],
    queryFn: simulationsService.getConfig,
    staleTime: Infinity,
    meta: { silent: true },
  })
  const incomeMatchCount = incomeCoverage?.matching ?? incomeMatches?.length ?? 0
  const suggestions = (incomeMatches ?? [])
    .map(mapApiPropertyToProperty)
    .filter((property) => !linkedIds.has(property.id))
    .slice(0, 2)

  function invalidateLead() {
    invalidateMyDayQueries(queryClient, lead.id)
  }

  function invalidateTasks() {
    invalidateMyDayQueries(queryClient, lead.id)
  }

  const updateLead = useMutation({
    mutationFn: (dto: Record<string, unknown>) => leadsService.update(lead.id, dto),
    onSuccess: () => {
      invalidateLead()
      toast.add({ title: 'Lead atualizado com sucesso!', type: 'success' })
    },
    onError: () => {
      toast.add({ title: 'Não foi possível salvar as alterações', type: 'error' })
    },
  })

  const archiveLead = useMutation({
    mutationFn: () => leadsService.archive(lead.id),
    onSuccess: ({ cancelledTasks = 0 }) => {
      // As pendentes do lead foram canceladas: some de /tarefas, Meu dia, Dashboard e leads
      invalidateMyDayQueries(queryClient, lead.id)
      toast.add({ title: archivedLeadToastTitle(cancelledTasks), type: 'success' })
      router.push('/leads')
    },
    onError: () => {
      toast.add({ title: 'Não foi possível arquivar o lead', type: 'error' })
    },
  })

  const anonymizeLead = useMutation({
    mutationFn: () => leadsService.anonymize(lead.id),
    onSuccess: () => {
      invalidateMyDayQueries(queryClient, lead.id)
      setIsRemoveOpen(false)
      toast.add({ title: 'Dados do lead removidos', description: 'Vendas, interações e histórico continuam.', type: 'success' })
      router.push('/leads')
    },
    onError: () => toast.add({ title: 'Não foi possível remover o lead', type: 'error' }),
  })

  const createInteraction = useMutation({
    mutationFn: (dto: Record<string, unknown>) => interactionsService.create(dto),
    onSuccess: () => invalidateLead(),
    onError: () => {
      toast.add({ title: 'Não foi possível registrar a interação', type: 'error' })
    },
  })

  const deleteInteraction = useMutation({
    mutationFn: (id: string) => interactionsService.remove(id),
    onSuccess: () => invalidateLead(),
    onError: () => {
      toast.add({ title: 'Não foi possível excluir a interação', type: 'error' })
    },
  })

  const createTask = useMutation({
    mutationFn: (dto: Record<string, unknown>) => tasksService.create(dto),
    onSuccess: (created: ApiTask) => {
      invalidateTasks()
      setNewTaskId(created.id)
      setTimeout(() => setNewTaskId((current) => (current === created.id ? null : current)), 2000)
    },
    onError: () => {
      toast.add({ title: 'Não foi possível criar a tarefa', type: 'error' })
    },
  })

  const updateTask = useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: Record<string, unknown> }) => tasksService.update(id, dto),
    onSuccess: () => {
      invalidateTasks()
      toast.add({ title: 'Tarefa atualizada com sucesso!', type: 'success' })
    },
    onError: () => {
      toast.add({ title: 'Não foi possível salvar as alterações', type: 'error' })
    },
  })

  const completeTask = useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: Record<string, unknown> }) => tasksService.complete(id, dto),
    onSuccess: () => {
      invalidateTasks()
      toast.add({ title: 'Tarefa concluída!', type: 'success' })
    },
    onError: () => {
      toast.add({ title: 'Não foi possível concluir a tarefa', type: 'error' })
    },
  })

  const cancelTask = useMutation({
    mutationFn: (id: string) => tasksService.cancel(id),
    onSuccess: () => {
      invalidateTasks()
      toast.add({ title: 'Tarefa cancelada', type: 'success' })
    },
    onError: () => {
      toast.add({ title: 'Não foi possível cancelar a tarefa', type: 'error' })
    },
  })

  const linkProperty = useMutation({
    mutationFn: (propertyId: string) => propertiesService.linkLead(propertyId, lead.id),
    onSuccess: () => {
      invalidateLead()
      toast.add({ title: 'Imóvel vinculado', type: 'success' })
    },
    onError: () => {
      toast.add({ title: 'Não foi possível vincular o imóvel', type: 'error' })
    },
  })

  async function createAndLinkProperty(dto: Record<string, unknown>) {
    try {
      const created: { id: string } = await propertiesService.create(dto)
      queryClient.invalidateQueries({ queryKey: ['properties'] })
      await propertiesService.linkLead(created.id, lead.id)
      invalidateLead()
      toast.add({ title: 'Imóvel cadastrado e vinculado ao lead', type: 'success' })
    } catch (error) {
      toast.add({ title: 'Não foi possível cadastrar o imóvel', type: 'error' })
      // O formulário continua aberto (o erro de código, se houver, aparece no próprio campo)
      throw error
    }
  }

  const unlinkProperty = useMutation({
    mutationFn: (propertyId: string) => propertiesService.unlinkLead(propertyId, lead.id),
    onSuccess: () => {
      invalidateLead()
      toast.add({ title: 'Imóvel desvinculado', type: 'success' })
    },
    onError: () => {
      toast.add({ title: 'Não foi possível desvincular o imóvel', type: 'error' })
    },
  })

  async function handleSubmitLead(data: LeadFormValues) {
    await updateLead.mutateAsync(mapFormValuesToCreateLeadDto(data))
  }

  function openEdit(tabIndex = 0) {
    setEditInitialTab(tabIndex)
    setIsEditDialogOpen(true)
  }

  function openNewTaskDialog() {
    setEditingTask(null)
    setIsNewTaskDialogOpen(true)
  }

  function openEditTaskDialog(task: Task) {
    setEditingTask(task)
    setIsNewTaskDialogOpen(true)
  }

  function handleSaveTask(data: NewTaskFormValues, taskId?: string) {
    const dto = {
      title: data.title,
      description: data.description || undefined,
      type: data.type,
      priority: data.priority,
      dueDate: new Date(data.dueDate).toISOString(),
    }
    if (taskId) {
      updateTask.mutate({ id: taskId, dto })
    } else {
      createTask.mutate({ ...dto, leadId: lead.id, assignedTo: lead.ownerId, hasNextTask: false })
    }
  }

  function handleConfirmComplete(data: CompleteTaskData) {
    if (!completingTask) return
    completeTask.mutate({ id: completingTask.id, dto: mapCompleteDataToDto(data) })
    setCompletingTask(null)
  }

  function handleCreateInteraction(data: { type: TaskType; notes: string }) {
    createInteraction.mutate({ leadId: lead.id, type: data.type, notes: data.notes })
  }

  return (
    <div className="space-y-6">
      <DetailHeader
        lead={lead}
        onEdit={() => openEdit(0)}
        onTransfer={() => console.log('Transferir corretor', lead.id)}
        onMarkAsLost={() => markLost(lead)}
        onArchive={() => archiveLead.mutate()}
        onRemove={isDirector ? () => setIsRemoveOpen(true) : undefined}
        onSelectStage={(stage) => moveLead(lead, stage)}
      />
      <NewPropertyDialog
        open={creatingPropertyKind === 'revenda'}
        onOpenChange={(open) => !open && setCreatingPropertyKind(null)}
        onSubmitProperty={createAndLinkProperty}
        brokers={brokerOptions}
      />
      <NewDevelopmentDialog
        open={creatingPropertyKind === 'empreendimento'}
        onOpenChange={(open) => !open && setCreatingPropertyKind(null)}
        onSubmitDevelopment={(data) => createAndLinkProperty(mapDevelopmentFormToDto(data))}
        brokers={brokerOptions}
      />
      <AnonymizeLeadDialog
        open={isRemoveOpen}
        onOpenChange={setIsRemoveOpen}
        leadName={lead.name}
        isPending={anonymizeLead.isPending}
        onConfirm={() => anonymizeLead.mutate()}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="order-2 lg:order-1 lg:col-span-2">
          <Tabs
            value={activeTab}
            onValueChange={(value) => {
              if (typeof value === 'string') setActiveTab(value)
            }}
          >
            <TabsList
              variant="line"
              className="h-auto w-full justify-start gap-4 overflow-x-auto border-b-[0.5px] border-line bg-transparent p-0"
            >
              {TABS.map((tab) => (
                <TabsTrigger key={tab.value} value={tab.value} className={tabTriggerClassName}>
                  {tab.label}
                  {tab.value === 'documentos' && docs && docs.requiredTotal > 0 && (
                    <span className="ml-1.5 rounded-full bg-canvas px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground">
                      {docs.requiredApproved}/{docs.requiredTotal}
                    </span>
                  )}
                </TabsTrigger>
              ))}
            </TabsList>

            <TabsContent value="timeline" className="mt-4">
              <TimelineTab
                events={timelineEvents}
                isLoading={isTimelineLoading}
                isSaving={createInteraction.isPending}
                onCreate={handleCreateInteraction}
                onDelete={(id) => deleteInteraction.mutate(id)}
              />
            </TabsContent>
            <TabsContent value="dados" className="mt-4">
              <RegistrationDataTab lead={lead} onEdit={openEdit} />
            </TabsContent>
            <TabsContent value="tarefas" className="mt-4">
              {isTasksLoading ? (
                <div className="space-y-3">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <Skeleton key={i} className="h-20 rounded-[16px]" />
                  ))}
                </div>
              ) : (
                <TasksTab
                  tasks={tasks}
                  newTaskId={newTaskId}
                  onOpenNewTask={openNewTaskDialog}
                  onCompleteRequest={setCompletingTask}
                  onDelete={(id) => cancelTask.mutate(id)}
                  onOpenDetail={setOpeningTask}
                />
              )}
            </TabsContent>
            <TabsContent value="documentos" className="mt-4">
              <DocumentsTab lead={lead} />
            </TabsContent>
            <TabsContent value="imoveis" className="mt-4">
              <LinkedPropertiesTab
                linkedProperties={linkedProperties}
                suggestions={suggestions}
                onLink={(property) => linkProperty.mutate(property.id)}
                onUnlink={(propertyId) => unlinkProperty.mutate(propertyId)}
                onCreateProperty={setCreatingPropertyKind}
              />
            </TabsContent>
          </Tabs>
        </div>

        <div className="order-1 space-y-4 lg:order-2 lg:col-span-1">
          <SummaryCard lead={lead} onAnalyze={() => setIsAiDialogOpen(true)} />
          <FinancialCard
            lead={lead}
            matchCount={incomeMatchCount}
            withoutIncomeRange={incomeCoverage?.withoutIncomeRange}
            referenceValue={(lead.income ?? 0) > 0 ? referenceSimulation?.maxPurchaseValue : undefined}
            simulationDefaults={simulationConfig?.defaults}
            onSimulate={() => setIsSimulatorOpen(true)}
          />
          <ResponsibleCard lead={lead} onTransfer={() => console.log('Transferir corretor', lead.id)} />
          <NextTaskCard
            tasks={tasks}
            onComplete={setCompletingTask}
            onScheduleNew={openNewTaskDialog}
            onOpenDetail={setOpeningTask}
          />
          <CadenceCard leadId={lead.id} onOpenTask={setOpeningTask} onAddTask={openNewTaskDialog} />
          <DocumentsCard docs={docs} onOpen={() => setActiveTab('documentos')} />
        </div>
      </div>

      <NewLeadDialog
        open={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
        lead={lead}
        initialTab={editInitialTab}
        brokers={brokerOptions}
        onSubmitLead={handleSubmitLead}
      />
      <SimulatorDialog
        open={isSimulatorOpen}
        onOpenChange={setIsSimulatorOpen}
        lead={lead}
        linkedPropertyIds={linkedProperties.map((property) => property.id)}
      />
      <AiAnalysisDialog open={isAiDialogOpen} onOpenChange={setIsAiDialogOpen} leadId={lead.id} />
      <NewTaskDialog
        open={isNewTaskDialogOpen}
        onOpenChange={(next) => {
          setIsNewTaskDialogOpen(next)
          if (!next) setEditingTask(null)
        }}
        task={editingTask}
        onSave={handleSaveTask}
      />
      <CompleteTaskModal
        task={completingTask}
        open={completingTask !== null}
        onClose={() => setCompletingTask(null)}
        onConfirm={handleConfirmComplete}
      />
      <TaskDetailSheet
        task={openingTask}
        open={openingTask !== null}
        onOpenChange={(next) => !next && setOpeningTask(null)}
        onComplete={setCompletingTask}
        onEdit={openEditTaskDialog}
        onCancel={(id) => cancelTask.mutate(id)}
      />
    </div>
  )
}
