import React, { useState } from 'react';
import api from '../utils/api';
import { UserPlus, Mail, Key, Shield, User, Loader2, CheckCircle, AlertTriangle } from 'lucide-react';

export default function AddAgent() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [employeeId, setEmployeeId] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    // Simple Client-side validation
    if (!name || !email || !password || !employeeId) {
      setError('All fields are required.');
      setLoading(false);
      return;
    }

    if (password.length < 4) {
      setError('Password must be at least 4 characters.');
      setLoading(false);
      return;
    }

    try {
      const response = await api.post('/auth/register-agent', {
        name,
        email,
        password,
        employeeId
      });

      setSuccess(response.data.message || 'Agent added successfully!');
      
      // Reset form
      setName('');
      setEmail('');
      setPassword('');
      setEmployeeId('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add agent.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-[calc(100vh-80px)] bg-slate-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      {/* Background Graphic Grid/Lines */}
      <div className="absolute inset-0 z-0 opacity-[0.03] pointer-events-none select-none overflow-hidden">
        <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </div>

      <div className="max-w-lg w-full bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl border border-slate-100 p-8 sm:p-10 z-10 transition-all duration-300">
        
        {/* Header Section */}
        <div className="text-center mb-8">
          <div className="mx-auto w-16 h-16 bg-[#0c2d57]/10 text-[#0c2d57] rounded-2xl flex items-center justify-center mb-4 shadow-inner">
            <UserPlus className="w-8 h-8" />
          </div>
          <h2 className="text-3xl font-extrabold text-slate-800 tracking-tight">
            Add New Agent
          </h2>
          <p className="text-sm text-slate-400 mt-2">
            Create a secure Agent account to manage customer claims.
          </p>
        </div>

        {/* Success Alert */}
        {success && (
          <div className="mb-6 p-4 bg-emerald-50 border-l-4 border-emerald-500 rounded-lg flex items-start gap-3 text-emerald-800 animate-fadeIn">
            <CheckCircle className="w-5 h-5 shrink-0 text-emerald-500 mt-0.5" />
            <div>
              <p className="font-bold text-sm">Success</p>
              <p className="text-xs font-semibold">{success}</p>
            </div>
          </div>
        )}

        {/* Error Alert */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 rounded-lg flex items-start gap-3 text-red-800 animate-fadeIn">
            <AlertTriangle className="w-5 h-5 shrink-0 text-red-500 mt-0.5" />
            <div>
              <p className="font-bold text-sm">Error</p>
              <p className="text-xs font-semibold">{error}</p>
            </div>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* Agent Name */}
          <div className="relative group">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 block group-focus-within:text-[#0c2d57] transition-colors">
              Full Name
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-[#0c2d57] transition-colors">
                <User className="w-5 h-5" />
              </div>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="John Doe"
                className="w-full bg-slate-50/50 border border-slate-200 focus:border-[#0c2d57] focus:bg-white rounded-xl py-3 pl-11 pr-4 outline-none transition-all text-base text-slate-800 placeholder-slate-400 shadow-sm"
              />
            </div>
          </div>

          {/* Agent Email */}
          <div className="relative group">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 block group-focus-within:text-[#0c2d57] transition-colors">
              Email Address
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-[#0c2d57] transition-colors">
                <Mail className="w-5 h-5" />
              </div>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="agent@claimnest.com"
                className="w-full bg-slate-50/50 border border-slate-200 focus:border-[#0c2d57] focus:bg-white rounded-xl py-3 pl-11 pr-4 outline-none transition-all text-base text-slate-800 placeholder-slate-400 shadow-sm"
              />
            </div>
          </div>

          {/* Employee ID */}
          <div className="relative group">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 block group-focus-within:text-[#0c2d57] transition-colors">
              Employee ID
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-[#0c2d57] transition-colors">
                <Shield className="w-5 h-5" />
              </div>
              <input
                type="text"
                required
                value={employeeId}
                onChange={(e) => setEmployeeId(e.target.value)}
                placeholder="EMP-AGENT-101"
                className="w-full bg-slate-50/50 border border-slate-200 focus:border-[#0c2d57] focus:bg-white rounded-xl py-3 pl-11 pr-4 outline-none transition-all text-base text-slate-800 placeholder-slate-400 shadow-sm"
              />
            </div>
          </div>

          {/* Temporary Password */}
          <div className="relative group">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 block group-focus-within:text-[#0c2d57] transition-colors">
              Temporary Password
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-[#0c2d57] transition-colors">
                <Key className="w-5 h-5" />
              </div>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-slate-50/50 border border-slate-200 focus:border-[#0c2d57] focus:bg-white rounded-xl py-3 pl-11 pr-4 outline-none transition-all text-base text-slate-800 placeholder-slate-400 shadow-sm"
              />
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#0c2d57] hover:bg-[#0c2d57]/90 text-white font-bold py-4 rounded-xl shadow-lg shadow-blue-900/10 hover:shadow-xl active:scale-[0.98] transition-all flex items-center justify-center gap-2 mt-4 text-base cursor-pointer disabled:bg-slate-400 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Registering Agent...
              </>
            ) : (
              <>
                <UserPlus className="w-5 h-5" />
                Create Agent Account
              </>
            )}
          </button>

        </form>

      </div>
    </div>
  );
}
