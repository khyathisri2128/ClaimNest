import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles, Shield, FileText, CheckCircle, Clock, Zap,
  HeartPulse, Car, Home, Users, Star, ChevronLeft, ChevronRight,
  TrendingUp, Award, Globe, PhoneCall, ArrowRight, Lock, Brain
} from 'lucide-react';

// ── Insurance Types ────────────────────────────────────────────────────
const INSURANCE_TYPES = [
  {
    icon: HeartPulse, color: 'bg-rose-50 text-rose-600 border-rose-100',
    gradient: 'from-rose-500 to-pink-600',
    title: 'Health Insurance',
    desc: 'Covers hospitalization, surgeries, critical illness, and pre- & post-treatment expenses for you and your family.',
    features: ['Cashless Hospitalization', 'Pre & Post Medical Expenses', 'Critical Illness Cover', 'Day-care Procedures'],
    claimTime: '< 24 hrs',
  },
  {
    icon: Car, color: 'bg-blue-50 text-blue-600 border-blue-100',
    gradient: 'from-blue-500 to-indigo-600',
    title: 'Auto Insurance',
    desc: 'Full protection for your vehicle against accidents, theft, natural disasters, and third-party liability.',
    features: ['Accident Damage Cover', 'Theft Protection', 'Third-Party Liability', 'Zero Depreciation Option'],
    claimTime: '< 48 hrs',
  },
  {
    icon: Home, color: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    gradient: 'from-emerald-500 to-teal-600',
    title: 'Home Insurance',
    desc: 'Protect your home and belongings against fire, flood, theft, natural calamities, and structural damage.',
    features: ['Structure Damage Cover', 'Content Protection', 'Natural Disaster Cover', 'Burglary & Theft'],
    claimTime: '< 72 hrs',
  },
  {
    icon: Users, color: 'bg-purple-50 text-purple-600 border-purple-100',
    gradient: 'from-purple-500 to-violet-600',
    title: 'Life Insurance',
    desc: 'Secure your family\'s financial future with comprehensive life cover, savings plans, and term policies.',
    features: ['Death Benefit Payout', 'Premium Waiver', 'Accidental Death Cover', 'Tax Benefits u/s 80C'],
    claimTime: '< 7 days',
  },
];

// ── Testimonials ───────────────────────────────────────────────────────
const TESTIMONIALS = [
  { name: 'Priya Sharma', role: 'Health Insurance Customer', city: 'Mumbai', rating: 5, text: 'I was hospitalized and was worried about huge medical bills. ClaimNest processed my health insurance claim in under 24 hours — completely online. No paperwork, no branch visits!', avatar: 'PS' },
  { name: 'Rahul Mehta', role: 'Auto Insurance Customer', city: 'Delhi', rating: 5, text: 'My car was damaged in an accident. The AI assistant guided me through uploading photos and documents step by step. The agent approved the claim within 2 days. Absolutely brilliant!', avatar: 'RM' },
  { name: 'Anita Krishnan', role: 'Home Insurance Customer', city: 'Bengaluru', rating: 5, text: 'Our apartment was damaged during heavy rains. ClaimNest\'s AI flagged all missing documents immediately. The entire claim process was settled smoothly within a week.', avatar: 'AK' },
  { name: 'Vikram Patel', role: 'Life Insurance Customer', city: 'Ahmedabad', rating: 5, text: 'The KYC process was seamless and transparent. After approval, I submitted Aadhaar, PAN, and bank details online. The settlement reached my account in just 5 days.', avatar: 'VP' },
  { name: 'Sneha Joshi', role: 'Health Insurance Customer', city: 'Pune', rating: 5, text: 'ClaimNest\'s real-time status tracking gave me complete peace of mind. I knew exactly where my claim stood at every step. Best insurance platform I have ever used!', avatar: 'SJ' },
];

