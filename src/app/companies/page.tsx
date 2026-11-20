'use client';

import { useState, useEffect } from 'react';
import { Building2, Plus, Search, Pencil, Trash2, Globe, Phone, MapPin } from 'lucide-react';
import Modal from '@/components/Modal';
import EmptyState from '@/components/EmptyState';
import { storage } from '@/lib/storage';
import { Company } from '@/types/crm';

const emptyForm = {
  name: '',
  industry: '',
  website: '',
  phone: '',
  address: '',
  notes: '',
};

export default function CompaniesPage() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [contactCounts, setContactCounts] = useState<Record<string, number>>({});
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  useEffect(() => {
    let list = storage.companies.getAll();
    if (list.length === 0) {
      storage.companies.create({
        name: 'Raben Logistics Polska Sp. z o.o.',
        industry: 'Logistyka i transport',
        website: 'www.raben-group.com',
        phone: '',
        address: 'ul. Daniszewska 9, 03-230 Warszawa',
        notes: '',
      });
      list = storage.companies.getAll();
    }
    setCompanies(list);
    const contacts = storage.contacts.getAll();
    const counts: Record<string, number> = {};
    contacts.forEach(c => {
      if (c.company) {
        counts[c.company] = (counts[c.company] || 0) + 1;
      }
    });
    setContactCounts(counts);
  }, []);

  const reload = () => {
    setCompanies(storage.companies.getAll());
    const contacts = storage.contacts.getAll();
    const counts: Record<string, number> = {};
    contacts.forEach(c => {
      if (c.company) {
        counts[c.company] = (counts[c.company] || 0) + 1;
      }
    });
    setContactCounts(counts);
  };

  const filtered = companies.filter(c => {
    const q = search.toLowerCase();
    return c.name.toLowerCase().includes(q) || c.industry.toLowerCase().includes(q);
  });

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (company: Company) => {
    setEditingId(company.id);
    setForm({
      name: company.name,
      industry: company.industry,
      website: company.website,
      phone: company.phone,
      address: company.address,
      notes: company.notes,
    });
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      storage.companies.update(editingId, form);
    } else {
      storage.companies.create(form);
    }
    setModalOpen(false);
    reload();
  };

  const handleDelete = (id: string) => {
    storage.companies.delete(id);
    setDeleteConfirm(null);
    reload();
  };

  const countLabel = (n: number) => {
    if (n === 1) return '1 kontakt';
    if (n >= 2 && n <= 4) return `${n} kontakty`;
    return `${n} kontaktow`;
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Firmy</h1>
          <p className="text-sm text-gray-500 mt-1">
            {companies.length === 0
              ? 'Brak firm'
              : companies.length === 1
              ? '1 firma'
              : companies.length >= 2 && companies.length <= 4
              ? `${companies.length} firmy`
              : `${companies.length} firm`}
          </p>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 text-white text-sm font-medium rounded-lg hover:bg-emerald-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Nowa firma
        </button>
      </div>

      {companies.length > 0 && (
        <div className="relative mb-6">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Szukaj firm..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
          />
        </div>
      )}

      {filtered.length === 0 && companies.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="Brak firm"
          description="Dodaj pierwsza firme, aby rozpoczac zarzadzanie baza klientow."
          action={{ label: 'Dodaj firme', onClick: openCreate }}
        />
      ) : filtered.length === 0 ? (
        <p className="text-sm text-gray-500 text-center py-12">Brak wynikow dla &quot;{search}&quot;</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map(company => (
            <div
              key={company.id}
              className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-emerald-50 rounded-lg flex items-center justify-center">
                    <Building2 className="w-5 h-5 text-emerald-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 text-sm">{company.name}</h3>
                    {company.industry && (
                      <span className="inline-block mt-0.5 px-2 py-0.5 bg-emerald-50 text-emerald-700 text-xs rounded-full font-medium">
                        {company.industry}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => openEdit(company)}
                    className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-gray-600"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  {deleteConfirm === company.id ? (
                    <div className="flex items-center gap-1 text-xs">
                      <button
                        onClick={() => handleDelete(company.id)}
                        className="px-2 py-1 bg-red-600 text-white rounded hover:bg-red-700"
                      >
                        Tak
                      </button>
                      <button
                        onClick={() => setDeleteConfirm(null)}
                        className="px-2 py-1 bg-gray-100 text-gray-700 rounded hover:bg-gray-200"
                      >
                        Nie
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setDeleteConfirm(company.id)}
                      className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-red-500"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <div className="space-y-1.5 text-sm text-gray-500">
                {company.website && (
                  <div className="flex items-center gap-2">
                    <Globe className="w-3.5 h-3.5" />
                    <a
                      href={company.website.startsWith('http') ? company.website : `https://${company.website}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-emerald-600 hover:underline truncate"
                    >
                      {company.website}
                    </a>
                  </div>
                )}
                {company.phone && (
                  <div className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5" />
                    <span>{company.phone}</span>
                  </div>
                )}
                {company.address && (
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5" />
                    <span className="truncate">{company.address}</span>
                  </div>
                )}
              </div>

              <div className="mt-3 pt-3 border-t border-gray-100">
                <span className="text-xs text-gray-400">
                  {countLabel(contactCounts[company.name] || 0)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edytuj firme' : 'Nowa firma'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nazwa *</label>
            <input
              required
              value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Branza</label>
            <input
              value={form.industry}
              onChange={e => setForm({ ...form, industry: e.target.value })}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Strona www</label>
            <input
              value={form.website}
              onChange={e => setForm({ ...form, website: e.target.value })}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Telefon</label>
            <input
              value={form.phone}
              onChange={e => setForm({ ...form, phone: e.target.value })}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Adres</label>
            <input
              value={form.address}
              onChange={e => setForm({ ...form, address: e.target.value })}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Notatki</label>
            <textarea
              rows={3}
              value={form.notes}
              onChange={e => setForm({ ...form, notes: e.target.value })}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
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
              className="px-4 py-2 bg-emerald-600 text-white text-sm font-medium rounded-lg hover:bg-emerald-700"
            >
              {editingId ? 'Zapisz' : 'Dodaj'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
