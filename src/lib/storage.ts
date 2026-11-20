import { Contact, Company, Deal, Task, Activity, ActivityType } from '@/types/crm';
import { v4 as uuidv4 } from 'uuid';

function getAll<T>(key: string): T[] {
  if (typeof window === 'undefined') return [];
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : [];
}

function save<T>(key: string, items: T[]) {
  localStorage.setItem(key, JSON.stringify(items));
}

export const storage = {
  contacts: {
    getAll: () => getAll<Contact>('crm_contacts'),
    create: (data: Omit<Contact, 'id' | 'createdAt' | 'updatedAt'>): Contact => {
      const contacts = getAll<Contact>('crm_contacts');
      const contact: Contact = {
        ...data,
        id: uuidv4(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      contacts.push(contact);
      save('crm_contacts', contacts);
      return contact;
    },
    update: (id: string, data: Partial<Contact>): Contact | null => {
      const contacts = getAll<Contact>('crm_contacts');
      const idx = contacts.findIndex(c => c.id === id);
      if (idx === -1) return null;
      contacts[idx] = { ...contacts[idx], ...data, updatedAt: new Date().toISOString() };
      save('crm_contacts', contacts);
      return contacts[idx];
    },
    delete: (id: string) => {
      const contacts = getAll<Contact>('crm_contacts').filter(c => c.id !== id);
      save('crm_contacts', contacts);
    },
  },
  companies: {
    getAll: () => getAll<Company>('crm_companies'),
    create: (data: Omit<Company, 'id' | 'createdAt' | 'updatedAt'>): Company => {
      const companies = getAll<Company>('crm_companies');
      const company: Company = {
        ...data,
        id: uuidv4(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      companies.push(company);
      save('crm_companies', companies);
      return company;
    },
    update: (id: string, data: Partial<Company>): Company | null => {
      const companies = getAll<Company>('crm_companies');
      const idx = companies.findIndex(c => c.id === id);
      if (idx === -1) return null;
      companies[idx] = { ...companies[idx], ...data, updatedAt: new Date().toISOString() };
      save('crm_companies', companies);
      return companies[idx];
    },
    delete: (id: string) => {
      const companies = getAll<Company>('crm_companies').filter(c => c.id !== id);
      save('crm_companies', companies);
    },
  },
  deals: {
    getAll: () => getAll<Deal>('crm_deals'),
    create: (data: Omit<Deal, 'id' | 'createdAt' | 'updatedAt'>): Deal => {
      const deals = getAll<Deal>('crm_deals');
      const deal: Deal = {
        ...data,
        id: uuidv4(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      deals.push(deal);
      save('crm_deals', deals);
      storage.activities.log('note', `Utworzono szanse: ${deal.title}`, deal.contactId, deal.id);
      return deal;
    },
    update: (id: string, data: Partial<Deal>): Deal | null => {
      const deals = getAll<Deal>('crm_deals');
      const idx = deals.findIndex(d => d.id === id);
      if (idx === -1) return null;
      deals[idx] = { ...deals[idx], ...data, updatedAt: new Date().toISOString() };
      save('crm_deals', deals);
      return deals[idx];
    },
    delete: (id: string) => {
      const deals = getAll<Deal>('crm_deals').filter(d => d.id !== id);
      save('crm_deals', deals);
    },
  },
  tasks: {
    getAll: () => getAll<Task>('crm_tasks'),
    create: (data: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>): Task => {
      const tasks = getAll<Task>('crm_tasks');
      const task: Task = {
        ...data,
        id: uuidv4(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      tasks.push(task);
      save('crm_tasks', tasks);
      return task;
    },
    update: (id: string, data: Partial<Task>): Task | null => {
      const tasks = getAll<Task>('crm_tasks');
      const idx = tasks.findIndex(t => t.id === id);
      if (idx === -1) return null;
      tasks[idx] = { ...tasks[idx], ...data, updatedAt: new Date().toISOString() };
      save('crm_tasks', tasks);
      return tasks[idx];
    },
    delete: (id: string) => {
      const tasks = getAll<Task>('crm_tasks').filter(t => t.id !== id);
      save('crm_tasks', tasks);
    },
  },
  activities: {
    getAll: () => getAll<Activity>('crm_activities'),
    log: (type: ActivityType, description: string, contactId: string = '', dealId: string = '') => {
      const activities = getAll<Activity>('crm_activities');
      const activity: Activity = {
        id: uuidv4(),
        type,
        description,
        contactId,
        dealId,
        createdAt: new Date().toISOString(),
      };
      activities.unshift(activity);
      save('crm_activities', activities);
      return activity;
    },
    getRecent: (limit: number = 10): Activity[] => {
      return getAll<Activity>('crm_activities').slice(0, limit);
    },
  },
};
