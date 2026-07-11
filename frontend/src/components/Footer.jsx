import React from 'react';
import { Link } from 'react-router-dom';
import Logo from './Logo';
import { Shield, Brain, Zap, Cloud, HeartPulse, Car, Home, Users } from 'lucide-react';

const footerLinks = {
  Product: [
    { label: 'File a Claim', to: '/customer/dashboard' },
    { label: 'Track Claim Status', to: '/customer/dashboard' },
    { label: 'AI Policy Advisor', to: '/customer/dashboard' },
    { label: 'Document Vault', to: '/customer/dashboard' },
  ],
  Insurance: [
    { label: 'Health Insurance', to: '/customer/file-claim?type=Health', icon: HeartPulse },
    { label: 'Auto Insurance', to: '/customer/file-claim?type=Auto', icon: Car },
    { label: 'Home Insurance', to: '/customer/file-claim?type=Home', icon: Home },
    { label: 'Life Insurance', to: '/customer/file-claim?type=Life', icon: Users },
  ],
  Company: [
    { label: 'About ClaimNest', to: '/#about' },
    { label: 'Privacy Policy', to: '/' },
    { label: 'Terms of Service', to: '/' },
    { label: 'Contact Support', to: '/#contact' },
  ],
  Portals: [
    { label: 'Customer Login', to: '/login' },
    { label: 'Agent Console', to: '/login' },
    { label: 'Customer Register', to: '/signup' },
    { label: 'Agent Register', to: '/signup' },
  ],
};

const featureBadges = [
  { icon: Shield, label: 'Secure Payouts', sub: 'Direct Bank Settlement' },
  { icon: Brain, label: 'AI Claim Advisor', sub: '24/7 Smart Matching' },
  { icon: Zap, label: 'Instant Settlement', sub: 'Quick Digital Verification' },
  { icon: Cloud, label: 'Document Safe Vault', sub: 'Encrypted & Privacy Protected' },
];

export default function Footer() {
  return (
    <footer className="bg-[#060f1e] text-slate-400 mt-auto">

      {/* Feature Badges Banner */}
      <div className="border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {featureBadges.map((f, i) => {
              const IconComponent = f.icon;
              return (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white/5 border border-white/10 rounded-xl flex items-center justify-center shrink-0">
                    <IconComponent className="w-5 h-5 text-blue-400" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">{f.label}</p>
                    <p className="text-xs text-slate-500">{f.sub}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-10">

          {/* Brand Column */}
          <div className="md:col-span-1">
            <Logo layout="vertical" iconSize={48} className="opacity-90" />
            <p className="mt-5 text-sm leading-relaxed text-slate-500">
              An AI-driven, fully online insurance claims management platform. Submit claims, upload documents, and track approvals — all from one secure dashboard.
            </p>
            {/* Social Icons */}
            <div className="flex gap-3 mt-5">
              {[
                { path: 'M23 3a10.9 10.9 0 01-3.14 1.53 4.48 4.48 0 00-7.86 3v1A10.66 10.66 0 013 4s-4 9 5 13a11.64 11.64 0 01-7 2c9 5 20 0 20-11.5a4.5 4.5 0 00-.08-.83A7.72 7.72 0 0023 3z', label: 'Twitter' },
                { path: 'M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-2-2 2 2 0 00-2 2v7h-4v-7a6 6 0 016-6zM2 9h4v12H2z M2 6.5a2 2 0 112.5-2 2 2 0 01-2.5 2z', label: 'LinkedIn' },
              ].map((s, i) => (
                <a key={i} href="#" aria-label={s.label} className="w-8 h-8 bg-white/5 hover:bg-white/10 rounded-lg flex items-center justify-center transition-all">
                  <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d={s.path} />
                  </svg>
                </a>
              ))}
            </div>
          </div>

          {/* Link Columns */}
          {Object.entries(footerLinks).map(([section, links]) => (
            <div key={section}>
              <h3 className="text-xs font-bold uppercase tracking-widest text-slate-300 mb-4">{section}</h3>
              <ul className="space-y-2.5">
                {links.map((link) => {
                  const LinkIcon = link.icon;
                  return (
                    <li key={link.label}>
                      <Link
                        to={link.to}
                        className="text-sm text-slate-500 hover:text-white transition-colors flex items-center gap-2"
                      >
                        {LinkIcon && <LinkIcon className="w-4 h-4 text-slate-500 group-hover:text-white" />}
                        {link.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Insurance Registry & Status Bar */}
      <div className="border-t border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div className="flex items-center gap-5 flex-wrap justify-center sm:justify-start">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></span>
              <span className="text-xs text-slate-400 font-medium">IRDAI Registered Broker #182/26</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" style={{ animationDelay: '0.5s' }}></span>
              <span className="text-xs text-slate-400 font-medium">Cashless Network Guarantee</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" style={{ animationDelay: '1s' }}></span>
              <span className="text-xs text-slate-400 font-medium">Secured by 256-bit SSL</span>
            </div>
          </div>
          <div className="text-xs text-slate-500 text-center sm:text-right leading-relaxed">
            <p>© {new Date().getFullYear()} <span className="text-slate-300 font-semibold">ClaimNest Insurance Web Aggregator Pvt Ltd.</span> All rights reserved.</p>
            <p className="text-[10px] text-slate-650 mt-1">Disclaimer: Insurance is the subject matter of solicitation. Standard terms and conditions apply.</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