// ── How It Works ───────────────────────────────────────────────────────
const HOW_IT_WORKS = [
  { step: '01', icon: Brain, title: 'Chat with AI Advisor', desc: 'Tell the AI assistant your insurance need. It will identify the right coverage type and list all required documents instantly.' },
  { step: '02', icon: FileText, title: 'Submit Claim Online', desc: 'Fill in your claim details and upload scanned documents — hospital bills, photos, FIR copies — all from your dashboard.' },
  { step: '03', icon: Shield, title: 'AI Risk Assessment', desc: 'Our AI audits your documents in real time, generates a risk score, and flags any missing items before the agent even looks.' },
  { step: '04', icon: CheckCircle, title: 'Agent Verification', desc: 'A certified agent reviews your claim online, accesses all uploaded documents, and makes an approval or rejection decision.' },
  { step: '05', icon: Lock, title: 'KYC & Settlement', desc: 'After approval, submit your Aadhaar, PAN, and bank account details. Your payout is transferred within 5–7 working days.' },
];

// ── Trusted Members ────────────────────────────────────────────────────
const TRUSTED_MEMBERS = [
  { name: 'HDFC ERGO', type: 'Health Partner' },
  { name: 'Bajaj Allianz', type: 'Auto Partner' },
  { name: 'ICICI Lombard', type: 'General Insurance' },
  { name: 'SBI Life', type: 'Life Insurance' },
  { name: 'LIC India', type: 'Life Cover Partner' },
  { name: 'Star Health', type: 'Health Partner' },
];

