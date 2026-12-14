import React, { useState, useEffect } from 'react';
import { User, Lock, Phone, CheckCircle2, AlertCircle } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import InputField from '../components/forms/InputField';
import TextAreaField from '../components/forms/TextAreaField';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ImageUpload from '../components/common/ImageUpload';

const UserProfile = () => {
  const { updateUser } = useAuth();
  const { isSomali } = useLanguage();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const [formData, setFormData] = useState({
    full_name: '',
    phone: '',
    avatar_url: '',
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState('');
  const [profileError, setProfileError] = useState('');

  const [engineerData, setEngineerData] = useState({
    license_number: '',
    specialization: '',
    experience_years: '',
    bio: '',
    company_name: '',
  });
  const [savingEngineer, setSavingEngineer] = useState(false);

  const [contractorData, setContractorData] = useState({
    companyName: '',
    licenseNumber: '',
    specialization: '',
    experienceYears: '',
    bio: '',
  });
  const [savingContractor, setSavingContractor] = useState(false);

  const [workerData, setWorkerData] = useState({
    availability_status: 'available',
  });
  const [savingWorker, setSavingWorker] = useState(false);

  const [passwordData, setPasswordData] = useState({
    current_password: '',
    new_password: '',
    confirm_password: '',
  });
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const fetchProfile = () => {
    setLoading(true);
    api.get('/auth/profile')
      .then((res) => {
        const p = res.data?.data;
        setProfile(p);
        setFormData({
          full_name: p.full_name || '',
          phone: p.phone || '',
          avatar_url: p.avatar_url || '',
        });

        if (p.engineer_profile) {
          setEngineerData({
            license_number: p.engineer_profile.license_number || '',
            specialization: p.engineer_profile.specialization || '',
            experience_years: p.engineer_profile.experience_years || '',
            bio: p.engineer_profile.bio || '',
            company_name: p.engineer_profile.company_name || '',
          });
        }

        if (p.contractor_profile) {
          setContractorData({
            companyName: p.contractor_profile.company_name || '',
            licenseNumber: p.contractor_profile.license_number || '',
            specialization: p.contractor_profile.specialization || '',
            experienceYears: p.contractor_profile.experience_years || '',
            bio: p.contractor_profile.bio || '',
          });
        }

        if (p.worker_profile) {
          setWorkerData({
            availability_status: p.worker_profile.availability_status || 'available',
          });
        }
      })
      .catch((err) => {
        console.error('Failed to load profile:', err);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileSuccess('');
    setProfileError('');
    try {
      const res = await api.put('/auth/profile', formData);
      updateUser(res.data?.data);
      setProfileSuccess(isSomali ? 'Xogta akoonka si guul leh ayaa loo keydiyay.' : 'Profile details saved successfully.');
    } catch (err) {
      setProfileError(err.response?.data?.message || err.message);
    } finally {
      setSavingProfile(false);
    }
  };

  const handleUpdateEngineer = async (e) => {
    e.preventDefault();
    setSavingEngineer(true);
    try {
      await api.put('/engineers/profile', {
        ...engineerData,
        experience_years: Number(engineerData.experience_years) || 0,
      });
      alert(isSomali ? 'Xogta injineerka waa la cusboonaysiiyay.' : 'Engineering credentials updated successfully.');
    } catch (err) {
      alert(err.response?.data?.message || err.message);
    } finally {
      setSavingEngineer(false);
    }
  };

  const handleUpdateContractor = async (e) => {
    e.preventDefault();
    setSavingContractor(true);
    try {
      await api.put('/contractors/profile', {
        ...contractorData,
        experienceYears: Number(contractorData.experienceYears) || 0,
      });
      alert(isSomali ? 'Xogta qandaraaslaha waa la cusboonaysiiyay.' : 'Contractor profile updated successfully.');
    } catch (err) {
      alert(err.response?.data?.message || err.message);
    } finally {
      setSavingContractor(false);
    }
  };

  const handleUpdateWorkerAvailability = async (e) => {
    e.preventDefault();
    setSavingWorker(true);
    try {
      await api.patch('/workers/availability', workerData);
      alert(isSomali ? 'Xaaladda diyaar-ahaanshaha waa la cusboonaysiiyay.' : 'Field availability updated.');
    } catch (err) {
      alert(err.response?.data?.message || err.message);
    } finally {
      setSavingWorker(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPasswordSuccess('');
    setPasswordError('');

    if (passwordData.new_password !== passwordData.confirm_password) {
      setPasswordError(isSomali ? 'Labada fure ee cusub isma laha.' : 'New passwords do not match.');
      return;
    }

    setSavingPassword(true);
    try {
      await api.put('/auth/change-password', {
        current_password: passwordData.current_password,
        new_password: passwordData.new_password,
      });
      setPasswordSuccess(isSomali ? 'Furaha sirta ah si guul leh ayaa loo beddelay.' : 'Password successfully changed.');
      setPasswordData({ current_password: '', new_password: '', confirm_password: '' });
    } catch (err) {
      setPasswordError(err.response?.data?.message || err.message);
    } finally {
      setSavingPassword(false);
    }
  };

  if (loading) {
    return (
      <LoadingSpinner
        message={isSomali ? 'Soo dejinaya xogta akoonkaaga...' : 'Loading user account credentials...'}
      />
    );
  }

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight">
          {isSomali ? 'Profile-ka & Dejinta Akoonka' : 'Account Profile & Settings'}
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          {isSomali
            ? 'Maamul xogtaada gaarka ah, shahaadooyinka, iyo amniga furaha sirta ah.'
            : 'Manage your credentials, role privileges, and security authentication.'}
        </p>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex items-center gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
          {profile?.avatar_url ? (
            <img
              src={profile.avatar_url}
              alt={profile.full_name}
              className="w-16 h-16 rounded-2xl object-cover shadow-md border-2 border-slate-200 shrink-0"
              onError={(e) => {
                e.target.style.display = 'none';
              }}
            />
          ) : (
            <div className="w-16 h-16 rounded-2xl bg-[#123c69] text-white flex items-center justify-center font-black text-2xl shadow-md shrink-0">
              {profile?.full_name?.charAt(0).toUpperCase() || 'U'}
            </div>
          )}
          <div>
            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">{profile?.full_name}</h3>
            <p className="text-xs text-slate-400">{profile?.email}</p>
            <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-orange-50 text-orange-600 border border-orange-200">
              {profile?.role}
            </span>
          </div>
        </div>

        {profileSuccess && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{profileSuccess}</span>
          </div>
        )}
        {profileError && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600" />
            <span>{profileError}</span>
          </div>
        )}

        <form onSubmit={handleUpdateProfile} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InputField
              label={isSomali ? 'Magaca Buuxa' : 'Full Name'}
              value={formData.full_name}
              onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
              icon={User}
              required
            />
            <InputField
              label={isSomali ? 'Lambarka Telefoonka' : 'Phone Number'}
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              placeholder="+252 61 XXXXXXX"
              icon={Phone}
            />
          </div>

          <ImageUpload
            label={isSomali ? 'Sawirka Profile-ka' : 'Profile Photo'}
            value={formData.avatar_url}
            onChange={(url) => setFormData({ ...formData, avatar_url: url })}
            folder="buildexa/avatars"
          />

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={savingProfile}
              className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-[#123c69] hover:bg-[#1a4f8a] transition-all shadow-md disabled:opacity-50"
            >
              {savingProfile ? (isSomali ? 'Keydinaya...' : 'Saving...') : (isSomali ? 'Keydi Isbeddelada' : 'Save Profile Changes')}
            </button>
          </div>
        </form>
      </div>

      {profile?.role === 'engineer' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-xs space-y-6">
          <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">
              {isSomali ? 'Xogta Xirfadda Injineerka' : 'Licensed Engineer Portfolio Details'}
            </h3>
            <p className="text-xs text-slate-400">
              {isSomali ? 'Macluumaadka ka muuqda bogga injineerrada.' : 'Information displayed on your public engineering profile.'}
            </p>
          </div>

          <form onSubmit={handleUpdateEngineer} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <InputField
                label={isSomali ? 'Lambarka Shatiga Injineernimada' : 'Engineering License Number'}
                value={engineerData.license_number}
                onChange={(e) => setEngineerData({ ...engineerData, license_number: e.target.value })}
                placeholder="SOM-ENG-88219"
              />
              <InputField
                label={isSomali ? 'Takhasuska' : 'Primary Specialization'}
                value={engineerData.specialization}
                onChange={(e) => setEngineerData({ ...engineerData, specialization: e.target.value })}
                placeholder={isSomali ? 'Dhismaha Guryaha & Biraha' : 'Structural Engineering'}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <InputField
                label={isSomali ? 'Sanadaha Khibradda' : 'Years of Experience'}
                type="number"
                value={engineerData.experience_years}
                onChange={(e) => setEngineerData({ ...engineerData, experience_years: e.target.value })}
                placeholder="10"
              />
              <InputField
                label={isSomali ? 'Magaca Shirkadda' : 'Company Name'}
                value={engineerData.company_name}
                onChange={(e) => setEngineerData({ ...engineerData, company_name: e.target.value })}
                placeholder="BUILDEXA Engineering"
              />
            </div>

            <TextAreaField
              label={isSomali ? 'Taariikh Kooban & Shahaadooyin' : 'Professional Bio'}
              value={engineerData.bio}
              onChange={(e) => setEngineerData({ ...engineerData, bio: e.target.value })}
              rows={4}
            />

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={savingEngineer}
                className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-orange-500 hover:bg-orange-600 transition-all shadow-md disabled:opacity-50"
              >
                {savingEngineer ? (isSomali ? 'Keydinaya...' : 'Saving...') : (isSomali ? 'Cusboonaysii Xogta Injineerka' : 'Update Engineering Credentials')}
              </button>
            </div>
          </form>
        </div>
      )}

      {profile?.role === 'contractor' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-xs space-y-6">
          <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">
              {isSomali ? 'Xogta Shirkadda Qandaraaslaha' : 'Contractor Company Profile'}
            </h3>
            <p className="text-xs text-slate-400">
              {isSomali ? 'Faahfaahinta shirkaddaada fulinta dhismaha.' : 'Your contracting company license and specialization details.'}
            </p>
          </div>

          <form onSubmit={handleUpdateContractor} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <InputField
                label={isSomali ? 'Magaca Shirkadda Qandaraaska' : 'Company Name'}
                value={contractorData.companyName}
                onChange={(e) => setContractorData({ ...contractorData, companyName: e.target.value })}
              />
              <InputField
                label={isSomali ? 'Lambarka Shatiga Qandaraaska' : 'Contractor License Number'}
                value={contractorData.licenseNumber}
                onChange={(e) => setContractorData({ ...contractorData, licenseNumber: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <InputField
                label={isSomali ? 'Qaybta Fulinta' : 'Specialization'}
                value={contractorData.specialization}
                onChange={(e) => setContractorData({ ...contractorData, specialization: e.target.value })}
              />
              <InputField
                label={isSomali ? 'Sanadaha Khibradda' : 'Years of Experience'}
                type="number"
                value={contractorData.experienceYears}
                onChange={(e) => setContractorData({ ...contractorData, experienceYears: e.target.value })}
              />
            </div>

            <TextAreaField
              label={isSomali ? 'Faahfaahin Kooban' : 'Company Bio'}
              value={contractorData.bio}
              onChange={(e) => setContractorData({ ...contractorData, bio: e.target.value })}
              rows={3}
            />

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={savingContractor}
                className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-orange-500 hover:bg-orange-600 transition-all shadow-md disabled:opacity-50"
              >
                {savingContractor ? (isSomali ? 'Keydinaya...' : 'Saving...') : (isSomali ? 'Cusboonaysii Xogta Qandaraaslaha' : 'Update Contractor Profile')}
              </button>
            </div>
          </form>
        </div>
      )}

      {profile?.role === 'worker' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-xs space-y-4">
          <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">
              {isSomali ? 'Xaaladda Diyaar-ahaanshaha Goobta' : 'Site Availability Status'}
            </h3>
            <p className="text-xs text-slate-400">
              {isSomali ? 'U sheeg injineerrada iyo qandaraasleyaasha inaad shaqo u diyaar tahay.' : 'Let supervisors know when you are open for site deployment.'}
            </p>
          </div>

          <form onSubmit={handleUpdateWorkerAvailability} className="flex items-center gap-3">
            <select
              value={workerData.availability_status}
              onChange={(e) => setWorkerData({ ...workerData, availability_status: e.target.value })}
              className="px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-200 font-semibold"
            >
              <option value="available">{isSomali ? 'Diyaar u ah Shaqo Cusub' : 'Available for New Project Deployment'}</option>
              <option value="busy">{isSomali ? 'Mashquul (Goob Shaqo Ku Jira)' : 'Currently Deployed on Active Site (Busy)'}</option>
              <option value="unavailable">{isSomali ? 'Fasax / Aan Diyaar Ahayn' : 'On Leave / Unavailable'}</option>
            </select>

            <button
              type="submit"
              disabled={savingWorker}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-[#123c69] hover:bg-[#1a4f8a] text-white disabled:opacity-50"
            >
              {savingWorker ? (isSomali ? 'Keydinaya...' : 'Saving...') : (isSomali ? 'Cusboonaysii' : 'Update Status')}
            </button>
          </form>
        </div>
      )}

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-xs space-y-6">
        <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
          <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">
            {isSomali ? 'Beddelidda Furaha Sirta ah' : 'Security Credentials'}
          </h3>
          <p className="text-xs text-slate-400">
            {isSomali ? 'Cusboonaysii furahaaga sirta ah ee gelitaanka.' : 'Update your access passphrase.'}
          </p>
        </div>

        {passwordSuccess && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{passwordSuccess}</span>
          </div>
        )}
        {passwordError && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600" />
            <span>{passwordError}</span>
          </div>
        )}

        <form onSubmit={handleChangePassword} className="space-y-4 max-w-md">
          <InputField
            label={isSomali ? 'Furaha Sirta ah ee Hadda' : 'Current Password'}
            type="password"
            value={passwordData.current_password}
            onChange={(e) => setPasswordData({ ...passwordData, current_password: e.target.value })}
            placeholder="••••••••"
            icon={Lock}
            required
          />

          <InputField
            label={isSomali ? 'Furaha Sirta ah ee Cusub' : 'New Password'}
            type="password"
            value={passwordData.new_password}
            onChange={(e) => setPasswordData({ ...passwordData, new_password: e.target.value })}
            placeholder={isSomali ? 'Ugu yaraan 6 xaraf' : 'Min. 6 characters'}
            icon={Lock}
            required
          />

          <InputField
            label={isSomali ? 'Xaqiiji Furaha Cusub' : 'Confirm New Password'}
            type="password"
            value={passwordData.confirm_password}
            onChange={(e) => setPasswordData({ ...passwordData, confirm_password: e.target.value })}
            placeholder={isSomali ? 'Ku celi furaha cusub' : 'Repeat new password'}
            icon={Lock}
            required
          />

          <button
            type="submit"
            disabled={savingPassword}
            className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-slate-800 hover:bg-slate-900 transition-all shadow-xs disabled:opacity-50"
          >
            {savingPassword ? (isSomali ? 'Cusboonaysiinaya...' : 'Updating...') : (isSomali ? 'Beddel Furaha Sirta ah' : 'Change Password')}
          </button>
        </form>
      </div>
    </div>
  );
};

export default UserProfile;
