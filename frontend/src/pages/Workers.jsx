import React, { useState, useEffect } from 'react';
import { Plus, Search } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import DataTable from '../components/common/DataTable';
import StatusBadge from '../components/common/StatusBadge';
import Pagination from '../components/common/Pagination';
import Modal from '../components/common/Modal';
import InputField from '../components/forms/InputField';
import SelectField from '../components/forms/SelectField';
import { formatCurrency } from '../utils/helpers';

const Workers = () => {
  const { user } = useAuth();
  const { isSomali } = useLanguage();
  const isSupervisor = user?.role === 'engineer' || user?.role === 'contractor';

  const [workers, setWorkers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });

  const [searchSkill, setSearchSkill] = useState('');
  const [availability, setAvailability] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    phone: '',
    password: '',
    skill: 'Mason',
    experience_years: '',
    daily_rate: '',
  });

  const fetchWorkers = (page = 1) => {
    setLoading(true);
    const endpoint = isSupervisor ? '/workers/my-workers' : '/workers';
    const params = {
      page,
      limit: 10,
      ...(searchSkill && { skill: searchSkill }),
      ...(availability && { availability_status: availability }),
    };

    api.get(endpoint, { params })
      .then((res) => {
        setWorkers(res.data?.data || []);
        if (res.data?.pagination) {
          setPagination(res.data.pagination);
        }
      })
      .catch((err) => {
        console.error('Failed to load workers:', err);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchWorkers(1);
  }, [availability]);

  const handleRegisterWorker = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/workers', {
        ...formData,
        experience_years: Number(formData.experience_years) || 0,
        daily_rate: Number(formData.daily_rate) || 0,
      });
      setModalOpen(false);
      setFormData({
        full_name: '',
        email: '',
        phone: '',
        password: '',
        skill: 'Mason',
        experience_years: '',
        daily_rate: '',
      });
      fetchWorkers(1);
    } catch (err) {
      alert(err.response?.data?.message || err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const columns = [
    {
      header: isSomali ? 'Magaca Shaqaalaha' : 'Worker Name',
      key: 'full_name',
      render: (row) => (
        <div className="flex items-center gap-3">
          {row.avatar_url ? (
            <img
              src={row.avatar_url}
              alt={row.full_name}
              className="w-10 h-10 rounded-xl object-cover shrink-0 border border-slate-200 shadow-xs"
              onError={(e) => {
                e.target.style.display = 'none';
              }}
            />
          ) : (
            <div className="w-10 h-10 rounded-xl bg-orange-500/10 text-orange-600 flex items-center justify-center font-bold text-xs shrink-0">
              {row.full_name?.charAt(0).toUpperCase()}
            </div>
          )}
          <div>
            <p className="font-bold text-slate-800 dark:text-slate-100">{row.full_name}</p>
            <p className="text-[11px] text-slate-400">{row.email}</p>
          </div>
        </div>
      ),
    },
    {
      header: isSomali ? 'Xirfadda' : 'Primary Trade',
      key: 'skill',
      render: (row) => (
        <span className="font-semibold text-xs text-slate-700 bg-slate-100 px-2.5 py-1 rounded-lg">
          {row.skill || (isSomali ? 'Shaqaale Guud' : 'General Construction')}
        </span>
      ),
    },
    {
      header: isSomali ? 'Khibradda' : 'Experience',
      key: 'experience_years',
      render: (row) => (
        <span>
          {row.experience_years || 0} {isSomali ? 'Sano' : 'Years'}
        </span>
      ),
    },
    {
      header: isSomali ? 'Mushaharka Maalintii' : 'Daily Rate',
      key: 'daily_rate',
      render: (row) => <span className="font-semibold text-slate-800 dark:text-slate-100">{formatCurrency(row.daily_rate)}</span>,
    },
    {
      header: isSomali ? 'Diyaar-ahaanshaha' : 'Availability',
      key: 'availability_status',
      render: (row) => <StatusBadge status={row.availability_status || 'available'} />,
    },
    {
      header: isSomali ? 'Telefoonka' : 'Contact',
      key: 'phone',
      render: (row) => <span className="text-xs text-slate-500">{row.phone || (isSomali ? 'Ma jiro' : 'N/A')}</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight">
            {isSomali ? 'Shaqaalaha Goobta Dhismaha' : 'Construction Field Crew'}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {isSupervisor
              ? isSomali
                ? 'Liiska shaqaalaha farsamada ee aad maamusho (fuundi, nijaar, koronto, biyo-gelin).'
                : 'Roster of builders, carpenters, and masons managed under your supervision.'
              : isSomali
              ? 'Shaqaalaha xirfadlayaasha ah ee ka diiwaangashan BUILDEXA.'
              : 'Registered construction tradesmen available for project site deployment.'}
          </p>
        </div>

        {isSupervisor && (
          <button
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-[#123c69] hover:bg-[#1a4f8a] text-white shadow-md transition-all self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" /> {isSomali ? 'Diiwaangeli Shaqaale Cusub' : 'Register New Tradesman'}
          </button>
        )}
      </div>

      <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchSkill}
            onChange={(e) => setSearchSkill(e.target.value)}
            placeholder={isSomali ? 'Ku shaandhee xirfad (tusaale: Fuundi, Koronto)...' : 'Filter by trade (e.g. Mason, Electrician)...'}
            className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-100"
          />
        </div>

        <select
          value={availability}
          onChange={(e) => setAvailability(e.target.value)}
          className="px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-200"
        >
          <option value="">{isSomali ? 'Dhammaan Xaaladaha' : 'All Statuses'}</option>
          <option value="available">{isSomali ? 'Diyaar' : 'Available'}</option>
          <option value="busy">{isSomali ? 'Mashquul' : 'Assigned (Busy)'}</option>
          <option value="unavailable">{isSomali ? 'Aan Diyaar Ahayn' : 'Unavailable'}</option>
        </select>

        <button
          onClick={() => fetchWorkers(1)}
          className="px-4 py-2 text-xs font-bold bg-orange-500 hover:bg-orange-600 text-white rounded-lg transition-colors"
        >
          {isSomali ? 'Raadi' : 'Search'}
        </button>
      </div>

      <DataTable
        columns={columns}
        data={workers}
        loading={loading}
        emptyMessage={isSomali ? 'Ma jiraan shaqaale u dhigma raadintan.' : 'No construction tradesmen registered matching this filter'}
      />

      <Pagination
        currentPage={pagination.page}
        totalPages={pagination.totalPages}
        totalItems={pagination.total}
        itemsPerPage={pagination.limit || 10}
        onPageChange={(p) => fetchWorkers(p)}
      />

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={isSomali ? 'Diiwaangeli Shaqaale Cusub' : 'Register Tradesman'}
      >
        <form onSubmit={handleRegisterWorker} className="space-y-4">
          <InputField
            label={isSomali ? 'Magaca Buuxa' : 'Full Name'}
            value={formData.full_name}
            onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
            placeholder={isSomali ? 'tusaale: Cabdiraxmaan Shire' : 'e.g. Abdirahman Shire'}
            required
          />

          <InputField
            label={isSomali ? 'Email-ka (Aqoonsiga Gelitaanka)' : 'Email Address (Login ID)'}
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            placeholder="shaqaale@shirkad.com"
            required
          />

          <InputField
            label={isSomali ? 'Lambarka Telefoonka' : 'Direct Phone Number'}
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            placeholder="+252 61 XXXXXXX"
          />

          <SelectField
            label={isSomali ? 'Xirfadda Dhismaha' : 'Primary Construction Trade'}
            value={formData.skill}
            onChange={(e) => setFormData({ ...formData, skill: e.target.value })}
            options={[
              { value: 'Mason', label: isSomali ? 'Fuundi / Shubka' : 'Mason / Concrete Specialist' },
              { value: 'Carpenter', label: isSomali ? 'Nijaar Dhisme' : 'Structural Carpenter' },
              { value: 'Electrician', label: isSomali ? 'Koronto-yaqaan' : 'Site Electrician' },
              { value: 'Plumber', label: isSomali ? 'Biyo-gelin' : 'Plumbing & Drainage' },
              { value: 'Steel Fixer', label: isSomali ? 'Biro-xir' : 'Rebar Steel Fixer' },
              { value: 'Painter', label: isSomali ? 'Rinjeeye & Malaas' : 'Finishing Painter & Plasterer' },
            ]}
            required
          />

          <div className="grid grid-cols-2 gap-3">
            <InputField
              label={isSomali ? 'Khibradda (Sano)' : 'Experience (Years)'}
              type="number"
              value={formData.experience_years}
              onChange={(e) => setFormData({ ...formData, experience_years: e.target.value })}
              placeholder="5"
            />
            <InputField
              label={isSomali ? 'Mushaharka Maalintii (USD)' : 'Daily Rate (USD)'}
              type="number"
              value={formData.daily_rate}
              onChange={(e) => setFormData({ ...formData, daily_rate: e.target.value })}
              placeholder="25"
            />
          </div>

          <InputField
            label={isSomali ? 'Furaha Sirta ah ee Bilowga' : 'Initial Account Password'}
            type="password"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            placeholder={isSomali ? 'Ugu yaraan 6 xaraf' : 'Min. 6 characters'}
          />

          <div className="flex justify-end gap-2 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
            >
              {isSomali ? 'Jooji' : 'Cancel'}
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-[#123c69] hover:bg-[#1a4f8a] disabled:opacity-50"
            >
              {submitting ? (isSomali ? 'Diiwaangelinaya...' : 'Registering...') : (isSomali ? 'Diiwaangeli Shaqaale' : 'Register Worker')}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Workers;
