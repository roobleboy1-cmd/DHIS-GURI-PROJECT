import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Building2, Mail, Lock, User, Phone, AlertCircle, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import InputField from '../components/forms/InputField';
import SelectField from '../components/forms/SelectField';
import ThemeToggle from '../components/common/ThemeToggle';
import LanguageToggle from '../components/common/LanguageToggle';

const Register = () => {
  const { register } = useAuth();
  const { isSomali } = useLanguage();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    phone: '',
    password: '',
    confirm_password: '',
    role: 'client',
    agree_terms: false,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirm_password) {
      setError(isSomali ? 'Labada fure ee sirta ah isma laha.' : 'Passwords do not match.');
      return;
    }

    if (!formData.agree_terms) {
      setError(
        isSomali
          ? 'Waa inaad ogolaataa Shuruudaha Adeegga si aad isu diiwaangeliso.'
          : 'You must agree to the Terms of Service to register.'
      );
      return;
    }

    setLoading(true);
    try {
      await register({
        full_name: formData.full_name,
        email: formData.email,
        phone: formData.phone,
        password: formData.password,
        role: formData.role,
      });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err.message || (isSomali ? 'Diiwaangelintu way fashilantay.' : 'Registration failed.'));
    } finally {
      setLoading(false);
    }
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
          {isSomali ? 'Samee Akoon Cusub' : 'Create an Account'}
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          {isSomali
            ? 'Ku biir BUILDEXA adigoo ah Macmiil, Qandaraasle, ama Injineer'
            : 'Join BUILDEXA as a Client, Contractor, or Certified Engineer'}
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4 sm:px-0">
        <div className="bg-white dark:bg-slate-900 py-8 px-6 sm:px-10 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl space-y-6">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 flex items-start gap-2.5 text-xs text-rose-700 dark:text-rose-300">
              <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <InputField
              label={isSomali ? 'Magaca Buuxa' : 'Full Name'}
              id="full_name"
              name="full_name"
              value={formData.full_name}
              onChange={handleChange}
              placeholder={isSomali ? 'tusaale: Mahad Cali Cumar' : 'e.g. Mahad Ali Omar'}
              icon={User}
              required
            />

            <InputField
              label={isSomali ? 'Cinwaanka Email-ka' : 'Email Address'}
              id="email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="magac@domain.com"
              icon={Mail}
              required
            />

            <InputField
              label={isSomali ? 'Lambarka Telefoonka' : 'Phone Number'}
              id="phone"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="+252 61 XXXXXXX"
              icon={Phone}
            />

            <SelectField
              label={isSomali ? 'Doorka Akoonka' : 'Account Role'}
              id="role"
              name="role"
              value={formData.role}
              onChange={handleChange}
              options={[
                { value: 'client', label: isSomali ? 'Macmiil / Milkiile Guri' : 'Client / House Owner' },
                { value: 'contractor', label: isSomali ? 'Qandaraasle Dhisme' : 'Construction Contractor' },
                { value: 'engineer', label: isSomali ? 'Injineer Dhisme' : 'Structural / Civil Engineer' },
              ]}
              required
            />

            <InputField
              label={isSomali ? 'Furaha Sirta ah' : 'Password'}
              id="password"
              name="password"
              type="password"
              value={formData.password}
              onChange={handleChange}
              placeholder={isSomali ? 'Ugu yaraan 6 xaraf' : 'Min. 6 characters'}
              icon={Lock}
              required
            />

            <InputField
              label={isSomali ? 'Xaqiiji Furaha Sirta ah' : 'Confirm Password'}
              id="confirm_password"
              name="confirm_password"
              type="password"
              value={formData.confirm_password}
              onChange={handleChange}
              placeholder={isSomali ? 'Ku celi furaha sirta ah' : 'Repeat password'}
              icon={Lock}
              required
            />

            <div className="flex items-start gap-2 pt-1 text-xs text-slate-600 dark:text-slate-300">
              <input
                id="agree_terms"
                name="agree_terms"
                type="checkbox"
                checked={formData.agree_terms}
                onChange={handleChange}
                className="mt-0.5 rounded border-slate-300 text-primary focus:ring-primary"
                required
              />
              <label htmlFor="agree_terms" className="cursor-pointer">
                {isSomali ? (
                  <>
                    Waxaan ogolahay <span className="text-[#123c69] dark:text-orange-400 font-medium underline">Shuruudaha Adeegga</span> iyo xeerarka badqabka dhismaha.
                  </>
                ) : (
                  <>
                    I agree to the <span className="text-[#123c69] dark:text-orange-400 font-medium underline">Terms of Service</span> and construction safety policies.
                  </>
                )}
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 rounded-xl text-sm font-bold text-white bg-[#123c69] hover:bg-[#1a4f8a] active:bg-[#0d2d4f] shadow-md hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>{isSomali ? 'Waa la diiwaangelinayaa...' : 'Registering...'}</span>
                </>
              ) : (
                <>
                  <span>{isSomali ? 'Samee Akoon' : 'Create Account'}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="border-t border-slate-100 dark:border-slate-800 pt-5 text-center text-xs text-slate-500 dark:text-slate-400">
            {isSomali ? 'Horay ma u lahayd akoon?' : 'Already have an account?'}{' '}
            <Link to="/login" className="font-bold text-[#123c69] dark:text-orange-400 hover:text-orange-600 transition-colors">
              {isSomali ? 'Gal Nidaamka' : 'Sign in'}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
