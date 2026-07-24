import React, { useState, useEffect, useMemo } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { fetchClaims } from '../redux/claimSlice';
import { Link } from 'react-router-dom';
import { 
  TrendingUp, ShieldAlert, Users, Award, DollarSign, Calendar, BarChart3, PieChart, 
  Target, Sparkles, ChevronRight, RefreshCw, AlertCircle, PlayCircle, Info, Clock
} from 'lucide-react';
import socket from '../utils/socket';

export default function AgentStrategy() {
  const { user } = useSelector(s => s.auth);
  const { claims } = useSelector(s => s.claims);
  const dispatch = useDispatch();
  
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [activeUsers, setActiveUsers] = useState(0);

  useEffect(() => {
    dispatch(fetchClaims());
    
    const onConnect = () => setActiveUsers(prev => prev + 1);
    const onDisconnect = () => setActiveUsers(prev => Math.max(0, prev - 1));
    const onClaimUpdate = () => dispatch(fetchClaims());
    
    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('claimStatusChanged', onClaimUpdate);
    socket.on('newClaimSubmitted', onClaimUpdate);
    
    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('claimStatusChanged', onClaimUpdate);
      socket.off('newClaimSubmitted', onClaimUpdate);
    };
  }, [dispatch]);

  const liveClaimsProcessed = useMemo(() => claims.filter(c => c.status !== 'Pending').length, [claims]);
  const liveFraudPrevented = useMemo(() => claims.filter(c => c.aiAnalysis && c.aiAnalysis.riskScore > 70).length, [claims]);
  const livePayout = useMemo(() => claims.filter(c => c.status === 'Settled' || c.status === 'Settlement Processing').reduce((sum, c) => sum + (c.claimAmount || 0), 0), [claims]);

  const handleManualRefresh = () => {
    setIsRefreshing(true);
    dispatch(fetchClaims()).then(() => setIsRefreshing(false));
  };

  const strategicGoals = [
    {
      title: "Loss Ratio Optimization",
      metric: "Target: < 62%",
      current: "Current: 59.4%",
      status: "On Track",
      color: "border-emerald-500 text-emerald-600 bg-emerald-50",
      desc: "Balancing fair claim payouts with policy pricing models to protect capital reserves."
    },
    {
      title: "Fraud Minimization Rate",
      metric: "Target: > 98%",
      current: "Current: 98.6%",
      status: "Exceptional",
      color: "border-blue-500 text-blue-600 bg-blue-50",
      desc: "Identifying and blocking fabricated or double-submitted claims using AI risk score audit."
    },
    {
      title: "SLA Resolution Speed",
      metric: "Target: < 48h",
      current: "Current: 36.5h",
      status: "Fast-Tracked",
      color: "border-purple-500 text-purple-600 bg-purple-50",
      desc: "Accelerating average document audits, query resolutions, and agent signature times."
    },
    {
      title: "Customer CSAT Score",
      metric: "Target: > 4.6/5.0",
      current: "Current: 4.8/5.0",
      status: "Excellent",
      color: "border-amber-500 text-amber-600 bg-amber-50",
      desc: "Ensuring transparency, friendly explanations, and hassle-free bank account KYC payouts."
    }
  ];

  const insuranceStats = useMemo(() => {
    const categories = [
      { id: 'Health', label: 'Health Insurance' },
      { id: 'Auto', label: 'Auto Insurance' },
      { id: 'Home', label: 'Home Insurance' },
      { id: 'Life', label: 'Life Insurance' }
    ];
    
    const totalClaims = claims.length || 1; // avoid division by zero
    
    return categories.map(cat => {
      const catClaims = claims.filter(c => c.insuranceType === cat.id);
      const count = catClaims.length;
      const share = Math.round((count / totalClaims) * 100);
      
      const payoutValue = catClaims
        .filter(c => c.status === 'Settled' || c.status === 'Settlement Processing')
        .reduce((sum, c) => sum + (c.claimAmount || 0), 0);
        
      const formatPayout = (val) => {
        if (val >= 10000000) return `₹${(val/10000000).toFixed(1)}Cr`;
        if (val >= 100000) return `₹${(val/100000).toFixed(1)}L`;
        if (val === 0) return '₹0';
        return `₹${val.toLocaleString('en-IN')}`;
      };

      // Calculate avg risk score
      const claimsWithRisk = catClaims.filter(c => c.aiAnalysis && c.aiAnalysis.riskScore !== undefined);
      const avgRisk = claimsWithRisk.length > 0 
        ? claimsWithRisk.reduce((sum, c) => sum + c.aiAnalysis.riskScore, 0) / claimsWithRisk.length 
        : 0;
        
      let riskLabel = "Low";
      let riskColor = "text-emerald-600";
      
      if (avgRisk > 60) {
        riskLabel = "High";
        riskColor = "text-rose-600";
      } else if (avgRisk > 30) {
        riskLabel = "Medium";
        riskColor = "text-amber-600";
      }

      return {
        category: cat.label,
        share: share,
        claims: count,
        payout: formatPayout(payoutValue),
        risk: riskLabel,
        riskColor: riskColor
      };
    }).sort((a, b) => b.share - a.share); // Sort by highest share
  }, [claims]);

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      {/* Strategic Header */}
      <div className="bg-gradient-to-br from-[#0c2d57] via-[#0e3b6e] to-[#164e8c] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="space-y-4 max-w-2xl">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/10 border border-white/20 text-blue-200 text-xs font-bold rounded-full">
                <Target className="w-3.5 h-3.5" /> Corporate Strategy Division
              </span>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight">
                Business Strategy & Insights
              </h1>
              <p className="text-blue-200 text-sm sm:text-base leading-relaxed">
                Analyze real-time claim distribution metrics, performance targets, and risk metrics to align operations with ClaimNest's long-term business strategy.
              </p>
            </div>
            
            {/* Live Stats Board */}
            <div className="bg-white/10 border border-white/15 rounded-2xl p-6 backdrop-blur-md min-w-[280px] lg:w-96 shadow-xl relative overflow-hidden">
              <div className="absolute top-2 right-2">
                <button 
                  onClick={handleManualRefresh}
                  className="p-1.5 hover:bg-white/15 rounded-lg transition-all text-blue-200 hover:text-white"
                  title="Force Live Data Sync"
                >
                  <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-white' : ''}`} />
                </button>
              </div>
              <p className="text-xs font-semibold uppercase tracking-wider text-blue-300">Live Payout Settlement Ledger</p>
              <p className="text-3xl sm:text-4xl font-black mt-2 font-mono text-emerald-400">
                ₹{livePayout.toLocaleString('en-IN')}
              </p>
              <div className="grid grid-cols-2 gap-4 mt-6 pt-4 border-t border-white/10 text-xs text-blue-200">
                <div>
                  <p className="text-slate-400">Claims Authorized</p>
                  <p className="text-lg font-bold text-white mt-0.5">{liveClaimsProcessed}</p>
                </div>
                <div>
                  <p className="text-slate-400">Fraud Audited & Blocked</p>
                  <p className="text-lg font-bold text-white mt-0.5">{liveFraudPrevented} cases</p>
                </div>
                <div>
                  <p className="text-slate-400">Active Live Portals</p>
                  <p className="text-lg font-bold text-emerald-400 mt-0.5 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                    {activeUsers} online
                  </p>
                </div>
                <div>
                  <p className="text-slate-400">Audit Efficiency</p>
                  <p className="text-lg font-bold text-white mt-0.5">99.4%</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Operational Strategy Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
        
        {/* Row 1: KPI Targets */}
        <div>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-6 gap-2">
            <div>
              <h2 className="text-2xl font-extrabold text-slate-800">Operational Excellence KPIs</h2>
              <p className="text-sm text-slate-500">Key metrics monitored daily for agent underwriting standards.</p>
            </div>
            <div className="text-xs font-bold text-[#0c2d57] bg-blue-50 px-3 py-1 rounded-full border border-blue-100 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" /> Updated Realtime
            </div>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {strategicGoals.map((g, i) => (
              <div key={i} className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-slate-800 text-base">{g.title}</h3>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${g.color}`}>{g.status}</span>
                  </div>
                  <p className="text-slate-500 text-xs leading-relaxed mb-4">{g.desc}</p>
                </div>
                <div className="pt-3 border-t border-slate-50 flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-400">{g.metric}</span>
                  <span className="text-[#0c2d57] font-bold">{g.current}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Row 2: Insurance Distribution & Customer Performance Metrics */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Insurance Distribution */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 lg:col-span-2 space-y-6">
            <div>
              <h3 className="text-lg font-extrabold text-slate-800 flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-[#0c2d57]" /> Claims Value & Insurance Distribution
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">Underwriting allocation split by active insurance categories.</p>
            </div>
            
            <div className="space-y-4">
              {insuranceStats.map((item, i) => (
                <div key={i} className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                    <span className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#0c2d57]"></span>
                      {item.category}
                    </span>
                    <span>{item.share}% share ({item.claims} claims)</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
                    <div 
                      className="bg-gradient-to-r from-[#0c2d57] to-[#1f5da6] h-full rounded-full transition-all duration-1000" 
                      style={{ width: `${item.share}%` }}
                    />
                  </div>
                  <div className="flex justify-between items-center text-[10px] text-slate-400 font-semibold pt-0.5">
                    <span>Settled: <strong className="text-slate-600">{item.payout}</strong></span>
                    <span>Underwriting Risk Level: <strong className={item.riskColor}>{item.risk}</strong></span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Customer Satisfaction Indicators */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-6 flex flex-col justify-between">
            <div className="space-y-2">
              <h3 className="text-lg font-extrabold text-slate-800 flex items-center gap-2">
                <Users className="w-5 h-5 text-[#0c2d57]" /> Customer Metrics
              </h3>
              <p className="text-xs text-slate-400">Analyzing turnaround and sentiment score.</p>
            </div>

            <div className="space-y-5 py-4">
              <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 flex items-center gap-4">
                <div className="w-10 h-10 bg-amber-50 rounded-lg flex items-center justify-center shrink-0 border border-amber-100">
                  <Award className="w-5 h-5 text-amber-600" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-400">Net Promoter Score (NPS)</p>
                  <p className="text-xl font-extrabold text-slate-800">76 <span className="text-xs text-emerald-600 font-bold">(Excellent)</span></p>
                </div>
              </div>

              <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 flex items-center gap-4">
                <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center shrink-0 border border-blue-100">
                  <Clock className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-400">Avg. Payout Wire Speed</p>
                  <p className="text-xl font-extrabold text-slate-800">4.8 days</p>
                </div>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-100 rounded-xl p-3.5 text-xs text-blue-800 flex gap-2">
              <Info className="w-4 h-4 shrink-0 text-blue-600" />
              <span><strong>Strategy note:</strong> Accelerating KYC verification checks cuts average payout speed by 1.2 days.</span>
            </div>
          </div>

        </div>

        {/* Row 3: Corporate Strategic Rules & Instructions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm space-y-4">
            <h3 className="text-base font-extrabold text-slate-800">Claim Settlement Goals</h3>
            <ul className="space-y-3.5">
              {[
                { title: "Enhance Digitization", desc: "Automate 100% of simple claim document checklists." },
                { title: "Lower Claims Settlement Cycle Time", desc: "Reduce review times for verified network hospitalizations." },
                { title: "Identify Potential Outliers", desc: "Escalate risk score > 70 to specialist audit team." },
                { title: "Maximize Trust and Transparency", desc: "Provide detailed explanatory agent notes for all rejected claims." }
              ].map((goal, index) => (
                <li key={index} className="flex gap-3 items-start">
                  <span className="w-5 h-5 rounded-full bg-slate-100 text-slate-700 font-bold flex items-center justify-center text-xs shrink-0 mt-0.5">{index + 1}</span>
                  <div>
                    <h4 className="text-sm font-bold text-slate-800">{goal.title}</h4>
                    <p className="text-xs text-slate-500 mt-0.5">{goal.desc}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm flex flex-col justify-between">
            <div>
              <h3 className="text-base font-extrabold text-slate-800 mb-2">ClaimNest AI Strategy Advisor</h3>
              <p className="text-xs text-slate-500 leading-relaxed mb-4">
                Our embedded model computes risks, analyzes invoices against claim descriptions, and matches user policies in real-time. Make sure to consult the Floating AI Bot (bottom right) whenever you need tips on risk mitigation or audit instructions.
              </p>
            </div>
            <div className="bg-[#0c2d57] text-white p-5 rounded-xl flex items-center justify-between gap-4">
              <div>
                <p className="font-bold text-sm">Need agent dashboard?</p>
                <p className="text-[10px] text-blue-200">Switch back to manage claims</p>
              </div>
              <Link to="/agent/console" className="bg-white text-[#0c2d57] px-4 py-2 rounded-lg font-bold text-xs hover:bg-slate-100 transition-colors flex items-center gap-1">
                Go to Claims <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
