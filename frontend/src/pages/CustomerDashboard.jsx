import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useLocation } from 'react-router-dom';
import { fetchClaims, submitClaim, chatWithAI, clearClaimMessages, submitKYC } from '../redux/claimSlice';
import { 
  HeartPulse, 
  Car, 
  Home, 
  Users, 
  FileText, 
  Clock, 
  CheckCircle, 
  XCircle, 
  Plus, 
  Send, 
  Paperclip, 
  X, 
  UploadCloud, 
  FolderOpen, 
  Brain, 
  ArrowRight, 
  RefreshCw, 
  Search 
} from 'lucide-react';

// Markdown-lite renderer (bolds **text**, bullet *text)
function RenderMarkdown({ text }) {
  const html = text
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\n\*/g, '\n•')
    .replace(/\n/g, '<br/>');
  return <span dangerouslySetInnerHTML={{ __html: html }} />;
}

const STATUS_STYLES = {
  Pending: 'bg-blue-50 text-blue-700 border-blue-200',
  'Under Review': 'bg-amber-50 text-amber-700 border-amber-200',
  Approved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Rejected: 'bg-red-50 text-red-700 border-red-200',
  Settled: 'bg-purple-50 text-purple-700 border-purple-200',
};

const INSURANCE_ICONS = {
  Health: HeartPulse,
  Auto: Car,
  Home: Home,
  Life: Users,
};

const RECOMMENDATIONS_BY_TYPE = {
  Health: ['Hospital Discharge Summary', 'Medical Bills/Prescriptions', 'Identity Proof (Aadhaar/PAN)'],
  Auto: ['Driving License', 'Registration Certificate (RC)', 'Photos of Accident Damage', 'FIR Copy (if applicable)'],
  Home: ['Property Ownership Documents', 'Damage Valuation Report', 'Photos of Property Damage'],
  Life: ['Original Policy Document', 'Claimant Identity Proof', 'Discharge Form'],
};

