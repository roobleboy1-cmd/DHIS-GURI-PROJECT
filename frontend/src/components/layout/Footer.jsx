import React from 'react';
import { Link } from 'react-router-dom';
import { Building2, Phone, Mail, MapPin } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

const Footer = () => {
  const { isSomali } = useLanguage();

  return (
    <footer className="bg-[#0d2d4f] text-slate-300 border-t border-white/10 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-4 md:col-span-1">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-orange-500 flex items-center justify-center text-white shadow-md">
                <Building2 className="w-5 h-5" />
              </div>
              <span className="font-extrabold text-lg tracking-wider text-white">BUILDEXA</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              {isSomali
                ? 'BUILDEXA — Nidaamka Maamulka Dhismaha Guryaha iyo Mashaariicda. Waxaa isku xira milkiilayaasha, qandaraasleyaasha, injineerrada, iyo shaqaalaha.'
                : 'BUILDEXA — House Construction & Project Management System. Connecting property owners, contractors, certified engineers, and skilled builders.'}
            </p>
          </div>

          <div className="space-y-3">
            <h5 className="text-xs font-bold uppercase tracking-wider text-white">
              {isSomali ? 'Sahamin' : 'Discover'}
            </h5>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/houses" className="hover:text-white transition-colors">
                  {isSomali ? 'Buugga Guryaha' : 'House Catalog'}
                </Link>
              </li>
              <li>
                <Link to="/designs" className="hover:text-white transition-colors">
                  {isSomali ? 'Naqshadaha Dhismaha' : 'Architectural Plans'}
                </Link>
              </li>
              <li>
                <Link to="/engineers" className="hover:text-white transition-colors">
                  {isSomali ? 'Injineerrada Shahaadeysan' : 'Certified Engineers'}
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h5 className="text-xs font-bold uppercase tracking-wider text-white">
              {isSomali ? 'Gelitaanka Nidaamka' : 'Platform Access'}
            </h5>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/login" className="hover:text-white transition-colors">
                  {isSomali ? 'Gal Nidaamka' : 'Sign In'}
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-white transition-colors">
                  {isSomali ? 'Samee Akoon Cusub' : 'Register New Account'}
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-white transition-colors">
                  {isSomali ? 'Goobta Shaqada' : 'Project Workspace'}
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h5 className="text-xs font-bold uppercase tracking-wider text-white">
              {isSomali ? 'Xiriir & Taageero' : 'Contact & Support'}
            </h5>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-orange-400 shrink-0" />
                <span>Muqdisho, Soomaaliya</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-orange-400 shrink-0" />
                <span>+252 (61) 500-0000</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-orange-400 shrink-0" />
                <span>support@buildexa.com</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-4">
          <p>
            © {new Date().getFullYear()} BUILDEXA —{' '}
            {isSomali
              ? 'Nidaamka Maamulka Dhismaha Guryaha. Xuquuqda oo dhan way dhowran tahay.'
              : 'House Construction & Project Management System. All rights reserved.'}
          </p>
          <p>{isSomali ? 'Nidaam casri ah oo ammaan ah' : 'Built with modern architecture for high reliability'}</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
