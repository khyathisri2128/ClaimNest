import React from 'react';
import { Award, Users, Shield, Target, Building, BookOpen } from 'lucide-react';
import { Link } from 'react-router-dom';

const TRUSTED_MEMBERS = [
  { name: 'HDFC ERGO', type: 'Health Partner', desc: 'Direct claim settlement and cashless integrations across 12,000+ hospitals.' },
  { name: 'Bajaj Allianz', type: 'Auto Partner', desc: 'Instant damage evaluation integration and cashless garage support pan-India.' },
  { name: 'ICICI Lombard', type: 'General Insurance', desc: 'Robust backing for home protection policies and quick emergency claims.' },
  { name: 'SBI Life', type: 'Life Insurance', desc: 'Reliable term policy claim processing and legacy trust for families.' },
  { name: 'LIC India', type: 'Life Cover Partner', desc: 'Sovereign-backed life settlement integrations for policy verification.' },
  { name: 'Star Health', type: 'Health Partner', desc: 'Comprehensive health plans matching for critical illnesses and day-care.' },
];

export default function AboutPage() {
  return (
    <div className="relative min-h-screen bg-slate-50 py-16 px-4 sm:px-6 lg:px-8 overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-[-10%] left-[-10%] w-[35rem] h-[35rem] rounded-full bg-blue-100/50 blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[30rem] h-[30rem] rounded-full bg-teal-100/40 blur-[100px] pointer-events-none" />

      <div className="max-w-7xl mx-auto relative">
        {/* Page Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="inline-flex items-center gap-1.5 py-1.5 px-3 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 mb-4">
            <Users className="w-3.5 h-3.5" /> About ClaimNest
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-[#0c2d57] leading-tight">
            Connecting Customers and Insurers Online
          </h1>
          <p className="mt-4 text-slate-600 text-base sm:text-lg">
            We are built on a single commitment: making the insurance claims process transparent, extremely fast, and entirely digital.
          </p>
        </div>

        {/* Company Vision & Stats */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center mb-20">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0c2d57] mb-6">Our Mission & Values</h2>
            <p className="text-slate-600 leading-relaxed mb-4">
              Traditionally, filing an insurance claim has meant filing physical folders, visiting bank offices, mailing invoices, and waiting weeks for status updates. ClaimNest was founded to eliminate this friction.
            </p>
            <p className="text-slate-600 leading-relaxed mb-6">
              By putting cutting-edge AI assistance in front of consumers, we guide them on documentation in real time. We enable certified agents to review, request, and verify claims inside a integrated console instantly, reducing settlement cycles from weeks to just a few days.
            </p>
            
            <div className="grid grid-cols-2 gap-6">
              <div className="flex gap-4 items-start">
                <div className="w-10 h-10 bg-blue-50 border border-blue-100 rounded-xl flex items-center justify-center shrink-0">
                  <Target className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-800 text-sm">Our Focus</h4>
                  <p className="text-xs text-slate-500 mt-1">Smarter claim reviews and transparency.</p>
                </div>
              </div>
              <div className="flex gap-4 items-start">
                <div className="w-10 h-10 bg-emerald-50 border border-emerald-100 rounded-xl flex items-center justify-center shrink-0">
                  <Shield className="w-5 h-5 text-emerald-600" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-800 text-sm">Our Guarantee</h4>
                  <p className="text-xs text-slate-500 mt-1">Bank-grade security and SSL audits.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-100 p-8 shadow-sm grid grid-cols-2 gap-6">
            <div className="text-center p-6 bg-slate-50 rounded-xl border border-slate-100">
              <p className="text-3xl sm:text-4xl font-extrabold text-[#0c2d57]">99.8%</p>
              <p className="text-xs font-bold text-slate-700 mt-2">AI Accuracy Rate</p>
              <p className="text-[10px] text-slate-400 mt-1">Verified document processing</p>
            </div>
            <div className="text-center p-6 bg-slate-50 rounded-xl border border-slate-100">
              <p className="text-3xl sm:text-4xl font-extrabold text-[#0c2d57]">&lt; 3 min</p>
              <p className="text-xs font-bold text-slate-700 mt-2">Submission Time</p>
              <p className="text-[10px] text-slate-400 mt-1">Completely digital forms</p>
            </div>
            <div className="text-center p-6 bg-slate-50 rounded-xl border border-slate-100">
              <p className="text-3xl sm:text-4xl font-extrabold text-[#0c2d57]">24 hrs</p>
              <p className="text-xs font-bold text-slate-700 mt-2">Avg. Health Settlement</p>
              <p className="text-[10px] text-slate-400 mt-1">Under network agreements</p>
            </div>
            <div className="text-center p-6 bg-slate-50 rounded-xl border border-slate-100">
              <p className="text-3xl sm:text-4xl font-extrabold text-[#0c2d57]">₹1200Cr+</p>
              <p className="text-xs font-bold text-slate-700 mt-2">Claims Handled</p>
              <p className="text-[10px] text-slate-400 mt-1">Across partner companies</p>
            </div>
          </div>
        </div>

        {/* Partners Section */}
        <div>
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0c2d57]">Our Insurance Network</h2>
            <p className="text-slate-500 text-sm mt-2">We support claims verification with leading private and public insurance underwriters.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {TRUSTED_MEMBERS.map((m, i) => (
              <div key={i} className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center shrink-0">
                    <Award className="w-5 h-5 text-[#0c2d57]" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800 text-base">{m.name}</h3>
                    <span className="text-xs text-blue-600 font-semibold uppercase tracking-wider">{m.type}</span>
                  </div>
                </div>
                <p className="text-slate-500 text-xs leading-relaxed">{m.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
