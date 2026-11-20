'use client';

import { useState, useEffect, useCallback } from 'react';
import { Users, Plus, Search, Pencil, Trash2 } from 'lucide-react';
import Modal from '@/components/Modal';
import EmptyState from '@/components/EmptyState';
import { storage } from '@/lib/storage';
import { Contact } from '@/types/crm';
import { getInitials } from '@/lib/utils';

const emptyForm = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  company: '',
  position: '',
  tags: '',
  notes: '',
};

function pluralize(n: number): string {
  if (n === 1) return 'kontakt';
  if (n >= 2 && n <= 4) return 'kontakty';
  return 'kontaktow';
}

export default function ContactsPage() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const load = useCallback(() => {
    let all = storage.contacts.getAll();
    if (all.length === 0) {
      storage.contacts.create({
        firstName: 'Norbert',
        lastName: 'Ejsmont',
        email: 'norbert.ejsmont@raben-group.com',
        phone: '+48691968862',
        company: 'Raben Logistics Polska Sp. z o.o.',
        position: 'Regionalny Kierownik Sprzedazy',
        tags: ['logistyka', 'transport'],
        notes: '',
      });
      all = storage.contacts.getAll();
    }
    setContacts(all);
  }, []);

  useEffect(() => { load(); }, [load]);

  const filtered = contacts.filter(c => {
    const q = search.toLowerCase();
    return (
      `${c.firstName} ${c.lastName}`.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q)
    );
  });

  function openCreate() {
    setEditingId(null);
    setForm(emptyForm);
    setModalOpen(true);
  }

  function openEdit(c: Contact) {
    setEditingId(c.id);
    setForm({
      firstName: c.firstName,
      lastName: c.lastName,
      email: c.email,
      phone: c.phone,
      company: c.company,
      position: c.position,
      tags: c.tags.join(', '),
      notes: c.notes,
    });
    setModalOpen(true);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const data = {
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      company: form.company.trim(),
      position: form.position.trim(),
      tags: form.tags
        .split(',')
        .map(t => t.trim())
        .filter(Boolean),
      notes: form.notes.trim(),
    };
    if (editingId) {
      storage.contacts.update(editingId, data);
    } else {
      storage.contacts.create(data);
    }
    setModalOpen(false);
    load();
  }

  function handleDelete(id: string) {
    storage.contacts.delete(id);
    setDeletingId(null);
    load();
  }

  const field = (label: string, name: keyof typeof form, type = 'text') => (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      {name === 'notes' ? (
        <textarea
          value={form[name]}
          onChange={e => setForm({ ...form, [name]: e.target.value })}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          rows={3}
        />
      ) : (
        <input
          type={type}
          value={form[name]}
          onChange={e => setForm({ ...form, [name]: e.target.value })}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      )}
    </div>
  );

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Kontakty</h1>
          <p className="text-sm text-gray-500">
            {filtered.length} {pluralize(filtered.length)}
          </p>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700"
        >
          <Plus className="w-4 h-4" /> Nowy kontakt
        </button>
      </div>

      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          placeholder="Szukaj po nazwisku lub email..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Users}
          title="Brak kontaktow"
          description="Dodaj pierwszy kontakt, aby rozpoczac prace z CRM."
          action={{ label: 'Dodaj kontakt', onClick: openCreate }}
        />
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 text-left text-gray-500">
                <th className="px-4 py-3 font-medium">Kontakt</th>
                <th className="px-4 py-3 font-medium hidden md:table-cell">Email</th>
                <th className="px-4 py-3 font-medium hidden md:table-cell">Telefon</th>
                <th className="px-4 py-3 font-medium hidden lg:table-cell">Firma</th>
                <th className="px-4 py-3 font-medium hidden lg:table-cell">Stanowisko</th>
                <th className="px-4 py-3 font-medium w-24">Akcje</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(c => (
                <tr key={c.id} className="border-b border-gray-50 hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-semibold shrink-0">
                        {getInitials(c.firstName, c.lastName)}
                      </div>
                      <div>
                        <div className="font-medium text-gray-900">
                          {c.firstName} {c.lastName}
                        </div>
                        {c.tags.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-0.5">
                            {c.tags.map(tag => (
                              <span
                                key={tag}
                                className="px-1.5 py-0.5 bg-blue-50 text-blue-600 text-xs rounded"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-600 hidden md:table-cell">{c.email}</td>
                  <td className="px-4 py-3 text-gray-600 hidden md:table-cell">{c.phone}</td>
                  <td className="px-4 py-3 text-gray-600 hidden lg:table-cell">{c.company}</td>
                  <td className="px-4 py-3 text-gray-600 hidden lg:table-cell">{c.position}</td>
                  <td className="px-4 py-3">
                    {deletingId === c.id ? (
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleDelete(c.id)}
                          className="px-2 py-1 text-xs bg-red-600 text-white rounded hover:bg-red-700"
                        >
                          Tak
                        </button>
                        <button
                          onClick={() => setDeletingId(null)}
                          className="px-2 py-1 text-xs bg-gray-200 text-gray-700 rounded hover:bg-gray-300"
                        >
                          Nie
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => openEdit(c)}
                          className="p-1.5 hover:bg-gray-100 rounded-lg"
                          title="Edytuj"
                        >
                          <Pencil className="w-4 h-4 text-gray-500" />
                        </button>
                        <button
                          onClick={() => setDeletingId(c.id)}
                          className="p-1.5 hover:bg-red-50 rounded-lg"
                          title="Usun"
                        >
                          <Trash2 className="w-4 h-4 text-gray-500" />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edytuj kontakt' : 'Nowy kontakt'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            {field('Imie', 'firstName')}
            {field('Nazwisko', 'lastName')}
          </div>
          {field('Email', 'email', 'email')}
          {field('Telefon', 'phone', 'tel')}
          {field('Firma', 'company')}
          {field('Stanowisko', 'position')}
          {field('Tagi (oddzielone przecinkiem)', 'tags')}
          {field('Notatki', 'notes')}
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg"
            >
              Anuluj
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700"
            >
              {editingId ? 'Zapisz' : 'Dodaj'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
