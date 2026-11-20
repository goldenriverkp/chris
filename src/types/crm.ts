export interface Contact {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  company: string;
  position: string;
  tags: string[];
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface Company {
  id: string;
  name: string;
  industry: string;
  website: string;
  phone: string;
  address: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export type DealStage = 'lead' | 'qualified' | 'proposal' | 'negotiation' | 'closed_won' | 'closed_lost';

export interface Deal {
  id: string;
  title: string;
  value: number;
  stage: DealStage;
  probability: number;
  companyId: string;
  contactId: string;
  expectedCloseDate: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export type TaskPriority = 'low' | 'medium' | 'high';
export type TaskStatus = 'todo' | 'in_progress' | 'done';

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate: string;
  contactId: string;
  dealId: string;
  createdAt: string;
  updatedAt: string;
}

export type ActivityType = 'call' | 'email' | 'meeting' | 'note';

export interface Activity {
  id: string;
  type: ActivityType;
  description: string;
  contactId: string;
  dealId: string;
  createdAt: string;
}

export const DEAL_STAGES: { value: DealStage; label: string; color: string }[] = [
  { value: 'lead', label: 'Lead', color: 'bg-gray-100 text-gray-700' },
  { value: 'qualified', label: 'Kwalifikacja', color: 'bg-blue-100 text-blue-700' },
  { value: 'proposal', label: 'Oferta', color: 'bg-yellow-100 text-yellow-700' },
  { value: 'negotiation', label: 'Negocjacje', color: 'bg-orange-100 text-orange-700' },
  { value: 'closed_won', label: 'Wygrana', color: 'bg-green-100 text-green-700' },
  { value: 'closed_lost', label: 'Przegrana', color: 'bg-red-100 text-red-700' },
];

export const TASK_PRIORITIES: { value: TaskPriority; label: string; color: string }[] = [
  { value: 'low', label: 'Niski', color: 'bg-gray-100 text-gray-700' },
  { value: 'medium', label: 'Sredni', color: 'bg-yellow-100 text-yellow-700' },
  { value: 'high', label: 'Wysoki', color: 'bg-red-100 text-red-700' },
];
