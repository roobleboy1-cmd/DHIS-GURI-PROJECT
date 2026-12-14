import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  HardHat,
  ShieldCheck,
  Compass,
  ArrowRight,
  TrendingUp,
  MapPin,
  Bed,
  Bath,
  Maximize2,
  Sparkles,
} from 'lucide-react';
import api from '../api/axios';
import { formatCurrency } from '../utils/helpers';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { useLanguage } from '../context/LanguageContext';

const Home = () => {
  const { isSomali } = useLanguage();
  const [featuredHouses, setFeaturedHouses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/houses/featured')
      .then((res) => {
        setFeaturedHouses(res.data?.data || []);
      })
      .catch((err) => {
        console.error('Error fetching featured houses:', err);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  return (
    <div className="space-y-0">
      <section className="relative bg-gradient-to-br from-[#0d2d4f] via-[#123c69] to-[#1a4f8a] text-white overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:20px_20px]" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/20 text-orange-300 text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5" />
                <span>
                  {isSomali
                    ? 'Nidaamka Casriga ah ee Dhismaha & Mashaariicda'
                    : 'Next-Gen Construction & Project Management'}
                </span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight">
                {isSomali ? (
                  <>
                    Ku Dhis Gurigaaga <span className="text-orange-400">Hufnaan Buuxda</span>
                  </>
                ) : (
                  <>
                    Build Your Dream Home with <span className="text-orange-400">Total Transparency</span>
                  </>
                )}
              </h1>

              <p className="text-base sm:text-lg text-slate-200 max-w-xl font-normal leading-relaxed">
                {isSomali
                  ? 'BUILDEXA waxay isku xirtaa milkiilayaasha guryaha, qandaraasleyaasha, injineerrada, iyo shaqaalaha dhismaha. La soco horumarka goobta, hubi dukumiintiyada, oo xakamee miisaaniyadda.'
                  : 'BUILDEXA connects homeowners with certified structural engineers, verified contractors, and skilled workers.'}
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  to="/houses"
                  className="px-6 py-3.5 rounded-xl font-bold text-sm bg-orange-500 hover:bg-orange-600 text-white shadow-lg transition-all flex items-center gap-2"
                >
                  {isSomali ? 'Eeg Buugga Guryaha' : 'Browse House Catalog'}
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/register"
                  className="px-6 py-3.5 rounded-xl font-bold text-sm bg-white/10 hover:bg-white/20 text-white border border-white/20 transition-all"
                >
                  {isSomali ? 'Samee Akoon Cusub' : 'Create Account'}
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6 shadow-2xl space-y-4">
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-orange-500 flex items-center justify-center font-bold text-white shadow-md">
                      <HardHat className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white">BUILDEXA</h4>
                      <p className="text-xs text-orange-200">
                        {isSomali ? 'Maamulka Mashaariicda Dhismaha' : 'House Construction & Project Management'}
                      </p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                    {isSomali ? 'Waqtiga Ku Socda' : 'On Schedule'}
                  </span>
                </div>
                <p className="text-xs text-slate-200 leading-relaxed">
                  {isSomali
                    ? 'Kormeerka injineerka, fulinta qandaraaslaha, shaqaalaha goobta, iyo xisaabtanka lacag-bixinta oo hal meel ku midaysan.'
                    : 'Engineering supervision, contractor execution, field crew, and client payments unified in one platform.'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-14">
          <span className="text-xs font-bold text-orange-600 uppercase tracking-wider">
            {isSomali ? 'Awoodaha Nidaamka' : 'Features'}
          </span>
          <h2 className="text-3xl font-extrabold text-slate-800 dark:text-white tracking-tight">
            {isSomali ? 'Maamul Dhammaystiran oo Dhismaha ah' : 'Comprehensive Construction Governance'}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-[#123c69] flex items-center justify-center">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">
              {isSomali ? 'Injineerro & Qandaraasleyaal' : 'Licensed Professionals'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              {isSomali
                ? 'Kormeer farsamo oo injineer iyo fulin qandaraasle oo kala madax-bannaan.'
                : 'Distinct engineering oversight and contractor site execution.'}
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
            <div className="w-12 h-12 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center">
              <Compass className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">
              {isSomali ? 'Buugga Naqshadaha' : 'Architectural Catalog'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              {isSomali
                ? 'Naqshadaha guryaha casriga ah iyo qiyaasta kharashka.'
                : 'Pre-designed architectural plans and cost estimations.'}
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <TrendingUp className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">
              {isSomali ? 'La Socodka Horumarka' : 'Milestone Timelines'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              {isSomali
                ? 'Sawirrada goobta, boqolleyda dhismaha, iyo kharashaadka maalinlaha ah.'
                : 'Live milestone photos, completion percentage, and site expenses.'}
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
            <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <HardHat className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">
              {isSomali ? 'Maamulka Shaqaalaha' : 'Worker Management'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              {isSomali
                ? 'U xilsaar shaqaalaha xirfadlayaasha ah mashaariicda ay ka shaqeynayaan.'
                : 'Assign skilled tradesmen directly to active construction projects.'}
            </p>
          </div>
        </div>
      </section>

      <section className="bg-slate-100/70 dark:bg-slate-900/50 py-16 sm:py-20 border-y border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-bold text-orange-600 uppercase tracking-wider">
                {isSomali ? 'Guryaha Ugu Caansan' : 'Featured Homes'}
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-800 dark:text-white tracking-tight">
                {isSomali ? 'Noocyada Guryaha la Soo Bandhigay' : 'Featured House Models'}
              </h2>
            </div>
            <Link
              to="/houses"
              className="text-xs font-bold text-[#123c69] dark:text-orange-400 hover:text-orange-600 flex items-center gap-1"
            >
              {isSomali ? 'Eeg Dhammaan' : 'View Full Catalog'} <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {loading ? (
            <LoadingSpinner message={isSomali ? 'Soo dejinaya guryaha...' : 'Loading catalog...'} />
          ) : featuredHouses.length === 0 ? (
            <div className="text-center py-12 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
              <p className="text-sm text-slate-500">
                {isSomali ? 'Weli guryo lama soo bandhigin.' : 'No featured house listings currently published.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredHouses.slice(0, 3).map((house) => (
                <div
                  key={house.id}
                  className="bg-white dark:bg-slate-900 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-xs hover:shadow-lg transition-all flex flex-col group"
                >
                  <div className="h-48 bg-slate-200 dark:bg-slate-800 relative overflow-hidden flex items-center justify-center">
                    {house.image_url ? (
                      <img src={house.image_url} alt={house.title} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full bg-[#123c69]/10 flex flex-col items-center justify-center text-primary">
                        <Building2 className="w-12 h-12 stroke-1" />
                        <span className="text-xs font-medium mt-1">BUILDEXA</span>
                      </div>
                    )}
                    <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full text-xs font-bold bg-[#123c69] text-white">
                      {formatCurrency(house.price)}
                    </span>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div>
                      <div className="flex items-center gap-1 text-slate-400 text-xs mb-1">
                        <MapPin className="w-3.5 h-3.5 text-orange-500" />
                        <span>{house.location || 'Soomaaliya'}</span>
                      </div>
                      <h3 className="font-bold text-slate-800 dark:text-slate-100 text-base line-clamp-1">{house.title}</h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mt-1">{house.description}</p>
                    </div>

                    <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
                      <span className="flex items-center gap-1">
                        <Bed className="w-4 h-4 text-slate-400" /> {house.bedrooms || 0} {isSomali ? 'Qol' : 'Beds'}
                      </span>
                      <span className="flex items-center gap-1">
                        <Bath className="w-4 h-4 text-slate-400" /> {house.bathrooms || 0} {isSomali ? 'Suuli' : 'Baths'}
                      </span>
                      <span className="flex items-center gap-1">
                        <Maximize2 className="w-4 h-4 text-slate-400" /> {house.area_sqm || 0} m²
                      </span>
                    </div>

                    <Link
                      to={`/houses/${house.id}`}
                      className="w-full py-2.5 rounded-xl text-center text-xs font-bold bg-slate-100 dark:bg-slate-800 hover:bg-[#123c69] hover:text-white text-slate-700 dark:text-slate-200 transition-colors"
                    >
                      {isSomali ? 'Eeg Faahfaahinta' : 'View Specs & Plans'}
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Home;
