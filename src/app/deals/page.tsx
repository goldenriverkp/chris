'use client';

import { useState, useEffect } from 'react';
import { Kanban, Plus, ChevronLeft, ChevronRight, Pencil, Trash2 } from 'lucide-react';
import Modal from '@/components/Modal';
import { storage } from '@/lib/storage';
import { formatCurrency, formatDate } from '@/lib/utils';
import { Deal, DealStage, DEAL_STAGES, Contact, Company } from '@/types/crm';

const emptyForm = {
  title: '',
  value: 0,
  stage: 'lead' as DealStage,
  probability: 20,
  companyId: '',
  contactId: '',
  expectedCloseDate: '',
  notes: '',
};

export default function DealsPage() {
  const [deals, setDeals] = useState<Deal[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Deal | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    setDeals(storage.deals.getAll());
    setContacts(storage.contacts.getAll());
    setCompanies(storage.companies.getAll());
  }, []);

  const refresh = () => {
    setDeals(storage.deals.getAll());
  };

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (deal: Deal) => {
    setEditing(deal);
    setForm({
      title: deal.title,
      value: deal.value,
      stage: deal.stage,
      probability: deal.probability,
      companyId: deal.companyId,
      contactId: deal.contactId,
      expectedCloseDate: deal.expectedCloseDate,
      notes: deal.notes,
    });
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editing) {
      storage.deals.update(editing.id, form);
    } else {
      storage.deals.create(form);
    }
    setModalOpen(false);
    refresh();
  };

  const handleDelete = (id: string) => {
    if (deleteId === id && confirmDelete) {
      storage.deals.delete(id);
      setDeleteId(null);
      setConfirmDelete(false);
      refresh();
    } else if (deleteId === id) {
      setConfirmDelete(true);
    } else {
      setDeleteId(id);
      setConfirmDelete(false);
    }
  };

  const moveStage = (deal: Deal, direction: -1 | 1) => {
    const stageValues = DEAL_STAGES.map(s => s.value);
    const idx = stageValues.indexOf(deal.stage);
    const newIdx = idx + direction;
    if (newIdx < 0 || newIdx >= stageValues.length) return;
    storage.deals.update(deal.id, { stage: stageValues[newIdx] });
    refresh();
  };

  const getCompanyName = (id: string) => companies.find(c => c.id === id)?.name || '';
  const getContactName = (id: string) => {
    const c = contacts.find(c => c.id === id);
    return c ? `${c.firstName} ${c.lastName}` : '';
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Kanban className="w-7 h-7 text-purple-600" />
          <h1 className="text-2xl font-bold text-gray-900">Pipeline sprzedazy</h1>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white text-sm font-medium rounded-lg hover:bg-purple-700"
        >
          <Plus className="w-4 h-4" />
          Nowa szansa
        </button>
      </div>

      <div className="flex gap-4 overflow-x-auto pb-4">
        {DEAL_STAGES.map(stage => {
          const stageDeals = deals.filter(d => d.stage === stage.value);
          return (
            <div key={stage.value} className="flex-shrink-0 w-72">
              <div className="mb-3 flex items-center gap-2">
                <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${stage.color}`}>
                  {stage.label}
                </span>
                <span className="text-xs text-gray-400">{stageDeals.length}</span>
              </div>
              <div className="space-y-3 min-h-[200px]">
                {stageDeals.map(deal => {
                  const stageIdx = DEAL_STAGES.findIndex(s => s.value === deal.stage);
                  return (
                    <div key={deal.id} className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="text-sm font-semibold text-gray-900 leading-tight">{deal.title}</h3>
                        <div className="flex items-center gap-1 ml-2 flex-shrink-0">
                          <button onClick={() => openEdit(deal)} className="p-1 hover:bg-gray-100 rounded">
                            <Pencil className="w-3.5 h-3.5 text-gray-400" />
                          </button>
                          <button
                            onClick={() => handleDelete(deal.id)}
                            className={`p-1 rounded ${deleteId === deal.id ? 'bg-red-100' : 'hover:bg-gray-100'}`}
                          >
                            <Trash2 className={`w-3.5 h-3.5 ${deleteId === deal.id ? 'text-red-600' : 'text-gray-400'}`} />
                          </button>
                        </div>
                      </div>

                      {deleteId === deal.id && (
                        <div className="mb-2 p-2 bg-red-50 rounded text-xs text-red-700">
                          {confirmDelete
                            ? 'Kliknij ponownie aby potwierdzic'
                            : 'Kliknij ponownie aby usunac'}
                        </div>
                      )}

                      <p className="text-lg font-bold text-purple-600 mb-2">{formatCurrency(deal.value)}</p>

                      {getCompanyName(deal.companyId) && (
                        <p className="text-xs text-gray-500 mb-1">Firma: {getCompanyName(deal.companyId)}</p>
                      )}
                      {getContactName(deal.contactId) && (
                        <p className="text-xs text-gray-500 mb-1">Kontakt: {getContactName(deal.contactId)}</p>
                      )}

                      <div className="flex items-center justify-between mt-3 pt-2 border-t border-gray-100">
                        <div className="flex items-center gap-2 text-xs text-gray-400">
                          <span>{deal.probability}%</span>
                          {deal.expectedCloseDate && <span>{formatDate(deal.expectedCloseDate)}</span>}
                        </div>
                        <div className="flex items-center gap-1">
                          {stageIdx > 0 && (
                            <button
                              onClick={() => moveStage(deal, -1)}
                              className="p-1 hover:bg-gray-100 rounded"
                              title={DEAL_STAGES[stageIdx - 1].label}
                            >
                              <ChevronLeft className="w-4 h-4 text-gray-400" />
                            </button>
                          )}
                          {stageIdx < DEAL_STAGES.length - 1 && (
                            <button
                              onClick={() => moveStage(deal, 1)}
                              className="p-1 hover:bg-gray-100 rounded"
                              title={DEAL_STAGES[stageIdx + 1].label}
                            >
                              <ChevronRight className="w-4 h-4 text-gray-400" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edytuj szanse' : 'Nowa szansa'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tytul</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={e => setForm({ ...form, title: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Wartosc (PLN)</label>
              <input
                type="number"
                min="0"
                step="100"
                value={form.value}
                onChange={e => setForm({ ...form, value: Number(e.target.value) })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Etap</label>
              <select
                value={form.stage}
                onChange={e => setForm({ ...form, stage: e.target.value as DealStage })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              >
                {DEAL_STAGES.map(s => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Prawdopodobienstwo: {form.probability}%
            </label>
            <input
              type="range"
              min="0"
              max="100"
              step="5"
              value={form.probability}
              onChange={e => setForm({ ...form, probability: Number(e.target.value) })}
              className="w-full accent-purple-600"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Firma</label>
              <select
                value={form.companyId}
                onChange={e => setForm({ ...form, companyId: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              >
                <option value="">-- Wybierz --</option>
                {companies.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Kontakt</label>
              <select
                value={form.contactId}
                onChange={e => setForm({ ...form, contactId: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              >
                <option value="">-- Wybierz --</option>
                {contacts.map(c => (
                  <option key={c.id} value={c.id}>{c.firstName} {c.lastName}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Przewidywana data zamkniecia</label>
            <input
              type="date"
              value={form.expectedCloseDate}
              onChange={e => setForm({ ...form, expectedCloseDate: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Notatki</label>
            <textarea
              value={form.notes}
              onChange={e => setForm({ ...form, notes: e.target.value })}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>
          <button
            type="submit"
            className="w-full py-2.5 bg-purple-600 text-white text-sm font-medium rounded-lg hover:bg-purple-700"
          >
            {editing ? 'Zapisz zmiany' : 'Utworz szanse'}
          </button>
        </form>
      </Modal>
    </div>
  );
}