export default function CustomerDashboard() {
  const dispatch = useDispatch();
  const location = useLocation();
  const { user } = useSelector((state) => state.auth);
  const { claims, loading, submitting, error, successMessage } = useSelector((state) => state.claims);

  // AI Chat state
  const [chatOpen, setChatOpen] = useState(false);
  const [chatHistory, setChatHistory] = useState([
    { sender: 'ai', text: 'Hello! I am your **ClaimNest AI Assistant**. I can help you find the right insurance policy and guide you through submitting a claim online — no bank visits needed!\n\nType something like *"I need health insurance"* or *"my car was in an accident"* to get started.' }
  ]);
  const [userMessage, setUserMessage] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const chatEndRef = useRef(null);

  // Claim form state
  const [showClaimForm, setShowClaimForm] = useState(false);
  const [formData, setFormData] = useState({
    title: '', description: '', insuranceType: '', claimAmount: ''
  });
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [requiredDocs, setRequiredDocs] = useState([]);

  // KYC state
  const [kycClaim, setKycClaim] = useState(null);
  const [kycData, setKycData] = useState({ aadharNumber: '', panNumber: '', bankAccount: '', ifscCode: '' });
  const [termsAccepted, setTermsAccepted] = useState(false);
  const fileInputRef = useRef(null);

  // Fetch claims on mount
  useEffect(() => {
    dispatch(fetchClaims());
  }, [dispatch]);

  // Listen to path to auto-open claim submission form
  useEffect(() => {
    if (location.pathname === '/customer/file-claim') {
      setShowClaimForm(true);
      const params = new URLSearchParams(location.search);
      const type = params.get('type');
      if (type && RECOMMENDATIONS_BY_TYPE[type]) {
        setFormData(prev => ({ ...prev, insuranceType: type }));
        setRequiredDocs(RECOMMENDATIONS_BY_TYPE[type]);
      }
    }
  }, [location]);

  // Auto-scroll chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory]);

  // Clear messages after 4s
  useEffect(() => {
    if (successMessage || error) {
      const t = setTimeout(() => dispatch(clearClaimMessages()), 4000);
      return () => clearTimeout(t);
    }
  }, [successMessage, error, dispatch]);

  // Stats computed from live claims
  const stats = useMemo(() => [
    { title: 'Total Claims Filed', value: claims.length, color: 'border-blue-500', bg: 'bg-blue-50', icon: FileText, iconColor: 'text-blue-600' },
    { title: 'Pending Review', value: claims.filter(c => c.status === 'Pending' || c.status === 'Under Review').length, color: 'border-amber-500', bg: 'bg-amber-50', icon: Clock, iconColor: 'text-amber-600' },
    { title: 'Approved Claims', value: claims.filter(c => c.status === 'Approved').length, color: 'border-emerald-500', bg: 'bg-emerald-50', icon: CheckCircle, iconColor: 'text-emerald-600' },
  ], [claims]);

  // ── AI Chat ──────────────────────────────────────────────────────────
  const sendMessage = useCallback(async () => {
    if (!userMessage.trim() || aiLoading) return;
    const msg = userMessage.trim();
    setUserMessage('');
    const updatedHistory = [...chatHistory, { sender: 'user', text: msg }];
    setChatHistory(updatedHistory);
    setAiLoading(true);

    try {
      const result = await dispatch(chatWithAI({ message: msg, chatHistory })).unwrap();
      setChatHistory(prev => [...prev, { sender: 'ai', text: result.text }]);

      if (result.suggestedAction === 'trigger_claim_form') {
        setFormData(prev => ({ ...prev, insuranceType: result.insuranceType || '' }));
        setRequiredDocs(result.requiredDocuments || []);
        
        // CLOSE AI chat window and OPEN claim form
        setChatOpen(false);
        setTimeout(() => setShowClaimForm(true), 400);
      }
    } catch {
      setChatHistory(prev => [...prev, { sender: 'ai', text: 'Sorry, I am having trouble connecting right now. Please try again in a moment.' }]);
    } finally {
      setAiLoading(false);
    }
  }, [userMessage, chatHistory, aiLoading, dispatch]);

  const handleChatKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  // ── Claim Form ────────────────────────────────────────────────────────
  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    setSelectedFiles(prev => [...prev, ...files]);
  };

  const removeFile = (idx) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== idx));
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (name === 'insuranceType') {
      setRequiredDocs(RECOMMENDATIONS_BY_TYPE[value] || []);
    }
  };

  const handleClaimSubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append('title', formData.title);
    fd.append('description', formData.description);
    fd.append('insuranceType', formData.insuranceType);
    fd.append('claimAmount', formData.claimAmount);
    selectedFiles.forEach(file => fd.append('files', file));

    try {
      await dispatch(submitClaim(fd)).unwrap();
      setShowClaimForm(false);
      setFormData({ title: '', description: '', insuranceType: '', claimAmount: '' });
      setSelectedFiles([]);
      setRequiredDocs([]);
    } catch {}
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">

      {/* Toast Messages */}
      {(successMessage || error) && (
        <div className={`fixed top-20 right-4 z-50 max-w-sm w-full px-5 py-3.5 rounded-xl shadow-lg text-sm font-semibold transition-all ${successMessage ? 'bg-emerald-600 text-white' : 'bg-red-600 text-white'}`}>
          {successMessage || error}
        </div>
      )}

      {/* Header */}
      <div className="mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-[#0c2d57]">Welcome Back, {user?.name?.split(' ')[0] || 'Customer'}!</h1>
          <p className="text-slate-500 mt-1 text-sm">Manage your claims and let the AI guide your insurance journey.</p>
        </div>
        <button
          onClick={() => setShowClaimForm(true)}
          className="flex items-center gap-2 bg-[#0c2d57] hover:bg-[#0c2d57]/90 text-white font-bold py-2.5 px-5 rounded-xl shadow-md transition-all active:scale-95 text-sm cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          File New Claim
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-10">
        {stats.map((s, i) => {
          const StatIcon = s.icon;
          return (
            <div key={i} className={`bg-white p-5 rounded-xl shadow-sm border border-slate-100 border-l-4 ${s.color} flex items-center gap-4`}>
              <div className={`w-12 h-12 ${s.bg} rounded-xl flex items-center justify-center shrink-0`}>
                <StatIcon className={`w-6 h-6 ${s.iconColor}`} />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">{s.title}</p>
                <p className="text-3xl font-extrabold text-slate-800 mt-0.5">{loading ? '—' : s.value}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* Claims Table */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-100 p-6 sm:p-8">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-bold text-[#0c2d57]">My Claims</h2>
            <span className="text-xs text-slate-400 font-medium">{claims.length} total records</span>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-16">
              <div className="w-8 h-8 border-4 border-[#0c2d57] border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : claims.length === 0 ? (
            <div className="text-center py-16 text-slate-400">
              <FolderOpen className="w-12 h-12 mx-auto text-slate-300 mb-3" />
              <p className="font-semibold text-slate-600">No claims filed yet.</p>
              <p className="text-sm mt-1 text-slate-400">Chat with the AI to get started!</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-400 text-xs font-semibold uppercase">
                    <th className="py-3 pr-4">Type</th>
                    <th className="py-3 px-4">Title</th>
                    <th className="py-3 px-4">Amount</th>
                    <th className="py-3 px-4">Docs</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 pl-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {claims.map(claim => {
                    const InsuranceIcon = INSURANCE_ICONS[claim.insuranceType] || FileText;
                    return (
                      <tr key={claim._id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="py-3.5 pr-4">
                          <div className="w-9 h-9 bg-slate-50 border border-slate-100 rounded-lg flex items-center justify-center">
                            <InsuranceIcon className="w-4 h-4 text-slate-500" />
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <p className="font-semibold text-slate-800">{claim.title}</p>
                          <p className="text-xs text-slate-400 mt-0.5">{claim.insuranceType} Insurance</p>
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-slate-700">₹{claim.claimAmount?.toLocaleString('en-IN')}</td>
                        <td className="py-3.5 px-4 text-slate-500">{claim.documents?.length || 0} file{claim.documents?.length !== 1 ? 's' : ''}</td>
                        <td className="py-3.5 px-4">
                          <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-bold border ${STATUS_STYLES[claim.status] || 'bg-slate-50 text-slate-600'}`}>
                            {claim.status}
                          </span>
                        </td>
                        <td className="py-3.5 pl-4 text-right">
                          {claim.status === 'Approved' && !claim.kycDetails?.submittedAt && (
                            <button
                              onClick={() => { setKycClaim(claim); setKycData({ aadharNumber: '', panNumber: '', bankAccount: '', ifscCode: '' }); setTermsAccepted(false); }}
                              className="text-xs font-bold bg-emerald-600 text-white px-3 py-1.5 rounded-lg hover:bg-emerald-700 transition-all cursor-pointer"
                            >
                              Complete KYC
                            </button>
                          )}
                          {claim.status === 'Settled' && (
                            <span className="text-xs font-semibold text-purple-600">KYC Done</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Right Panel: AI + Quick Actions */}
        <div className="flex flex-col gap-6">
          {/* AI Assistant Card */}
          <div className="bg-gradient-to-br from-[#0c2d57] to-[#1e5799] text-white rounded-2xl shadow-lg p-6 flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                <Brain className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="font-bold text-sm">AI Nest Companion</p>
                <p className="text-xs text-blue-200">Powered by ClaimNest Intelligence</p>
              </div>
            </div>
            <p className="text-sm text-blue-100 leading-relaxed">
              Tell me your insurance need — I will find the right policy and guide you through a 100% online document claim process.
            </p>
            <button
              onClick={() => setChatOpen(true)}
              className="w-full bg-white text-[#0c2d57] font-bold py-2.5 rounded-xl hover:bg-blue-50 transition-all active:scale-95 text-sm cursor-pointer flex items-center justify-center gap-2"
            >
              Open AI Assistant <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
            <h3 className="font-bold text-[#0c2d57] mb-4">Quick Actions</h3>
            <div className="space-y-3">
              <button onClick={() => setShowClaimForm(true)} className="w-full text-left px-4 py-3 rounded-xl bg-slate-50 hover:bg-blue-50 text-sm font-semibold text-slate-700 hover:text-[#0c2d57] transition-all flex items-center gap-3 cursor-pointer">
                <UploadCloud className="w-4 h-4 text-slate-400" /> Submit New Claim
              </button>
              <button onClick={() => setChatOpen(true)} className="w-full text-left px-4 py-3 rounded-xl bg-slate-50 hover:bg-blue-50 text-sm font-semibold text-slate-700 hover:text-[#0c2d57] transition-all flex items-center gap-3 cursor-pointer">
                <Search className="w-4 h-4 text-slate-400" /> Find Insurance
              </button>
              <button onClick={() => dispatch(fetchClaims())} className="w-full text-left px-4 py-3 rounded-xl bg-slate-50 hover:bg-blue-50 text-sm font-semibold text-slate-700 hover:text-[#0c2d57] transition-all flex items-center gap-3 cursor-pointer">
                <RefreshCw className="w-4 h-4 text-slate-400" /> Refresh Claims
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ── AI CHAT MODAL ────────────────────────────────────────────── */}
      {chatOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden" style={{ height: 'min(85vh, 600px)' }}>
            {/* Chat Header */}
            <div className="bg-gradient-to-r from-[#0c2d57] to-[#1e5799] p-4 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-white/20 rounded-full flex items-center justify-center">
                  <Brain className="w-4 h-4 text-white" />
                </div>
                <div>
                  <p className="text-white font-bold text-sm">AI Nest Companion</p>
                  <p className="text-blue-200 text-xs">Always online · Instant response</p>
                </div>
              </div>
              <button onClick={() => setChatOpen(false)} className="text-white/70 hover:text-white transition-colors p-1 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
              {chatHistory.map((msg, idx) => (
                <div key={idx} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                  {msg.sender === 'ai' && (
                    <div className="w-7 h-7 bg-[#0c2d57] rounded-full flex items-center justify-center text-xs text-white font-bold mr-2 shrink-0 mt-1">
                      <Brain className="w-3.5 h-3.5 text-white" />
                    </div>
                  )}
                  <div className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${msg.sender === 'user' ? 'bg-[#0c2d57] text-white rounded-tr-none' : 'bg-white border border-slate-200 text-slate-700 rounded-tl-none shadow-sm'}`}>
                    <RenderMarkdown text={msg.text} />
                  </div>
                </div>
              ))}
              {aiLoading && (
                <div className="flex justify-start">
                  <div className="w-7 h-7 bg-[#0c2d57] rounded-full flex items-center justify-center text-xs text-white font-bold mr-2 shrink-0">
                    <Brain className="w-3.5 h-3.5 text-white animate-pulse" />
                  </div>
                  <div className="bg-white border border-slate-200 rounded-2xl rounded-tl-none px-4 py-3 flex gap-1.5 items-center">
                    <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                    <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                    <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Input */}
            <div className="p-3 border-t border-slate-100 bg-white flex gap-2 items-end shrink-0">
              <textarea
                value={userMessage}
                onChange={e => setUserMessage(e.target.value)}
                onKeyDown={handleChatKeyDown}
                placeholder="e.g. I need health insurance..."
                rows={1}
                className="flex-1 resize-none border border-slate-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-[#0c2d57] transition-colors max-h-24 leading-relaxed"
              />
              <button
                onClick={sendMessage}
                disabled={!userMessage.trim() || aiLoading}
                className="bg-[#0c2d57] text-white p-2.5 rounded-xl hover:bg-[#0c2d57]/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-95 shrink-0 cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── CLAIM FORM MODAL ─────────────────────────────────────────── */}
      {showClaimForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            {/* Form Header */}
            <div className="bg-gradient-to-r from-[#0c2d57] to-[#1e5799] p-5 flex items-center justify-between shrink-0">
              <div>
                <h2 className="text-white font-bold text-lg">Online Claim Submission</h2>
                <p className="text-blue-200 text-sm mt-0.5">Upload your documents — no bank visit required</p>
              </div>
              <button onClick={() => setShowClaimForm(false)} className="text-white/70 hover:text-white transition-colors cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleClaimSubmit} className="flex flex-col flex-1 overflow-hidden">
              {/* Scrollable Form Body */}
              <div className="flex-1 overflow-y-auto p-6 space-y-5">
                {/* Required Docs Hint */}
                {requiredDocs.length > 0 && (
                  <div className="bg-blue-50 border border-blue-100 rounded-xl p-4">
                    <p className="text-xs font-bold text-[#0c2d57] uppercase tracking-wide mb-2 flex items-center gap-1.5">
                      <Paperclip className="w-3.5 h-3.5" /> AI Recommended Documents
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {requiredDocs.map((doc, i) => (
                        <span key={i} className="bg-white border border-blue-200 text-blue-700 text-xs font-semibold px-2.5 py-1 rounded-full">{doc}</span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {/* Insurance Type */}
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">Insurance Type *</label>
                    <select name="insuranceType" required value={formData.insuranceType} onChange={handleFormChange} className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-[#0c2d57] bg-white transition-colors">
                      <option value="">Select type...</option>
                      {['Health', 'Auto', 'Home', 'Life'].map(t => {
                        return (
                          <option key={t} value={t}>
                            {t} Insurance
                          </option>
                        );
                      })}
                    </select>
                  </div>

                  {/* Claim Amount */}
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">Claim Amount (₹) *</label>
                    <input type="number" name="claimAmount" required min="1" value={formData.claimAmount} onChange={handleFormChange} placeholder="e.g. 50000" className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-[#0c2d57] transition-colors" />
                  </div>
                </div>

                {/* Title */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">Claim Title *</label>
                  <input type="text" name="title" required value={formData.title} onChange={handleFormChange} placeholder="Brief title for your claim" className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-[#0c2d57] transition-colors" />
                </div>

                {/* Description */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">Description *</label>
                  <textarea name="description" required rows={3} value={formData.description} onChange={handleFormChange} placeholder="Describe your claim in detail..." className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-[#0c2d57] transition-colors resize-none" />
                </div>

                {/* Document Upload */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">Upload Documents</label>
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-slate-200 rounded-xl p-6 text-center cursor-pointer hover:border-[#0c2d57] hover:bg-slate-50 transition-all"
                  >
                    <UploadCloud className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                    <p className="text-sm text-slate-500">Click or drag files here to upload</p>
                    <p className="text-xs text-slate-400 mt-1">PDF, JPG, PNG supported · Max 5MB each</p>
                  </div>
                  <input ref={fileInputRef} type="file" multiple onChange={handleFileChange} accept=".pdf,.jpg,.jpeg,.png" className="hidden" />
                  {selectedFiles.length > 0 && (
                    <div className="mt-3 space-y-2">
                      {selectedFiles.map((f, i) => (
                        <div key={i} className="flex items-center justify-between bg-slate-50 border border-slate-100 rounded-xl px-3 py-2">
                          <span className="text-xs font-semibold text-slate-700 truncate max-w-[80%] flex items-center gap-1.5">
                            <FileText className="w-3.5 h-3.5 text-slate-500" /> {f.name}
                          </span>
                          <button type="button" onClick={() => removeFile(i)} className="text-slate-400 hover:text-red-500 text-xs font-bold transition-colors ml-2 cursor-pointer">
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Form Footer outside the scrollable body */}
              <div className="p-5 border-t border-slate-100 bg-white flex gap-3 shrink-0">
                <button type="button" onClick={() => setShowClaimForm(false)} className="flex-1 border border-slate-200 text-slate-650 font-semibold py-3 rounded-xl hover:bg-slate-50 transition-all text-sm cursor-pointer">
                  Cancel
                </button>
                <button type="submit" disabled={submitting} className="flex-1 bg-[#0c2d57] text-white font-bold py-3 rounded-xl hover:bg-[#0c2d57]/90 disabled:opacity-60 transition-all active:scale-95 text-sm shadow-md cursor-pointer">
                  {submitting ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                      Submitting...
                    </span>
                  ) : 'Submit Claim →'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* ── KYC MODAL ────────────────────────────────────────────────── */}
      {kycClaim && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
            <div className="bg-gradient-to-r from-emerald-600 to-teal-600 p-5 flex items-center justify-between shrink-0">
              <div>
                <h2 className="text-white font-bold text-lg">KYC Verification</h2>
                <p className="text-emerald-100 text-sm mt-0.5">Submit your identity & bank details to receive payout</p>
              </div>
              <button onClick={() => setKycClaim(null)} className="text-white/70 hover:text-white cursor-pointer"><X className="w-5 h-5" /></button>
            </div>

            {/* Scrollable Form Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-5">
              {/* Info Banner */}
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex gap-3">
                <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-bold text-emerald-800">Claim Approved — Complete KYC to Receive Payout</p>
                  <p className="text-xs text-emerald-700 mt-1">Your claim for <strong>{kycClaim.title}</strong> has been approved. Please provide your Aadhaar, PAN, and bank details to initiate the settlement of <strong>₹{kycClaim.claimAmount?.toLocaleString('en-IN')}</strong>.</p>
                </div>
              </div>

              {/* Aadhaar */}
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">Aadhaar Number *</label>
                <input
                  type="text" maxLength={14} placeholder="XXXX XXXX XXXX"
                  value={kycData.aadharNumber}
                  onChange={e => setKycData(p => ({ ...p, aadharNumber: e.target.value }))}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-emerald-500 transition-colors"
                />
              </div>

              {/* PAN */}
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">PAN Number *</label>
                <input
                  type="text" maxLength={10} placeholder="ABCDE1234F"
                  value={kycData.panNumber}
                  onChange={e => setKycData(p => ({ ...p, panNumber: e.target.value.toUpperCase() }))}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-emerald-500 transition-colors"
                />
              </div>

              {/* Bank Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">Bank Account Number *</label>
                  <input
                    type="text" placeholder="Account number"
                    value={kycData.bankAccount}
                    onChange={e => setKycData(p => ({ ...p, bankAccount: e.target.value }))}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-emerald-500 transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">IFSC Code *</label>
                  <input
                    type="text" maxLength={11} placeholder="SBIN0001234"
                    value={kycData.ifscCode}
                    onChange={e => setKycData(p => ({ ...p, ifscCode: e.target.value.toUpperCase() }))}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-emerald-500 transition-colors"
                  />
                </div>
              </div>

              {/* Terms & Conditions */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs text-slate-600 space-y-2 leading-relaxed max-h-36 overflow-y-auto">
                <p className="font-bold text-slate-800">Terms & Conditions</p>
                <p>By submitting this form, I confirm that all information provided is accurate and belongs to me. I authorize ClaimNest to process the insurance claim settlement of the approved amount directly to my bank account registered under my name.</p>
                <p>I understand that any false or misleading information may result in claim rejection, cancellation, and legal action as per applicable insurance regulations.</p>
                <p>I agree that the payout will be processed within 5–7 working days after KYC verification is complete.</p>
              </div>

              {/* Checkbox */}
              <label className="flex items-start gap-3 cursor-pointer">
                <input type="checkbox" checked={termsAccepted} onChange={e => setTermsAccepted(e.target.checked)} className="mt-0.5 w-4 h-4 accent-emerald-600" />
                <span className="text-sm text-slate-700">I have read and agree to the <strong>Terms & Conditions</strong> of this insurance settlement.</span>
              </label>
            </div>

            {/* Sticky Footer outside the scrollable body */}
            <div className="p-5 border-t border-slate-100 bg-white flex gap-3 shrink-0">
              <button type="button" onClick={() => setKycClaim(null)} className="flex-1 border border-slate-200 text-slate-655 font-semibold py-3 rounded-xl hover:bg-slate-50 transition-all text-sm cursor-pointer">Cancel</button>
              <button
                disabled={submitting || !termsAccepted || !kycData.aadharNumber || !kycData.panNumber || !kycData.bankAccount || !kycData.ifscCode}
                onClick={async () => {
                  await dispatch(submitKYC({ id: kycClaim._id, ...kycData, acceptedTerms: true })).unwrap();
                  setKycClaim(null);
                }}
                className="flex-1 bg-emerald-600 text-white font-bold py-3 rounded-xl hover:bg-emerald-700 disabled:opacity-50 transition-all active:scale-95 text-sm shadow-md cursor-pointer"
              >
                {submitting ? <span className="flex items-center justify-center gap-2"><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />Submitting...</span> : 'Submit KYC & Settle Claim'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