// ── Carousel Component ─────────────────────────────────────────────────
function TestimonialCarousel() {
  const [current, setCurrent] = useState(0);
  const next = useCallback(() => setCurrent(c => (c + 1) % TESTIMONIALS.length), []);
  const prev = useCallback(() => setCurrent(c => (c - 1 + TESTIMONIALS.length) % TESTIMONIALS.length), []);

  useEffect(() => {
    const t = setInterval(next, 5000);
    return () => clearInterval(t);
  }, [next]);

  const t = TESTIMONIALS[current];
  return (
    <div className="relative">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8 sm:p-10">
        <div className="flex gap-1 mb-5">
          {Array.from({ length: t.rating }).map((_, i) => (
            <Star key={i} className="w-5 h-5 text-amber-400 fill-amber-400" />
          ))}
        </div>
        <p className="text-slate-700 text-base sm:text-lg leading-relaxed italic">"{t.text}"</p>
        <div className="flex items-center gap-4 mt-8">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#0c2d57] to-blue-500 text-white font-bold flex items-center justify-center shrink-0">{t.avatar}</div>
          <div>
            <p className="font-bold text-slate-800">{t.name}</p>
            <p className="text-sm text-slate-500">{t.role} · {t.city}</p>
          </div>
        </div>
      </div>
      {/* Controls */}
      <div className="flex items-center justify-between mt-5">
        <div className="flex gap-2">
          {TESTIMONIALS.map((_, i) => (
            <button key={i} onClick={() => setCurrent(i)} className={`w-2 h-2 rounded-full transition-all ${i === current ? 'bg-[#0c2d57] w-6' : 'bg-slate-300'}`} />
          ))}
        </div>
        <div className="flex gap-2">
          <button onClick={prev} className="w-9 h-9 rounded-full border border-slate-200 hover:border-[#0c2d57] flex items-center justify-center transition-all cursor-pointer">
            <ChevronLeft className="w-4 h-4 text-slate-500" />
          </button>
          <button onClick={next} className="w-9 h-9 rounded-full border border-slate-200 hover:border-[#0c2d57] flex items-center justify-center transition-all cursor-pointer">
            <ChevronRight className="w-4 h-4 text-slate-500" />
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Insurance Type Carousel ────────────────────────────────────────────
function InsuranceCarousel() {
  const [active, setActive] = useState(0);
  const ins = INSURANCE_TYPES[active];
  const IconComponent = ins.icon;

  return (
    <div>
      {/* Tabs */}
      <div className="flex flex-wrap gap-2 mb-8 justify-center">
        {INSURANCE_TYPES.map((type, i) => {
          const TabIcon = type.icon;
          return (
            <button
              key={i}
              onClick={() => setActive(i)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-sm transition-all cursor-pointer border ${active === i ? 'bg-[#0c2d57] text-white border-[#0c2d57] shadow-md' : 'bg-white text-slate-600 border-slate-200 hover:border-[#0c2d57]/40'}`}
            >
              <TabIcon className="w-4 h-4" /> {type.title.split(' ')[0]}
            </button>
          );
        })}
      </div>
      {/* Card */}
      <div className={`rounded-2xl bg-gradient-to-br ${ins.gradient} text-white p-8 sm:p-10 flex flex-col lg:flex-row gap-8 items-start`}>
        <div className="flex-1">
          <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center mb-5">
            <IconComponent className="w-7 h-7 text-white" />
          </div>
          <h3 className="text-2xl font-bold mb-3">{ins.title}</h3>
          <p className="text-white/80 leading-relaxed text-sm mb-6">{ins.desc}</p>
          <div className="flex items-center gap-2 bg-white/15 rounded-xl px-4 py-2.5 w-fit">
            <Clock className="w-4 h-4 text-white" />
            <span className="text-sm font-semibold">Average Claim Settlement: {ins.claimTime}</span>
          </div>
        </div>
        <div className="flex-1 bg-white/10 rounded-2xl p-6">
          <p className="text-white/70 text-xs font-bold uppercase tracking-wider mb-4">What's Covered</p>
          <div className="space-y-3">
            {ins.features.map((f, i) => (
              <div key={i} className="flex items-center gap-3">
                <CheckCircle className="w-4 h-4 text-white shrink-0" />
                <span className="text-sm font-semibold text-white">{f}</span>
              </div>
            ))}
          </div>
          <Link to={`/customer/file-claim?type=${ins.title.split(' ')[0]}`} className="mt-6 flex items-center gap-2 bg-white text-[#0c2d57] font-bold px-5 py-2.5 rounded-xl hover:bg-white/90 transition-all w-fit text-sm cursor-pointer">
            Claim {ins.title.split(' ')[0]} Insurance <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}

// ── Main Landing Page ──────────────────────────────────────────────────
export default function LandingPage() {
  return (
    <div className="relative min-h-screen bg-slate-50 overflow-hidden">
      {/* Background blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-[35rem] h-[35rem] rounded-full bg-blue-300/25 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[35rem] h-[35rem] rounded-full bg-emerald-200/20 blur-[120px] pointer-events-none" />

      {/* ── HERO ──────────────────────────────────────────────────── */}
      <section className="relative pt-10 pb-14 sm:pt-14 sm:pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto flex flex-col items-center text-center">
        <span className="inline-flex items-center gap-1.5 py-1.5 px-3 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200 mb-5 animate-pulse">
          <Sparkles className="w-3.5 h-3.5" /> Real-time AI Claims Processing — Active
        </span>
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[#0c2d57] max-w-4xl leading-tight">
          Insurance Claims,{' '}
          <span className="bg-gradient-to-r from-blue-600 to-emerald-500 bg-clip-text text-transparent">
            Settled Instantly
          </span>
          {' '}— 100% Online
        </h1>
        <p className="mt-5 text-base sm:text-lg text-slate-600 max-w-2xl leading-relaxed">
          No branch visits. No paperwork queues. Chat with our AI, upload your documents, and get your claim approved by certified agents in real time.
        </p>
        <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center w-full max-w-sm">
          <Link to="/customer/file-claim" className="flex items-center justify-center gap-2 bg-[#0c2d57] text-white font-bold px-7 py-3.5 rounded-xl shadow-lg hover:bg-[#0c2d57]/90 transition-all duration-200 hover:-translate-y-0.5 text-sm">
            Start Free Claim <ArrowRight className="w-4 h-4" />
          </Link>
          <button
            onClick={() => { document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }}
            className="flex items-center justify-center bg-white text-slate-700 border border-slate-200 font-semibold px-7 py-3.5 rounded-xl hover:bg-slate-50 transition-all duration-200 text-sm cursor-pointer"
          >
            How It Works
          </button>
        </div>
        {/* Trust badges */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-5">
          {[{ icon: Shield, label: 'Bank-Grade Security' }, { icon: Clock, label: 'Claim in Minutes' }, { icon: Award, label: 'IRDAI Compliant' }, { icon: Globe, label: 'Pan-India Coverage' }].map((b, i) => {
            const BadgeIcon = b.icon;
            return (
              <div key={i} className="flex items-center gap-1.5 text-slate-500">
                <BadgeIcon className="w-4 h-4 text-emerald-600" />
                <span className="text-xs font-semibold">{b.label}</span>
              </div>
            );
          })}
        </div>
      </section>

      {/* ── STATS BANNER ──────────────────────────────────────────── */}
      <section className="bg-[#0c2d57] py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-2 sm:grid-cols-4 gap-8 text-center">
          {[
            { value: '2.4M+', label: 'Claims Processed' },
            { value: '99.8%', label: 'AI Accuracy Rate' },
            { value: '< 3 mins', label: 'Avg. Submission Time' },
            { value: '₹1,200 Cr+', label: 'Total Claims Settled' },
          ].map((s, i) => (
            <div key={i}>
              <span className="block text-3xl sm:text-4xl font-extrabold text-white">{s.value}</span>
              <span className="text-sm font-semibold text-blue-200 uppercase mt-1 block tracking-wide">{s.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ── INSURANCE TYPES CAROUSEL ──────────────────────────────── */}
      <section id="insurance" className="scroll-mt-24 py-14 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-10">
          <span className="text-xs font-bold uppercase tracking-widest text-blue-600 bg-blue-50 border border-blue-100 px-3 py-1 rounded-full">Insurance Types</span>
          <h2 className="text-2xl sm:text-4xl font-bold text-[#0c2d57] mt-4">Find the Right Coverage</h2>
          <p className="mt-3 text-slate-600 text-sm sm:text-base">Our AI advisor instantly matches your situation to the correct insurance type and guides you through every step.</p>
        </div>
        <InsuranceCarousel />
      </section>

      {/* ── HOW IT WORKS ──────────────────────────────────────────── */}
      <section id="how-it-works" className="scroll-mt-24 bg-slate-100/60 py-14 sm:py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-600 bg-emerald-50 border border-emerald-100 px-3 py-1 rounded-full">Process</span>
            <h2 className="text-2xl sm:text-4xl font-bold text-[#0c2d57] mt-4">From Claim to Payout in 5 Steps</h2>
            <p className="mt-3 text-slate-600 text-sm sm:text-base">Everything happens in your browser. No branch. No fax. No waiting rooms.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
            {HOW_IT_WORKS.map((step, i) => {
              const StepIcon = step.icon;
              return (
                <div key={i} className="relative bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex flex-col items-center text-center hover:shadow-md transition-shadow">
                  <div className="absolute -top-3 left-6 bg-[#0c2d57] text-white text-xs font-bold px-2.5 py-1 rounded-full">{step.step}</div>
                  <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center mb-4 mt-2">
                    <StepIcon className="w-5 h-5 text-[#0c2d57]" />
                  </div>
                  <h3 className="text-sm font-bold text-[#0c2d57] mb-2">{step.title}</h3>
                  <p className="text-xs text-slate-500 leading-relaxed">{step.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── WHY CLAIMNEST ─────────────────────────────────────────── */}
      <section id="features" className="scroll-mt-24 py-14 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="text-xs font-bold uppercase tracking-widest text-purple-600 bg-purple-50 border border-purple-100 px-3 py-1 rounded-full">Why ClaimNest</span>
          <h2 className="text-2xl sm:text-4xl font-bold text-[#0c2d57] mt-4">Built for the Modern Policyholder</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { icon: Brain, color: 'bg-blue-50 text-blue-600', title: 'AI-Powered Guidance', desc: 'Our Gemini-powered AI advisor identifies your insurance type, lists required documents, and answers every question instantly.' },
            { icon: Shield, color: 'bg-emerald-50 text-emerald-600', title: 'Fraud Detection Engine', desc: 'Advanced AI models audit claim submissions in real time, generating risk scores and flagging suspicious documents automatically.' },
            { icon: Zap, color: 'bg-amber-50 text-amber-600', title: 'Real-Time Sync', desc: 'Socket.io-powered live dashboards push every status change — from submission to settlement — to you the instant it happens.' },
            { icon: Lock, color: 'bg-slate-50 text-slate-600', title: 'Bank-Grade Security', desc: 'JWT access tokens, OTP verification, and encrypted GridFS document storage keep your sensitive data protected at every layer.' },
            { icon: FileText, color: 'bg-rose-50 text-rose-600', title: 'Digital Document Vault', desc: 'All uploaded claim files are stored securely in GridFS cloud storage and accessible by authorized agents at any time.' },
            { icon: TrendingUp, color: 'bg-purple-50 text-purple-600', title: 'Transparent Tracking', desc: 'Track your claim through every stage with a clear progress timeline — Pending → Review → Approved → KYC → Settled.' },
          ].map((f, i) => {
            const FIcon = f.icon;
            return (
              <div key={i} className="bg-white/70 backdrop-blur-md border border-slate-100 p-7 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
                <div className={`w-11 h-11 ${f.color} rounded-xl flex items-center justify-center mb-5`}>
                  <FIcon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-[#0c2d57] mb-2">{f.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* ── TESTIMONIALS ──────────────────────────────────────────── */}
      <section id="reviews" className="scroll-mt-24 bg-slate-100/60 py-14 sm:py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-10">
            <span className="text-xs font-bold uppercase tracking-widest text-amber-600 bg-amber-50 border border-amber-100 px-3 py-1 rounded-full">Happy Customers</span>
            <h2 className="text-2xl sm:text-4xl font-bold text-[#0c2d57] mt-4">Trusted by Thousands Across India</h2>
            <p className="mt-3 text-slate-500 text-sm">Real stories from real policyholders who settled their claims without stepping out of their homes.</p>
          </div>
          <TestimonialCarousel />
          {/* Rating summary */}
          <div className="mt-10 grid grid-cols-3 gap-4 sm:gap-8">
            {[{ value: '4.9/5', label: 'Average Rating', sub: 'Based on 12,400+ reviews' }, { value: '98%', label: 'Satisfaction Rate', sub: 'Among settled claims' }, { value: '50K+', label: 'Happy Customers', sub: 'Across all insurance types' }].map((r, i) => (
              <div key={i} className="text-center bg-white rounded-xl p-5 shadow-sm border border-slate-100">
                <p className="text-2xl font-extrabold text-[#0c2d57]">{r.value}</p>
                <p className="text-xs font-bold text-slate-700 mt-1">{r.label}</p>
                <p className="text-xs text-slate-400 mt-0.5">{r.sub}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── TRUSTED PARTNERS ──────────────────────────────────────── */}
      <section id="about" className="scroll-mt-24 py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <p className="text-center text-xs font-bold uppercase tracking-widest text-slate-400 mb-8">Trusted by India's Leading Insurers</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {TRUSTED_MEMBERS.map((m, i) => (
            <div key={i} className="bg-white border border-slate-100 rounded-xl p-4 text-center shadow-sm hover:shadow-md transition-shadow">
              <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center mx-auto mb-3">
                <Award className="w-5 h-5 text-[#0c2d57]" />
              </div>
              <p className="text-xs font-bold text-slate-800">{m.name}</p>
              <p className="text-xs text-slate-400 mt-0.5">{m.type}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA BANNER ────────────────────────────────────────────── */}
      <section id="contact" className="px-4 sm:px-6 lg:px-8 pb-16">
        <div className="max-w-7xl mx-auto bg-gradient-to-br from-[#0c2d57] to-blue-700 rounded-3xl p-10 sm:p-16 text-center text-white shadow-2xl">
          <PhoneCall className="w-10 h-10 text-blue-300 mx-auto mb-5" />
          <h2 className="text-3xl sm:text-4xl font-extrabold mb-4">Ready to File Your Claim?</h2>
          <p className="text-blue-200 text-sm sm:text-base max-w-xl mx-auto mb-8">Join over 50,000 customers who have settled their insurance claims online with ClaimNest. No queues, no paperwork, no delays.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/customer/file-claim" className="flex items-center justify-center gap-2 bg-white text-[#0c2d57] font-bold px-8 py-4 rounded-xl hover:bg-blue-50 transition-all text-sm">
              Get Started Free <ArrowRight className="w-4 h-4" />
            </Link>
            <Link to="/login" className="flex items-center justify-center gap-2 border border-white/30 text-white font-semibold px-8 py-4 rounded-xl hover:bg-white/10 transition-all text-sm">
              Login to My Account
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
