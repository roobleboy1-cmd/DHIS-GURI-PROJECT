import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Plus, ArrowLeft, Trash2 } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';
import Modal from '../components/common/Modal';
import InputField from '../components/forms/InputField';
import TextAreaField from '../components/forms/TextAreaField';
import ImageUpload from '../components/common/ImageUpload';
import { formatDate, formatCurrency } from '../utils/helpers';

const ProjectProgress = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const { isSomali } = useLanguage();
  const canAddProgress = ['engineer', 'contractor', 'admin'].includes(user?.role);

  const [project, setProject] = useState(null);
  const [progressList, setProgressList] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    progress_percentage: '',
    image_url: '',
    expense_amount: '',
    expense_category: '',
  });

  const fetchData = () => {
    setLoading(true);
    Promise.all([api.get(`/projects/${id}`), api.get(`/project-progress/project/${id}`)])
      .then(([projRes, progRes]) => {
        setProject(projRes.data?.data);
        setProgressList(progRes.data?.data || []);
      })
      .catch((err) => {
        console.error('Failed to load project progress:', err);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  const handleAddProgress = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post(`/project-progress/project/${id}`, {
        ...formData,
        progress_percentage: Number(formData.progress_percentage) || 0,
        expense_amount: Number(formData.expense_amount) || 0,
      });
      setModalOpen(false);
      setFormData({
        title: '',
        description: '',
        progress_percentage: '',
        image_url: '',
        expense_amount: '',
        expense_category: '',
      });
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteProgress = async (progId) => {
    if (!confirm(isSomali ? 'Ma hubtaa inaad tirtirto warbixintan?' : 'Delete this progress audit log?')) return;
    try {
      await api.delete(`/project-progress/${progId}`);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || err.message);
    }
  };

  if (loading) {
    return (
      <LoadingSpinner
        message={isSomali ? 'Soo dejinaya warbixinnada horumarka...' : 'Loading site milestone logs...'}
      />
    );
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            to={`/projects/${id}`}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors mb-2"
          >
            <ArrowLeft className="w-4 h-4" /> {isSomali ? 'Ku Noqo Mashruuca' : 'Back to Site Dashboard'}
          </Link>
          <h1 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight">
            {isSomali ? 'Warbixinnada Horumarka' : 'Milestone Progress Logs'} — {project?.title}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {isSomali
              ? 'Diiwaanka sawirrada, heerka dhismaha, iyo kharashaadka goobta.'
              : 'Verified photographic milestone timeline and stage completion logs.'}
          </p>
        </div>

        {canAddProgress && (
          <button
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-[#123c69] hover:bg-[#1a4f8a] text-white shadow-md transition-all self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" /> {isSomali ? 'Ku Dar Warbixin Horumar' : 'Log Site Milestone'}
          </button>
        )}
      </div>

      {progressList.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-8 shadow-xs">
          <EmptyState
            title={isSomali ? 'Weli warbixin horumar lama gelin' : 'No progress milestones logged yet'}
            description={
              isSomali
                ? 'Injineerka ama qandaraaslaha ayaa soo gelin doona warbixinnada iyo sawirrada dhismaha.'
                : 'The supervising engineer or contractor will log updates as construction phases complete.'
            }
          />
        </div>
      ) : (
        <div className="relative border-l-2 border-slate-200 dark:border-slate-700 ml-4 sm:ml-6 space-y-8 py-2">
          {progressList.map((prog) => (
            <div key={prog.id} className="relative pl-6 sm:pl-8 group">
              <div className="absolute -left-[9px] top-1.5 w-4 h-4 rounded-full bg-orange-500 border-4 border-white dark:border-slate-950 shadow-xs" />

              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs hover:shadow-md transition-shadow space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">{prog.title}</h3>
                      {prog.progress_percentage !== null && (
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          {prog.progress_percentage}% {isSomali ? 'Horumar' : 'Milestone'}
                        </span>
                      )}
                      {prog.expense_amount > 0 && (
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200">
                          {isSomali ? 'Kharash:' : 'Expense:'} {formatCurrency(prog.expense_amount)}
                          {prog.expense_category ? ` (${prog.expense_category})` : ''}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {isSomali ? 'Waxaa soo geliyay' : 'Logged by'} {prog.updated_by_name || 'BUILDEXA'}{' '}
                      {isSomali ? 'taariikhda' : 'on'} {formatDate(prog.created_at, true)}
                    </p>
                  </div>

                  {canAddProgress && (
                    <button
                      onClick={() => handleDeleteProgress(prog.id)}
                      className="text-slate-400 hover:text-rose-600 p-1 rounded-md transition-colors self-end sm:self-auto"
                      title={isSomali ? 'Tirtir warbixinta' : 'Delete log'}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                  {prog.description}
                </p>

                {prog.image_url && (
                  <div className="rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 max-h-72">
                    <img src={prog.image_url} alt={prog.title} className="w-full h-full object-cover" />
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={isSomali ? 'Ku Dar Warbixin Horumar & Kharash' : 'Log Construction Site Milestone'}
      >
        <form onSubmit={handleAddProgress} className="space-y-4">
          <InputField
            label={isSomali ? 'Cinwaanka Marxaladda' : 'Milestone Phase Title'}
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            placeholder={isSomali ? 'tusaale: Dhammaadka Aasaaska Guriga' : 'e.g. Foundation Concrete Curing Complete'}
            required
          />

          <InputField
            label={isSomali ? 'Boqolleyda Horumarka Guud (%)' : 'Overall Project Progress Stage (%)'}
            type="number"
            min="0"
            max="100"
            value={formData.progress_percentage}
            onChange={(e) => setFormData({ ...formData, progress_percentage: e.target.value })}
            placeholder="35"
            required
          />

          <div className="grid grid-cols-2 gap-3">
            <InputField
              label={isSomali ? 'Kharashka Goobta (USD)' : 'Site Expense (USD)'}
              type="number"
              min="0"
              value={formData.expense_amount}
              onChange={(e) => setFormData({ ...formData, expense_amount: e.target.value })}
              placeholder="0"
            />
            <InputField
              label={isSomali ? 'Nooca Kharashka' : 'Expense Category'}
              value={formData.expense_category}
              onChange={(e) => setFormData({ ...formData, expense_category: e.target.value })}
              placeholder={isSomali ? 'Shamiito, Biro, Shaqaale' : 'Cement, Steel, Labor'}
            />
          </div>

          <TextAreaField
            label={isSomali ? 'Faahfaahinta & Xusuus-qorka Goobta' : 'Site Observation & Notes'}
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder={isSomali ? 'Faahfaahi shaqada la qabtay...' : 'Notes on inspection and progress...'}
            rows={4}
            required
          />

          <ImageUpload
            label={isSomali ? 'Sawirka Goobta Dhismaha' : 'Site Photo'}
            value={formData.image_url}
            onChange={(url) => setFormData({ ...formData, image_url: url })}
            folder="buildexa/milestones"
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
              {submitting ? (isSomali ? 'Keydinaya...' : 'Recording...') : (isSomali ? 'Daabac Warbixinta' : 'Publish Milestone')}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ProjectProgress;
