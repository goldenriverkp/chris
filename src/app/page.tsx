'use client';

import { useEffect, useState } from 'react';
import { Users, Building2, Kanban, CheckSquare, Phone, Mail, Calendar, FileText } from 'lucide-react';
import { storage } from '@/lib/storage';
import { formatCurrency, formatDateTime } from '@/lib/utils';
import { Activity, Contact, Company, Deal, Task } from '@/types/crm';

const activityIcons: Record<string, typeof Phone> = {
  call: Phone,
  email: Mail,
  meeting: Calendar,
  note: FileText,
};

const activityColors: Record<string, string> = {
  call: 'bg-green-100 text-green-600',
  email: 'bg-blue-100 text-blue-600',
  meeting: 'bg-purple-100 text-purple-600',
  note: 'bg-gray-100 text-gray-600',
};

export default function Dashboard() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [deals, setDeals] = useState<Deal[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);

  useEffect(() => {
    setContacts(storage.contacts.getAll());
    setCompanies(storage.companies.getAll());
    setDeals(storage.deals.getAll());
    setTasks(storage.tasks.getAll());
    setActivities(storage.activities.getRecent(5));
  }, []);

  const openDeals = deals.filter(d => d.stage !== 'closed_won' && d.stage !== 'closed_lost');
  const pendingTasks = tasks.filter(t => t.status !== 'done');
  const pipelineValue = openDeals.reduce((sum, d) => sum + d.value, 0);

  const stats = [
    { label: 'Kontakty', value: contacts.length, icon: Users, color: 'bg-blue-50 text-blue-600' },
    { label: 'Firmy', value: companies.length, icon: Building2, color: 'bg-emerald-50 text-emerald-600' },
    { label: 'Otwarte szanse', value: openDeals.length, icon: Kanban, color: 'bg-purple-50 text-purple-600' },
    { label: 'Zadania', value: pendingTasks.length, icon: CheckSquare, color: 'bg-orange-50 text-orange-600' },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Dashboard</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map(stat => (
          <div key={stat.label} className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-gray-500">{stat.label}</span>
              <div className={`p-2 rounded-lg ${stat.color}`}>
                <stat.icon className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 mb-8">
        <span className="text-sm font-medium text-gray-500">Wartosc pipeline</span>
        <p className="text-3xl font-bold text-gray-900 mt-1">{formatCurrency(pipelineValue)}</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-5 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">Ostatnia aktywnosc</h2>
        </div>
        {activities.length === 0 ? (
          <p className="p-5 text-sm text-gray-500">Brak aktywnosci</p>
        ) : (
          <div className="divide-y divide-gray-50">
            {activities.map(activity => {
              const Icon = activityIcons[activity.type] || FileText;
              const colorClass = activityColors[activity.type] || activityColors.note;
              return (
                <div key={activity.id} className="flex items-center gap-4 p-4">
                  <div className={`p-2 rounded-lg ${colorClass}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-900 truncate">{activity.description}</p>
                    <p className="text-xs text-gray-500">{formatDateTime(activity.createdAt)}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
