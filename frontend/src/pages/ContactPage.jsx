import React, { useState, useEffect } from 'react';
import { PhoneCall, Mail, MapPin, Clock, Send, CheckCircle, Wifi, WifiOff } from 'lucide-react';
import api from '../utils/api';
import socket from '../utils/socket';

export default function ContactPage() {
  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isLive, setIsLive] = useState(socket.connected);

  useEffect(() => {
    const onConnect = () => setIsLive(true);
    const onDisconnect = () => setIsLive(false);
    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
    };
  }, []);

  const handleInputChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) {
      alert('Please fill in name, email, and message.');
      return;
    }
    setLoading(true);
    try {
      await api.post('/inquiries', formData);
      setSuccess(true);
      setFormData({ name: '', email: '', subject: '', message: '' });
      setTimeout(() => setSuccess(false), 7000);
    } catch (err) {
      console.error(err);
      alert(err?.response?.data?.message || 'Error sending inquiry. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-slate-50 py-16 px-4 sm:px-6 lg:px-8 overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-[-10%] right-[-10%] w-[35rem] h-[35rem] rounded-full bg-blue-100/50 blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[30rem] h-[30rem] rounded-full bg-emerald-100/40 blur-[100px] pointer-events-none" />

      <div className="max-w-7xl mx-auto relative">
        {/* Page Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="flex items-center justify-center gap-3 mb-4">
            <span className="inline-flex items-center gap-1.5 py-1.5 px-3 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
              <PhoneCall className="w-3.5 h-3.5" /> Support Console
            </span>
            <span className={`inline-flex items-center gap-1.5 py-1.5 px-3 rounded-full text-xs font-semibold border ${
              isLive ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-slate-100 text-slate-500 border-slate-200'
            }`}>
              {isLive ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
              {isLive ? (
                <><span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse inline-block" /> Agents Online</>              
              ) : 'Connecting...'}
            </span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-[#0c2d57] leading-tight">
            How Can We Help You Today?
          </h1>
          <p className="mt-4 text-slate-600 text-base sm:text-lg">
            Have questions about an existing claim, documents audit, or banking settlement? Our team is available 24/7.
          </p>
        </div>

        {/* Contact Info & Support Form Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-16">
          {/* Support Info Cards */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center shrink-0">
                <PhoneCall className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h3 className="font-bold text-slate-800 text-sm">Customer Helpline</h3>
                <p className="text-xs text-slate-500 mt-1">Direct support for claims filing and status queries.</p>
                <p className="text-sm font-bold text-[#0c2d57] mt-2">1800-425-6677 (Toll-Free)</p>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center shrink-0">
                <Mail className="w-5 h-5 text-emerald-600" />
              </div>
              <div>
                <h3 className="font-bold text-slate-800 text-sm">Support Desk</h3>
                <p className="text-xs text-slate-500 mt-1">Drop a message or escalate document audit issues.</p>
                <p className="text-sm font-bold text-[#0c2d57] mt-2">support@claimnest.com</p>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-purple-50 border border-purple-100 flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <h3 className="font-bold text-slate-800 text-sm">Head Office</h3>
                <p className="text-xs text-slate-500 mt-1">ClaimNest India Corporate Park,</p>
                <p className="text-xs text-slate-700 font-semibold mt-1">Koramangala 4th Block, Bengaluru, KA - 560034</p>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center shrink-0">
                <Clock className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <h3 className="font-bold text-slate-800 text-sm">Operational Hours</h3>
                <p className="text-xs text-slate-500 mt-1">Agent reviews operational schedules.</p>
                <p className="text-xs text-slate-700 font-semibold mt-1">Mon - Sat: 9:00 AM - 6:00 PM</p>
                <p className="text-xs text-emerald-600 font-bold mt-1">AI Chat Bot active 24/7</p>
              </div>
            </div>
          </div>

          {/* Contact Inquiry Form */}
          <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-100 p-8 shadow-sm">
            <h2 className="text-xl font-bold text-[#0c2d57] mb-6">Send an Inquiry</h2>

            {success && (
              <div className="mb-6 p-5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl flex items-start gap-4">
                <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center shrink-0">
                  <CheckCircle className="w-5 h-5 text-emerald-600" />
                </div>
                <div>
                  <p className="font-bold text-sm">Inquiry Received — Agent Notified!</p>
                  <p className="text-xs text-emerald-700 mt-1 leading-relaxed">Your message has been sent and our support agents have been alerted in real-time. Expect a reply via email within 24 hours.</p>
                </div>
              </div>
            )}

            <form onSubmit={handleFormSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Name *</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="Enter your name"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-sm focus:bg-white focus:ring-1 focus:ring-[#0c2d57] outline-none transition-all"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Email *</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder="Enter email address"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-sm focus:bg-white focus:ring-1 focus:ring-[#0c2d57] outline-none transition-all"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Subject</label>
                <input
                  type="text"
                  name="subject"
                  value={formData.subject}
                  onChange={handleInputChange}
                  placeholder="What is this regarding?"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-sm focus:bg-white focus:ring-1 focus:ring-[#0c2d57] outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Message *</label>
                <textarea
                  name="message"
                  value={formData.message}
                  onChange={handleInputChange}
                  rows="5"
                  placeholder="Describe your issue or query..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-sm focus:bg-white focus:ring-1 focus:ring-[#0c2d57] outline-none transition-all"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#0c2d57] hover:bg-[#0c2d57]/90 text-white font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md text-sm active:scale-98"
              >
                {loading ? 'Sending...' : <>Send Message <Send className="w-4 h-4" /></>}
              </button>
            </form>
          </div>
        </div>

        {/* FAQs */}
        <div className="max-w-4xl mx-auto border-t border-slate-250 pt-16">
          <h2 className="text-2xl font-bold text-center text-[#0c2d57] mb-10">Frequently Asked Questions</h2>
          <div className="space-y-6">
            {[
              { q: 'How long does it take for a claim to be approved?', a: 'Under ordinary circumstances, our agents complete the audit of submitted documents within 24 to 48 hours. Health claims on network hospitals are settled in less than 24 hours.' },
              { q: 'Can I submit a claim without visiting a bank branch?', a: 'Yes! ClaimNest is completely digital. You can check policy eligibility using our AI Assistant and submit all files, claim requests, and KYC requirements online.' },
              { q: 'What happens if my document upload fails?', a: 'Make sure your files are under 10MB each in standard formats (PDF, JPG, PNG). If the upload fails, clear your cache or reach out to support@claimnest.com.' },
              { q: 'Is my personal KYC data secure?', a: 'Absolutely. We enforce bank-grade SSL encryptions, restrict document visibility only to assigned agents, and store KYC files in highly secure database environments.' }
            ].map((faq, idx) => (
              <div key={idx} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs">
                <h4 className="font-bold text-slate-800 text-sm mb-2">Q: {faq.q}</h4>
                <p className="text-slate-600 text-xs leading-relaxed">A: {faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
