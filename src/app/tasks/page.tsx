'use client';

import { useState, useEffect, useMemo } from 'react';
import { CheckSquare, Plus, Search, Pencil, Trash2 } from 'lucide-react';
import Modal from '@/components/Modal';
import EmptyState from '@/components/EmptyState';
import { storage } from '@/lib/storage';
import { formatDate, cn } from '@/lib/utils';
import { Task, TaskPriority, TaskStatus, Contact, Deal, TASK_PRIORITIES } from '@/types/crm';

type FilterTab = 'all' | TaskStatus;

const TABS: { value: FilterTab; label: string }[] = [
  { value: 'all', label: 'Wszystkie' },
  { value: 'todo', label: 'Do zrobienia' },
  { value: 'in_progress', label: 'W toku' },
  { value: 'done', label: 'Ukonczone' },
];

const STATUS_OPTIONS: { value: TaskStatus; label: string }[] = [
  { value: 'todo', label: 'Do zrobienia' },
  { value: 'in_progress', label: 'W toku' },
  { value: 'done', label: 'Ukonczone' },
];

const emptyForm = {
  title: '',
  description: '',
  priority: 'medium' as TaskPriority,
  status: 'todo' as TaskStatus,
  dueDate: '',
  contactId: '',
  dealId: '',
};

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [deals, setDeals] = useState<Deal[]>([]);
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState<FilterTab>('all');
  const [showModal, setShowModal] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  useEffect(() => {
    setTasks(storage.tasks.getAll());
    setContacts(storage.contacts.getAll());
    setDeals(storage.deals.getAll());
  }, []);

  const counts = useMemo(() => {
    const c = { all: tasks.length, todo: 0, in_progress: 0, done: 0 };
    tasks.forEach(t => { c[t.status]++; });
    return c;
  }, [tasks]);

  const filtered = useMemo(() => {
    let list = tasks;
    if (tab !== 'all') list = list.filter(t => t.status === tab);
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(t => t.title.toLowerCase().includes(q));
    }
    return list.sort((a, b) => {
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      return a.dueDate.localeCompare(b.dueDate);
    });
  }, [tasks, tab, search]);

  function isOverdue(task: Task) {
    if (!task.dueDate || task.status === 'done') return false;
    return new Date(task.dueDate) < new Date(new Date().toDateString());
  }

  function openCreate() {
    setEditingTask(null);
    setForm(emptyForm);
    setShowModal(true);
  }

  function openEdit(task: Task) {
    setEditingTask(task);
    setForm({
      title: task.title,
      description: task.description,
      priority: task.priority,
      status: task.status,
      dueDate: task.dueDate,
      contactId: task.contactId,
      dealId: task.dealId,
    });
    setShowModal(true);
  }

  function handleSave() {
    if (!form.title.trim()) return;
    if (editingTask) {
      storage.tasks.update(editingTask.id, form);
    } else {
      storage.tasks.create(form);
    }
    setTasks(storage.tasks.getAll());
    setShowModal(false);
  }

  function toggleDone(task: Task) {
    const newStatus: TaskStatus = task.status === 'done' ? 'todo' : 'done';
    storage.tasks.update(task.id, { status: newStatus });
    setTasks(storage.tasks.getAll());
  }

  function handleDelete() {
    if (!deleteId) return;
    storage.tasks.delete(deleteId);
    setTasks(storage.tasks.getAll());
    setDeleteId(null);
  }

  function priorityBadge(p: TaskPriority) {
    const cfg = TASK_PRIORITIES.find(tp => tp.value === p);
    if (!cfg) return null;
    return <span className={cn('px-2 py-0.5 rounded-full text-xs font-medium', cfg.color)}>{cfg.label}</span>;
  }

  const contactName = (id: string) => {
    const c = contacts.find(c => c.id === id);
    return c ? `${c.firstName} ${c.lastName}` : '';
  };

  const dealTitle = (id: string) => {
    const d = deals.find(d => d.id === id);
    return d ? d.title : '';
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Zadania</h1>
          <p className="text-sm text-gray-500 mt-1">
            {tasks.length} {tasks.length === 1 ? 'zadanie' : tasks.length < 5 ? 'zadania' : 'zadan'}
          </p>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 px-4 py-2 bg-orange-600 text-white text-sm font-medium rounded-lg hover:bg-orange-700"
        >
          <Plus className="w-4 h-4" /> Nowe zadanie
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Szukaj zadania..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
          />
        </div>
      </div>

      <div className="flex gap-1 mb-6 overflow-x-auto">
        {TABS.map(t => (
          <button
            key={t.value}
            onClick={() => setTab(t.value)}
            className={cn(
              'px-4 py-2 text-sm font-medium rounded-lg whitespace-nowrap transition-colors',
              tab === t.value ? 'bg-orange-100 text-orange-700' : 'text-gray-600 hover:bg-gray-100'
            )}
          >
            {t.label} <span className="ml-1 text-xs opacity-70">({counts[t.value]})</span>
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={CheckSquare}
          title="Brak zadan"
          description="Dodaj swoje pierwsze zadanie, aby sledzic postepy."
          action={{ label: '+ Nowe zadanie', onClick: openCreate }}
        />
      ) : (
        <div className="space-y-2">
          {filtered.map(task => (
            <div
              key={task.id}
              className={cn(
                'bg-white rounded-lg border border-gray-200 p-4 flex items-start gap-3',
                isOverdue(task) && 'border-l-4 border-l-red-500'
              )}
            >
              <button
                onClick={() => toggleDone(task)}
                className={cn(
                  'mt-0.5 w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 transition-colors',
                  task.status === 'done'
                    ? 'bg-orange-600 border-orange-600 text-white'
                    : 'border-gray-300 hover:border-orange-400'
                )}
              >
                {task.status === 'done' && <CheckSquare className="w-3 h-3" />}
              </button>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className={cn('font-medium text-gray-900', task.status === 'done' && 'line-through text-gray-400')}>
                    {task.title}
                  </span>
                  {priorityBadge(task.priority)}
                  {isOverdue(task) && (
                    <span className="text-xs text-red-600 font-medium">(zalegly)</span>
                  )}
                </div>
                {task.description && (
                  <p className="text-sm text-gray-500 mt-1 truncate">{task.description}</p>
                )}
                <div className="flex items-center gap-4 mt-2 text-xs text-gray-400">
                  {task.dueDate && <span>Termin: {formatDate(task.dueDate)}</span>}
                  {task.contactId && contactName(task.contactId) && (
                    <span>Kontakt: {contactName(task.contactId)}</span>
                  )}
                  {task.dealId && dealTitle(task.dealId) && (
                    <span>Szansa: {dealTitle(task.dealId)}</span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-1 flex-shrink-0">
                <button
                  onClick={() => openEdit(task)}
                  className="p-1.5 text-gray-400 hover:text-orange-600 hover:bg-orange-50 rounded-lg"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setDeleteId(task.id)}
                  className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={showModal} onClose={() => setShowModal(false)} title={editingTask ? 'Edytuj zadanie' : 'Nowe zadanie'}>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tytul *</label>
            <input
              type="text"
              value={form.title}
              onChange={e => setForm({ ...form, title: e.target.value })}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Opis</label>
            <textarea
              value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
              rows={3}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Priorytet</label>
              <select
                value={form.priority}
                onChange={e => setForm({ ...form, priority: e.target.value as TaskPriority })}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
              >
                {TASK_PRIORITIES.map(p => (
                  <option key={p.value} value={p.value}>{p.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <select
                value={form.status}
                onChange={e => setForm({ ...form, status: e.target.value as TaskStatus })}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
              >
                {STATUS_OPTIONS.map(s => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Termin</label>
            <input
              type="date"
              value={form.dueDate}
              onChange={e => setForm({ ...form, dueDate: e.target.value })}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Kontakt</label>
              <select
                value={form.contactId}
                onChange={e => setForm({ ...form, contactId: e.target.value })}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
              >
                <option value="">-- brak --</option>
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
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
              >
                <option value="">-- brak --</option>
                {deals.map(d => (
                  <option key={d.id} value={d.id}>{d.title}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button
              onClick={() => setShowModal(false)}
              className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg"
            >
              Anuluj
            </button>
            <button
              onClick={handleSave}
              className="px-4 py-2 bg-orange-600 text-white text-sm font-medium rounded-lg hover:bg-orange-700"
            >
              {editingTask ? 'Zapisz' : 'Dodaj'}
            </button>
          </div>
        </div>
      </Modal>

      <Modal open={!!deleteId} onClose={() => setDeleteId(null)} title="Usun zadanie">
        <p className="text-sm text-gray-600 mb-6">Czy na pewno chcesz usunac to zadanie? Tej operacji nie mozna cofnac.</p>
        <div className="flex justify-end gap-3">
          <button
            onClick={() => setDeleteId(null)}
            className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg"
          >
            Anuluj
          </button>
          <button
            onClick={handleDelete}
            className="px-4 py-2 bg-red-600 text-white text-sm font-medium rounded-lg hover:bg-red-700"
          >
            Usun
          </button>
        </div>
      </Modal>
    </div>
  );
}
