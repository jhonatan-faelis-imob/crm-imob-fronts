import type { ApiProperty } from '@/features/empreendimentos/api'
import { mapApiPropertyToProperty } from '@/features/empreendimentos/api'
import type { Property } from '@/types'

export interface ApiInteraction {
  id: string
  organizationId: string
  leadId: string
  userId: string
  type: string
  notes: string
  occurredAt: string
  createdAt: string
  user?: { id: string; name: string; avatarUrl: string | null } | null
}

export interface ApiLeadProperty {
  id: string
  propertyId: string
  notes: string | null
  property: ApiProperty
}

export function mapApiLeadPropertiesToProperties(items: ApiLeadProperty[]): Property[] {
  return items.map((item) => mapApiPropertyToProperty(item.property))
}
