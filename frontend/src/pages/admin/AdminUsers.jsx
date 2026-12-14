import React, { useState, useEffect } from 'react';
import { Search } from 'lucide-react';
import api from '../../api/axios';
import DataTable from '../../components/common/DataTable';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Pagination from '../../components/common/Pagination';
import { useLanguage } from '../../context/LanguageContext';
import { formatDate } from '../../utils/helpers';

const AdminUsers = () => {
  const { isSomali } = useLanguage();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  const fetchUsers = (page = 1) => {
    setLoading(true);
    const params = {
      page,
      limit: 10,
      ...(search && { search }),
      ...(roleFilter && { role: roleFilter }),
    };

    api.get('/users', { params })
      .then((res) => {
        setUsers(res.data?.data || []);
        if (res.data?.pagination) {
          setPagination(res.data.pagination);
        }
      })
      .catch((err) => {
        console.error('Failed to load users:', err);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchUsers(1);
  }, [roleFilter]);

  const handleToggleStatus = async (userId, currentStatus) => {
    try {
      await api.patch(`/users/${userId}/status`, { is_active: !currentStatus });
      setUsers(users.map((u) => (u.id === userId ? { ...u, is_active: !currentStatus } : u)));
    } catch (err) {
      alert(err.response?.data?.message || err.message);
    }
  };

  const roleLabels = {
    admin: isSomali ? 'Maamule' : 'Admin',
    contractor: isSomali ? 'Qandaraasle' : 'Contractor',
    engineer: isSomali ? 'Injineer' : 'Engineer',
    worker: isSomali ? 'Shaqaale' : 'Worker',
    client: isSomali ? 'Macmiil' : 'Client',
  };

  const columns = [
    {
      header: isSomali ? 'Magaca & Email-ka' : 'User Name & Email',
      key: 'full_name',
      render: (row) => (
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#123c69] text-white flex items-center justify-center font-bold text-xs shrink-0">
            {row.full_name?.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="font-bold text-slate-800 dark:text-slate-100 text-xs">{row.full_name}</p>
            <p className="text-[11px] text-slate-400">{row.email}</p>
          </div>
        </div>
      ),
    },
    {
      header: isSomali ? 'Doorka' : 'Assigned Role',
      key: 'role',
      render: (row) => (
        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-50 text-[#123c69] border border-blue-100">
          {roleLabels[row.role] || row.role}
        </span>
      ),
    },
    {
      header: isSomali ? 'Telefoonka' : 'Phone Contact',
      key: 'phone',
      render: (row) => <span className="text-xs text-slate-600 dark:text-slate-300">{row.phone || (isSomali ? 'Ma jiro' : 'N/A')}</span>,
    },
    {
      header: isSomali ? 'Xaaladda Akoonka' : 'Account Status',
      key: 'is_active',
      render: (row) => (
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
            row.is_active
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              : 'bg-rose-50 text-rose-700 border border-rose-200'
          }`}
        >
          <span className={`w-1.5 h-1.5 rounded-full ${row.is_active ? 'bg-emerald-500' : 'bg-rose-500'}`} />
          {row.is_active ? (isSomali ? 'Firfircoon' : 'Active') : (isSomali ? 'Xiran' : 'Suspended')}
        </span>
      ),
    },
    {
      header: isSomali ? 'Taariikhda' : 'Registered Date',
      key: 'created_at',
      render: (row) => formatDate(row.created_at),
    },
    {
      header: isSomali ? 'Maamul' : 'Governance',
      key: 'actions',
      render: (row) => (
        <button
          onClick={() => handleToggleStatus(row.id, row.is_active)}
          className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors ${
            row.is_active
              ? 'bg-rose-50 text-rose-600 hover:bg-rose-100 border border-rose-200'
              : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200'
          }`}
        >
          {row.is_active ? (isSomali ? 'Xir Akoonka' : 'Deactivate') : (isSomali ? 'Fur Akoonka' : 'Reactivate')}
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight">
          {isSomali ? 'Maamulka Isticmaalayaasha & Rukhsadaha' : 'System User Directory & Access Control'}
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          {isSomali
            ? 'Eeg, hawlgeli, ama xir akoonnada macaamiisha, qandaraasleyaasha, injineerrada, iyo shaqaalaha.'
            : 'Review, activate, and revoke platform access permissions across all roles.'}
        </p>
      </div>

      <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={isSomali ? 'Ku raadi magac ama email...' : 'Search by name or email...'}
            className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-100"
          />
        </div>

        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-200"
        >
          <option value="">{isSomali ? 'Dhammaan Doorarka' : 'All Platform Roles'}</option>
          <option value="client">{isSomali ? 'Macaamiisha' : 'Clients'}</option>
          <option value="contractor">{isSomali ? 'Qandaraasleyaasha' : 'Contractors'}</option>
          <option value="engineer">{isSomali ? 'Injineerrada' : 'Engineers'}</option>
          <option value="worker">{isSomali ? 'Shaqaalaha' : 'Workers'}</option>
          <option value="admin">{isSomali ? 'Maamulayaasha' : 'Administrators'}</option>
        </select>

        <button
          onClick={() => fetchUsers(1)}
          className="px-4 py-2 text-xs font-bold bg-[#123c69] hover:bg-[#1a4f8a] text-white rounded-lg transition-colors"
        >
          {isSomali ? 'Shaandhee' : 'Filter'}
        </button>
      </div>

      <DataTable
        columns={columns}
        data={users}
        loading={loading}
        emptyMessage={isSomali ? 'Ma jiraan isticmaalayaal u dhigma raadintan.' : 'No platform accounts registered matching this filter'}
      />

      <Pagination
        currentPage={pagination.page}
        totalPages={pagination.totalPages}
        totalItems={pagination.total}
        itemsPerPage={pagination.limit || 10}
        onPageChange={(p) => fetchUsers(p)}
      />
    </div>
  );
};

export default AdminUsers;
