import React from 'react';
import { Brain, Shield, Zap, Lock, FileText, TrendingUp, Sparkles, CheckCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function FeaturesPage() {
  const detailedFeatures = [
    {
      icon: Brain,
      color: 'bg-blue-50 text-blue-600 border-blue-100',
      title: 'AI-Powered Guidance',
      desc: 'Our intelligent chatbot interacts with customers to answer queries, suggest eligible insurance policies, and guide them through document requirements without needing to visit physical bank branches.',
      bullets: ['Contextual policy matching', 'Interactive document check-list', 'Real-time response in plain language', 'Instant claim readiness check']
    },
    {
      icon: Shield,
      color: 'bg-emerald-50 text-emerald-600 border-emerald-100',
      title: 'Fraud Detection Engine',
      desc: 'Integrated AI algorithms automatically scan uploaded claim documents, verifying authenticity, evaluating risk scores, and alerting agents of potential inconsistencies to ensure secure claims.',
      bullets: ['Automated risk scoring', 'Metadata and duplicate checks', 'Proactive agent alerts', 'Saves hours of audit time']
    },
    {
      icon: Zap,
      color: 'bg-amber-50 text-amber-600 border-amber-100',
      title: 'Real-Time Synchronization',
      desc: 'Powered by Socket.io, our dashboards keep policyholders and agents synced in real time. The moment an agent approves a claim, the customer is notified instantly.',
      bullets: ['Instant status push notifications', 'No page refreshes required', 'Live message updates during review', 'Transparent claim progression timeline']
    },
    {
      icon: Lock,
      color: 'bg-purple-50 text-purple-600 border-purple-100',
      title: 'Bank-Grade Security & Authentication',
      desc: 'ClaimNest takes data security seriously. We utilize secure JWT tokens, double OTP verification (during login/registration), and strictly separated role privileges.',
      bullets: ['Access and refresh token model', 'Multi-factor email OTP verify', 'Hierarchical role guards (Agent vs Customer)', 'Secure cross-origin request isolation']
    },
    {
      icon: FileText,
      color: 'bg-rose-50 text-rose-600 border-rose-100',
      title: 'GridFS Document Vault',
      desc: 'All insurance claim invoices, receipts, and identification documents are safely stored in MongoDB\'s GridFS. This separates large binary payloads from standard schema queries.',
      bullets: ['Scalable chunked database storage', 'Authorized-only document downloads', 'Preserved original file types and metadata', 'Streamlined file retrieval for agent consoles']
    },
    {
      icon: TrendingUp,
      color: 'bg-teal-50 text-teal-600 border-teal-100',
      title: 'KYC & Automated Bank Settlement',
      desc: 'Post-approval, customers can securely submit Aadhaar, PAN, and banking details. Once validated, settlements are directly wired to their verified bank accounts.',
      bullets: ['Secured post-approval verification portal', 'Consent-driven terms acceptance', 'Immediate transition to Settled status', 'Eliminates paper-based payouts']
    }
  ];

  return (
    <div className="relative min-h-screen bg-slate-50 py-16 px-4 sm:px-6 lg:px-8 overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-[-10%] right-[-10%] w-[35rem] h-[35rem] rounded-full bg-blue-100/50 blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[30rem] h-[30rem] rounded-full bg-emerald-100/40 blur-[100px] pointer-events-none" />

      <div className="max-w-7xl mx-auto relative">
        {/* Page Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="inline-flex items-center gap-1.5 py-1.5 px-3 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200 mb-4">
            <Sparkles className="w-3.5 h-3.5" /> Core Technology & Features
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-[#0c2d57] leading-tight">
            Designed for Speed, Security, and Clarity
          </h1>
          <p className="mt-4 text-slate-600 text-base sm:text-lg">
            ClaimNest uses state-of-the-art AI models, real-time channels, and secure databases to settle claims efficiently.
          </p>
        </div>

        {/* Features List */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {detailedFeatures.map((f, i) => {
            const IconComp = f.icon;
            return (
              <div key={i} className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8 flex flex-col hover:shadow-md transition-shadow">
                <div className={`w-12 h-12 ${f.color} rounded-xl border flex items-center justify-center mb-6`}>
                  <IconComp className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-[#0c2d57] mb-3">{f.title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed mb-6 flex-grow">{f.desc}</p>
                <div className="border-t border-slate-100 pt-5">
                  <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">Key Capabilities</h4>
                  <ul className="space-y-2">
                    {f.bullets.map((bullet, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-xs text-slate-500">
                        <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>

        {/* CTA Card */}
        <div className="mt-16 bg-gradient-to-r from-[#0c2d57] to-blue-800 rounded-3xl p-8 sm:p-12 text-center text-white shadow-lg max-w-4xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-bold mb-4">Experience the Claims Revolution</h2>
          <p className="text-blue-100 text-sm max-w-xl mx-auto mb-8">
            Create an account in less than 2 minutes to file a claim, consult our AI advisor, or manage policy files.
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link to="/signup" className="bg-white text-[#0c2d57] hover:bg-slate-100 font-bold px-6 py-3 rounded-xl transition-all text-sm">
              Get Started Free
            </Link>
            <Link to="/login" className="border border-white/30 hover:bg-white/10 font-semibold px-6 py-3 rounded-xl transition-all text-sm">
              Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
