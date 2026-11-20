'use client';

import { useState, useEffect } from 'react';
import { Activity as ActivityIcon, Plus, Phone, Mail, Calendar, FileText } from 'lucide-react';
import Modal from '@/components/Modal';
import EmptyState from '@/components/EmptyState';
import { storage } from '@/lib/storage';
import { formatDateTime } from '@/lib/utils';
import type { Activity, ActivityType, Contact, Deal } from '@/types/crm';

const TYPE_CONFIG: Record<ActivityType, { label: string; icon: typeof Phone; color: string; bg: string }> = {
  call: { label: 'Rozmowa', icon: Phone, color: 'text-green-600', bg: 'bg-green-100' },
  email: { label: 'E-mail', icon: Mail, color: 'text-blue-600', bg: 'bg-blue-100' },
  meeting: { label: 'Spotkanie', icon: Calendar, color: 'text-purple-600', bg: 'bg-purple-100' },
  note: { label: 'Notatka', icon: FileText, color: 'text-gray-600', bg: 'bg-gray-100' },
};

const FILTERS: { value: ActivityType | 'all'; label: string }[] = [
  { value: 'all', label: 'Wszystkie' },
  { value: 'call', label: 'Rozmowy' },
  { value: 'email', label: 'E-mail' },
  { value: 'meeting', label: 'Spotkania' },
  { value: 'note', label: 'Notatki' },
];

export default function ActivitiesPage() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [deals, setDeals] = useState<Deal[]>([]);
  const [filter, setFilter] = useState<ActivityType | 'all'>('all');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ type: 'call' as ActivityType, description: '', contactId: '', dealId: '' });

  useEffect(() => {
    setActivities(storage.activities.getAll());
    setContacts(storage.contacts.getAll());
    setDeals(storage.deals.getAll());
  }, []);

  const filtered = filter === 'all' ? activities : activities.filter(a => a.type === filter);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    storage.activities.log(form.type, form.description, form.contactId, form.dealId);
    setActivities(storage.activities.getAll());
    setForm({ type: 'call', description: '', contactId: '', dealId: '' });
    setShowModal(false);
  }

  function contactName(id: string) {
    const c = contacts.find(c => c.id === id);
    return c ? `${c.firstName} ${c.lastName}` : null;
  }

  function dealTitle(id: string) {
    const d = deals.find(d => d.id === id);
    return d ? d.title : null;
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Aktywnosci</h1>
          <p className="text-sm text-gray-500 mt-1">{filtered.length} aktywnosci</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700"
        >
          <Plus className="w-4 h-4" />
          Nowa aktywnosc
        </button>
      </div>

      <div className="flex gap-2 mb-6 flex-wrap">
        {FILTERS.map(f => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value)}
            className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-colors ${
              filter === f.value
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={ActivityIcon}
          title="Brak aktywnosci"
          description="Zaloguj pierwsza aktywnosc, aby rozpoczac sledzenie historii kontaktow."
          action={{ label: 'Nowa aktywnosc', onClick: () => setShowModal(true) }}
        />
      ) : (
        <div className="relative pl-8">
          <div className="absolute left-3.5 top-2 bottom-2 w-0.5 bg-gray-200" />
          <div className="space-y-4">
            {filtered.map(activity => {
              const config = TYPE_CONFIG[activity.type];
              const Icon = config.icon;
              const cName = activity.contactId ? contactName(activity.contactId) : null;
              const dTitle = activity.dealId ? dealTitle(activity.dealId) : null;

              return (
                <div key={activity.id} className="relative flex gap-4">
                  <div className={`absolute -left-8 w-7 h-7 rounded-full flex items-center justify-center ${config.bg} ring-4 ring-gray-50`}>
                    <Icon className={`w-3.5 h-3.5 ${config.color}`} />
                  </div>
                  <div className="bg-white rounded-lg border border-gray-200 p-4 flex-1 shadow-sm">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${config.bg} ${config.color}`}>
                        {config.label}
                      </span>
                      <span className="text-xs text-gray-400 whitespace-nowrap">
                        {formatDateTime(activity.createdAt)}
                      </span>
                    </div>
                    <p className="text-sm text-gray-700 mt-2">{activity.description}</p>
                    {(cName || dTitle) && (
                      <div className="flex flex-wrap gap-2 mt-3">
                        {cName && (
                          <span className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full">
                            {cName}
                          </span>
                        )}
                        {dTitle && (
                          <span className="text-xs bg-purple-50 text-purple-700 px-2 py-0.5 rounded-full">
                            {dTitle}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <Modal open={showModal} onClose={() => setShowModal(false)} title="Nowa aktywnosc">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Typ</label>
            <select
              value={form.type}
              onChange={e => setForm({ ...form, type: e.target.value as ActivityType })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
            >
              <option value="call">Rozmowa telefoniczna</option>
              <option value="email">E-mail</option>
              <option value="meeting">Spotkanie</option>
              <option value="note">Notatka</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Opis</label>
            <textarea
              value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
              required
              rows={3}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
              placeholder="Opisz aktywnosc..."
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Kontakt</label>
            <select
              value={form.contactId}
              onChange={e => setForm({ ...form, contactId: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
            >
              <option value="">-- Brak --</option>
              {contacts.map(c => (
                <option key={c.id} value={c.id}>{c.firstName} {c.lastName}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Szansa</label>
            <select
              value={form.dealId}
              onChange={e => setForm({ ...form, dealId: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
            >
              <option value="">-- Brak --</option>
              {deals.map(d => (
                <option key={d.id} value={d.id}>{d.title}</option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setShowModal(false)}
              className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg"
            >
              Anuluj
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700"
            >
              Zapisz
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
