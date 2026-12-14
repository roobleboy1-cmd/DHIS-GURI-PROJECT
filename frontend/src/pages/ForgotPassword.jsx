import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, Mail, Info, ArrowLeft, Send } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import InputField from '../components/forms/InputField';
import ThemeToggle from '../components/common/ThemeToggle';
import LanguageToggle from '../components/common/LanguageToggle';

const ForgotPassword = () => {
  const { isSomali } = useLanguage();
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen flex flex-col justify-center py-12 sm:px-6 lg:px-8 bg-slate-50 dark:bg-slate-950 transition-colors">
      <div className="fixed top-4 right-4 z-20 flex items-center gap-2">
        <LanguageToggle />
        <ThemeToggle />
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <Link to="/" className="inline-flex items-center gap-2.5 group mb-4">
          <div className="w-12 h-12 rounded-2xl bg-orange-500 flex items-center justify-center text-white shadow-lg group-hover:scale-105 transition-transform">
            <Building2 className="w-7 h-7" />
          </div>
        </Link>
        <h2 className="text-2xl font-black text-[#123c69] dark:text-white tracking-tight">
          {isSomali ? 'Soo Celinta Furaha Sirta ah' : 'Password Recovery'}
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          {isSomali ? 'Dib u hel gelitaanka akoonkaaga BUILDEXA' : 'Reset access to your BUILDEXA account'}
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4 sm:px-0">
        <div className="bg-white dark:bg-slate-900 py-8 px-6 sm:px-10 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl space-y-6">
          {submitted ? (
            <div className="space-y-4 text-center">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto border border-amber-200">
                <Info className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">
                {isSomali ? 'Adeegga Email-ka Lama Xirin' : 'Automated Recovery Not Configured'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                {isSomali ? (
                  <>
                    Dirista email-ka tooska ah weli laguma xirin deegaankan akoonka{' '}
                    <span className="font-semibold text-slate-700 dark:text-slate-200">{email}</span>.
                  </>
                ) : (
                  <>
                    SMTP email gateway is currently not configured on this environment for account{' '}
                    <span className="font-semibold text-slate-700 dark:text-slate-200">{email}</span>.
                  </>
                )}
              </p>
              <div className="bg-slate-50 dark:bg-slate-800 rounded-xl p-4 text-left border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 space-y-1.5">
                <p className="font-semibold text-slate-700 dark:text-slate-100">
                  {isSomali ? 'Sida loo beddelo furahaaga:' : 'How to reset your credentials:'}
                </p>
                <p>1. {isSomali ? 'La xiriir maamulaha nidaamka si toos ah.' : 'Contact your system administrator directly.'}</p>
              </div>
              <Link
                to="/login"
                className="w-full py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-[#123c69] hover:bg-[#1a4f8a] flex items-center justify-center gap-2 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                {isSomali ? 'Ku Noqo Bogga Gelitaanka' : 'Return to Sign In'}
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isSomali ? 'Geli cinwaanka email-ka ee akoonkaaga.' : 'Enter your registered email address below.'}
              </p>

              <InputField
                label={isSomali ? 'Cinwaanka Email-ka' : 'Email Address'}
                id="email"
                name="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="magac@domain.com"
                icon={Mail}
                required
              />

              <button
                type="submit"
                className="w-full py-3 px-4 rounded-xl text-sm font-bold text-white bg-[#123c69] hover:bg-[#1a4f8a] transition-all flex items-center justify-center gap-2 shadow-md"
              >
                <span>{isSomali ? 'Codso Dib-u-dejinta' : 'Request Reset'}</span>
                <Send className="w-4 h-4" />
              </button>

              <div className="text-center pt-2">
                <Link to="/login" className="text-xs font-medium text-slate-500 hover:text-slate-800 flex items-center justify-center gap-1">
                  <ArrowLeft className="w-3.5 h-3.5" /> {isSomali ? 'Ku Noqo Bogga Gelitaanka' : 'Back to Sign In'}
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
