import React, { useState, useEffect } from 'react';
import { DollarSign, Users, FolderKanban, Building2 } from 'lucide-react';
import api from '../../api/axios';
import StatCard from '../../components/common/StatCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { useLanguage } from '../../context/LanguageContext';
import { formatCurrency } from '../../utils/helpers';

const AdminReports = () => {
  const { isSomali } = useLanguage();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard/admin')
      .then((res) => {
        setData(res.data?.data);
      })
      .catch((err) => {
        console.error('Failed to load reports:', err);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <LoadingSpinner
        message={isSomali ? 'Soo ururinaya warbixinnada nidaamka...' : 'Synthesizing platform metrics...'}
      />
    );
  }

  const totalPaymentsAmount =
    data?.payments?.by_status?.reduce((acc, curr) => acc + Number(curr.total_amount || 0), 0) || 0;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight">
          {isSomali ? 'Warbixinnada & Xogta Maaliyadda' : 'Platform Analytics & Financial Reports'}
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          {isSomali
            ? 'Qaybinta mashaariicda, wadarta lacag-bixinnada, iyo xogta guud ee BUILDEXA.'
            : 'Audited project distribution, cashflow settlement volume, and operational metrics.'}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          title={isSomali ? 'Wadarta Lacagta' : 'Total Cash Inflow'}
          value={formatCurrency(totalPaymentsAmount)}
          icon={DollarSign}
          color="green"
          subtitle={isSomali ? 'Dhammaan lacag-bixinnada' : 'All logged disbursements'}
        />
        <StatCard
          title={isSomali ? 'Mashaariicda' : 'Turnkey Sites'}
          value={data?.projects?.total || 0}
          icon={FolderKanban}
          color="blue"
          subtitle={isSomali ? 'Mashaariicda la maamulo' : 'Managed projects'}
        />
        <StatCard
          title={isSomali ? 'Guryaha Buugga' : 'Catalog Inventory'}
          value={data?.houses?.total || 0}
          icon={Building2}
          color="purple"
          subtitle={isSomali ? 'Noocyada guryaha' : 'House models published'}
        />
        <StatCard
          title={isSomali ? 'Isticmaalayaasha' : 'Registered Stakeholders'}
          value={data?.users?.total || 0}
          icon={Users}
          color="orange"
          subtitle={isSomali ? 'Akoonnada diiwaangashan' : 'Verified users'}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
              {isSomali ? 'Heerarka Mashaariicda' : 'Project Stage Breakdown'}
            </h3>
            <span className="text-xs font-semibold text-slate-400">
              {isSomali ? 'Wadarta' : 'Total'}: {data?.projects?.total || 0}
            </span>
          </div>

          <div className="space-y-3">
            {data?.projects?.by_status && data.projects.by_status.length > 0 ? (
              data.projects.by_status.map((item) => {
                const percent =
                  data.projects.total > 0 ? Math.round((item.count / data.projects.total) * 100) : 0;
                return (
                  <div key={item.status} className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="capitalize text-slate-700 dark:text-slate-200">{item.status.replace('_', ' ')}</span>
                      <span className="text-slate-500">
                        {item.count} {isSomali ? 'Mashruuc' : 'Sites'} ({percent}%)
                      </span>
                    </div>
                    <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2 overflow-hidden">
                      <div className="bg-[#123c69] h-2 rounded-full" style={{ width: `${percent}%` }} />
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="text-xs text-slate-400 py-4 text-center">
                {isSomali ? 'Weli mashruuc lama diiwaangelin.' : 'No projects recorded.'}
              </p>
            )}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
              {isSomali ? 'Xaaladda Lacag-bixinnada' : 'Payment Settlements by State'}
            </h3>
            <span className="text-xs font-semibold text-emerald-600 font-mono">
              {formatCurrency(totalPaymentsAmount)}
            </span>
          </div>

          <div className="space-y-4">
            {data?.payments?.by_status && data.payments.by_status.length > 0 ? (
              data.payments.by_status.map((item) => (
                <div
                  key={item.status}
                  className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 flex items-center justify-between"
                >
                  <div>
                    <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100 capitalize">{item.status}</h4>
                    <p className="text-[10px] text-slate-400">
                      {item.count} {isSomali ? 'lacag-bixin' : 'recorded transactions'}
                    </p>
                  </div>
                  <span className="text-sm font-black text-slate-800 dark:text-slate-100 font-mono">
                    {formatCurrency(item.total_amount)}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-400 py-4 text-center">
                {isSomali ? 'Weli wax lacag-bixin ah lama diiwaangelin.' : 'No payment entries registered.'}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminReports;
