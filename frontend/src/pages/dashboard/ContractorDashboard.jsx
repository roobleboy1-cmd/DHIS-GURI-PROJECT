import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FolderKanban,
  HardHat,
  ClipboardList,
  TrendingUp,
  ArrowRight,
  AlertCircle,
  Hammer,
  Activity,
} from 'lucide-react';
import api from '../../api/axios';
import StatCard from '../../components/common/StatCard';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import WelcomeBanner from '../../components/dashboard/WelcomeBanner';
import ProjectStatusDonutChart from '../../components/dashboard/ProjectStatusDonutChart';
import ProjectProgressBarChart from '../../components/dashboard/ProjectProgressBarChart';
import { useLanguage } from '../../context/LanguageContext';
import { formatDate } from '../../utils/helpers';

const ContractorDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { isSomali } = useLanguage();

  useEffect(() => {
    api.get('/dashboard/contractor')
      .then((res) => {
        setData(res.data?.data);
      })
      .catch((err) => {
        setError(err.response?.data?.message || err.message);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <LoadingSpinner
        message={isSomali ? 'Soo dejinaya goobta shaqada qandaraaslaha...' : 'Loading contractor workspace...'}
      />
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 rounded-2xl text-rose-700 dark:text-rose-300 flex items-center gap-3 shadow-xs">
        <AlertCircle className="w-5 h-5 shrink-0" />
        <span className="text-sm font-semibold">
          {isSomali ? `Khalad: ${error}` : `Failed to load contractor metrics: ${error}`}
        </span>
      </div>
    );
  }

  const projectColumns = [
    {
      header: isSomali ? 'Magaca Mashruuca' : 'Project Title',
      key: 'title',
      render: (row) => (
        <Link to={`/projects/${row.id || row._id}`} className="font-semibold text-[#123c69] dark:text-blue-400 hover:underline">
          {row.title}
        </Link>
      ),
    },
    {
      header: isSomali ? 'Xaaladda' : 'Status',
      key: 'status',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      header: isSomali ? 'Horumarka' : 'Progress',
      key: 'progressPercentage',
      render: (row) => {
        const pct = row.progressPercentage ?? row.progress_percentage ?? 0;
        return (
          <div className="flex items-center gap-2 min-w-[100px]">
            <div className="flex-1 bg-slate-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
              <div className="bg-orange-500 h-full rounded-full" style={{ width: `${pct}%` }} />
            </div>
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300">{pct}%</span>
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <WelcomeBanner />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title={isSomali ? 'Mashaariicda Qandaraaska' : 'Contracted Projects'}
          value={data?.projects?.total || 0}
          icon={FolderKanban}
          color="blue"
        />
        <StatCard
          title={isSomali ? 'Shaqaalaha Goobta' : 'Managed Workers'}
          value={data?.workers?.total || 0}
          icon={HardHat}
          color="orange"
        />
        <StatCard
          title={isSomali ? 'Codsiyada Sugaya' : 'Pending Requests'}
          value={data?.pending_requests || 0}
          icon={ClipboardList}
          color="amber"
        />
        <StatCard
          title={isSomali ? 'Warbixinaha Goobta' : 'Site Progress Logs'}
          value={data?.recent_progress?.length || 0}
          icon={TrendingUp}
          color="emerald"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ProjectStatusDonutChart data={data?.projects?.by_status || []} />
        <ProjectProgressBarChart projects={data?.recent_projects || []} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2 text-sm">
              <Hammer className="w-4 h-4 text-orange-500" />
              {isSomali ? 'Mashaariicda Dhismaha' : 'Active Construction Contracts'}
            </h3>
            <Link to="/projects" className="text-xs font-semibold text-orange-500 hover:underline flex items-center gap-1">
              {isSomali ? 'Dhammaan' : 'View All'} <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <DataTable
            columns={projectColumns}
            data={data?.recent_projects || []}
            emptyMessage={isSomali ? 'Weli laguma xilsaarin mashruuc.' : 'No contracted projects assigned yet.'}
          />
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4">
          <h3 className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2 text-sm">
            <Activity className="w-4 h-4 text-emerald-500" />
            {isSomali ? 'Dhaqdhaqaaqa Ugu Dambeeyay' : 'Recent Site Updates'}
          </h3>
          {(data?.recent_progress || []).length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isSomali ? 'Weli lama gelin warbixin horumar ah.' : 'No recent site progress logs recorded.'}
            </p>
          ) : (
            <div className="space-y-3">
              {data.recent_progress.map((item) => (
                <div key={item.id || item._id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/60">
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-100">{item.title}</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    {formatDate(item.createdAt || item.created_at)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ContractorDashboard;
