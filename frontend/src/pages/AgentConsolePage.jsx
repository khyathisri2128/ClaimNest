import React, { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { ShieldCheck, Brain, Clock, TrendingUp, CheckCircle, AlertTriangle, FileText, Search, Zap, BadgeCheck, ArrowRight, Star, Users, Banknote, HelpCircle } from 'lucide-react';

const WORKFLOW_STEPS = [
  { step: '01', icon: FileText, title: 'Claim Received', desc: 'Customer submits claim online with documents uploaded to GridFS secure vault. Claim appears instantly in your dashboard.', color: 'text-blue-600', bg: 'bg-blue-50', border: 'border-blue-200' },
  { step: '02', icon: Brain, title: 'AI Pre-Analysis', desc: 'ClaimNest AI scans documents, computes a risk score (0–100), detects fraud patterns, and generates an audit recommendation before you even open it.', color: 'text-purple-600', bg: 'bg-purple-50', border: 'border-purple-200' },
  { step: '03', icon: Search, title: 'Agent Review', desc: 'You review the AI report, read documents, verify authenticity, add your agent notes, and make the final decision: Approve, Reject, or keep Under Review.', color: 'text-amber-600', bg: 'bg-amber-50', border: 'border-amber-200' },
  { step: '04', icon: CheckCircle, title: 'Decision & Payout', desc: 'On Approval — customer is notified and completes KYC. Bank payout is triggered automatically within 5–7 working days. Claim moves to Settled.', color: 'text-emerald-600', bg: 'bg-emerald-50', border: 'border-emerald-200' },
];

const RESPONSIBILITIES = [
  { icon: ShieldCheck, title: 'Document Verification', desc: 'Cross-check every uploaded document for authenticity. Verify hospital letterheads, RC book details, property deeds, and FIR dates against claimed incidents.' },
  { icon: AlertTriangle, title: 'Fraud Detection', desc: 'Use the AI risk score (0–100) to flag suspicious patterns. Look for inflated amounts, mismatched dates, duplicate submissions, and altered documents.' },
  { icon: Clock, title: 'SLA Compliance', desc: 'Maintain 24-hour first-touch on all new claims. Life insurance claims must be prioritized same-day. High-value (>₹5L) claims require supervisor co-approval.' },
  { icon: TrendingUp, title: 'Performance Tracking', desc: 'Your approval rate, SLA compliance %, and escalation rate are tracked. Top agents maintain >90% SLA and <5% escalation. Your metrics build your career score.' },
  { icon: Users, title: 'Customer Impact', desc: 'Every decision directly affects a customer\'s financial security. Approve genuine claims promptly. Write clear rejection reasons so customers can re-submit correctly.' },
  { icon: Banknote, title: 'Payout Authorization', desc: 'Your approval triggers the KYC flow and bank settlement. Ensure KYC details (Aadhaar, PAN, IFSC) are verified before the payout initiation is marked complete.' },
];

const GUIDELINES = [
  { icon: Brain, color: 'text-blue-600 bg-blue-50', rule: 'Always read the AI Risk Report before opening the claim — it flags issues you should watch for.' },
  { icon: FileText, color: 'text-purple-600 bg-purple-50', rule: 'Open and verify every uploaded document — do not approve based on count alone.' },
  { icon: CheckCircle, color: 'text-emerald-600 bg-emerald-50', rule: 'Write detailed Agent Notes on every decision — customers and supervisors read them.' },
  { icon: AlertTriangle, color: 'text-amber-600 bg-amber-50', rule: 'Never reject without giving the customer an opportunity to submit missing documents first.' },
  { icon: Zap, color: 'text-rose-600 bg-rose-50', rule: 'Prioritize Life Insurance claims — they involve bereavement and require the fastest response.' },
  { icon: Star, color: 'text-violet-600 bg-violet-50', rule: 'Escalate any claim with AI Risk Score >70 to your supervisor before making a decision.' },
];

const PRIORITY_MATRIX = [
  { type: 'Life Insurance', sla: '24 hrs', priority: 'Critical', color: 'bg-red-50 border-red-200 text-red-700', dot: 'bg-red-500' },
  { type: 'High Value (>₹5L)', sla: '24 hrs + Supervisor', priority: 'High', color: 'bg-amber-50 border-amber-200 text-amber-700', dot: 'bg-amber-500' },
  { type: 'Health Insurance', sla: '48 hrs', priority: 'High', color: 'bg-amber-50 border-amber-200 text-amber-700', dot: 'bg-amber-500' },
  { type: 'Auto Insurance', sla: '48 hrs', priority: 'Medium', color: 'bg-blue-50 border-blue-200 text-blue-700', dot: 'bg-blue-500' },
  { type: 'Home Insurance', sla: '72 hrs', priority: 'Medium', color: 'bg-blue-50 border-blue-200 text-blue-700', dot: 'bg-blue-500' },
  { type: 'Standard Claims', sla: '5 business days', priority: 'Normal', color: 'bg-slate-50 border-slate-200 text-slate-600', dot: 'bg-slate-400' },
];

export default function AgentConsolePage() {
  const { user } = useSelector(s => s.auth);

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Hero */}
      <div className="bg-gradient-to-br from-[#0c2d57] via-[#0f3d75] to-[#1a5c9e] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <div className="flex flex-col lg:flex-row lg:items-center gap-10">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-4">
                <span className="bg-emerald-400/20 border border-emerald-400/30 text-emerald-300 text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1.5">
                  <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse inline-block"></span> Active Agent
                </span>
                <span className="bg-blue-400/20 border border-blue-400/30 text-blue-300 text-xs font-semibold px-3 py-1 rounded-full flex items-center gap-1.5">
                  <BadgeCheck className="w-3.5 h-3.5" /> Certified Reviewer
                </span>
              </div>
              <h1 className="text-3xl sm:text-5xl font-extrabold leading-tight mb-4">Agent Operations Center</h1>
              <p className="text-blue-200 text-base sm:text-lg max-w-2xl leading-relaxed mb-8">
                Your complete guide to managing insurance claims at ClaimNest. Understand your responsibilities, SLA targets, fraud indicators, and best practices — all in one place.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link to="/agent/console" className="bg-white text-[#0c2d57] font-bold px-6 py-3 rounded-xl hover:bg-white/90 transition-all shadow-lg text-sm flex items-center gap-2">
                  Open Claims Dashboard <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
            {/* Quick Stats */}
            <div className="grid grid-cols-2 gap-3 lg:w-72">
              {[
                { label: 'SLA Target', value: '24–72 hrs', icon: Clock },
                { label: 'Priority Level', value: 'Life > Health', icon: Star },
                { label: 'Fraud Threshold', value: 'Score > 50', icon: AlertTriangle },
                { label: 'Escalation Rule', value: 'Score > 70', icon: HelpCircle },
              ].map((s, i) => {
                const Icon = s.icon;
                return (
                  <div key={i} className="bg-white/10 border border-white/20 rounded-2xl p-4 text-center backdrop-blur-sm">
                    <Icon className="w-5 h-5 text-blue-300 mx-auto mb-1" />
                    <p className="text-base font-extrabold">{s.value}</p>
                    <p className="text-[11px] text-blue-300 font-semibold mt-0.5">{s.label}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-16">

        {/* Claim Workflow */}
        <div>
          <div className="text-center mb-10">
            <h2 className="text-3xl font-extrabold text-slate-800">Your Claim Review Workflow</h2>
            <p className="text-slate-500 mt-2">How every claim moves from submission to settlement through your hands.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {WORKFLOW_STEPS.map((s, i) => {
              const Icon = s.icon;
              return (
                <div key={i} className={`bg-white rounded-2xl border ${s.border} p-6 shadow-sm relative`}>
                  <div className={`text-5xl font-black ${s.color} opacity-10 absolute top-4 right-5 leading-none`}>{s.step}</div>
                  <div className={`w-11 h-11 ${s.bg} border ${s.border} rounded-xl flex items-center justify-center mb-4`}>
                    <Icon className={`w-5 h-5 ${s.color}`} />
                  </div>
                  <h3 className="font-extrabold text-slate-800 mb-2">{s.title}</h3>
                  <p className="text-sm text-slate-500 leading-relaxed">{s.desc}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Responsibilities */}
        <div>
          <div className="text-center mb-10">
            <h2 className="text-3xl font-extrabold text-slate-800">Agent Responsibilities</h2>
            <p className="text-slate-500 mt-2">Everything you are accountable for as a ClaimNest certified agent.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {RESPONSIBILITIES.map((r, i) => {
              const Icon = r.icon;
              return (
                <div key={i} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 hover:shadow-md transition-shadow">
                  <div className="w-10 h-10 bg-[#0c2d57]/8 rounded-xl flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5 text-[#0c2d57]" />
                  </div>
                  <h3 className="font-bold text-slate-800 mb-2">{r.title}</h3>
                  <p className="text-sm text-slate-500 leading-relaxed">{r.desc}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* SLA Priority Matrix */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="px-6 sm:px-8 py-6 border-b border-slate-100 bg-slate-50">
            <h2 className="text-xl font-extrabold text-slate-800">SLA Priority Matrix</h2>
            <p className="text-sm text-slate-500 mt-1">How quickly you must respond based on claim type.</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs font-bold text-slate-400 uppercase bg-slate-50/50">
                  <th className="py-3 px-6 text-left">Claim Type</th>
                  <th className="py-3 px-4 text-left">SLA Target</th>
                  <th className="py-3 px-4 text-left">Priority Level</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {PRIORITY_MATRIX.map((row, i) => (
                  <tr key={i} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-4 px-6 font-semibold text-slate-800">{row.type}</td>
                    <td className="py-4 px-4 text-slate-600">{row.sla}</td>
                    <td className="py-4 px-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border ${row.color}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${row.dot}`}></span>
                        {row.priority}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Agent Guidelines */}
        <div>
          <div className="text-center mb-10">
            <h2 className="text-3xl font-extrabold text-slate-800">Golden Rules for Agents</h2>
            <p className="text-slate-500 mt-2">Follow these to maintain top-tier performance and compliance.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {GUIDELINES.map((g, i) => {
              const Icon = g.icon;
              return (
                <div key={i} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 flex items-start gap-4">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${g.color}`}>
                    <Icon className="w-4.5 h-4.5 w-5 h-5" />
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed">{g.rule}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* AI Assistance Banner */}
        <div className="bg-gradient-to-r from-[#0c2d57] to-[#1a4b8f] rounded-2xl p-8 sm:p-10 text-white">
          <div className="flex flex-col sm:flex-row items-center gap-6">
            <div className="w-16 h-16 bg-white/15 rounded-2xl flex items-center justify-center shrink-0">
              <Brain className="w-8 h-8 text-white" />
            </div>
            <div className="flex-1 text-center sm:text-left">
              <h2 className="text-2xl font-extrabold mb-2">AI Assistance Available 24/7</h2>
              <p className="text-blue-200 text-sm leading-relaxed max-w-xl">
                Use the floating AI bot (bottom-right corner) to get instant guidance on fraud detection, claim review best practices, SLA targets, and escalation procedures — tailored specifically for agents.
              </p>
            </div>
            <Link to="/agent/console" className="bg-white text-[#0c2d57] font-bold px-6 py-3 rounded-xl hover:bg-white/90 transition-all shadow-lg text-sm flex items-center gap-2 shrink-0">
              Review Claims Now <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
