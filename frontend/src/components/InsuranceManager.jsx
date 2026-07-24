import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, CheckCircle, X, Check, Save, AlertCircle, Sparkles, Loader2 } from 'lucide-react';
import api from '../utils/api';

// Smart local AI suggestion bank — instant, no API needed
const SUGGESTION_BANK = {
  health: {
    prices: ['₹399/mo', '₹599/mo', '₹899/mo', '₹1,299/mo'],
    featureSets: [
      ['Cashless hospitalisation at 5,000+ hospitals', 'Pre & post-hospitalisation cover (60/90 days)', 'No-claim bonus up to 50%'],
      ['Zero co-payment on all claims', 'Mental health & daycare procedures', 'Annual health check-up included'],
      ['Critical illness lump-sum benefit', 'Maternity & newborn cover', 'OPD & dental cover included'],
      ['Ambulance cover up to ₹5,000/claim', 'Second medical opinion benefit', 'Home healthcare cover'],
    ]
  },
  auto: {
    prices: ['₹1,800/yr', '₹4,500/yr', '₹8,500/yr', '₹14,000/yr'],
    featureSets: [
      ['Own damage + third-party liability', 'Cashless repairs at 5,000+ garages', 'Roadside assistance 24×7'],
      ['Zero depreciation on all parts', 'Engine & gearbox protection', 'Return to invoice on total loss'],
      ['Consumables cover included', 'Passenger & driver PA cover', 'Key & lock replacement'],
      ['NCB protection rider', 'Tyre & rim damage cover', 'Free towing up to 50 km'],
    ]
  },
  home: {
    prices: ['₹1,000/yr', '₹2,500/yr', '₹4,000/yr', '₹6,000/yr'],
    featureSets: [
      ['Building structure against fire & floods', 'Earthquake & natural calamity cover', 'Rental income loss benefit'],
      ['Contents & electronics protection', 'Burglary & theft cover', 'Jewellery & valuables up to ₹2L'],
      ['Public liability cover included', 'Alternate accommodation costs', 'Landscaping & garden cover'],
      ['Art & antique cover', 'Loss of important documents', 'Emergency hotel charges covered'],
    ]
  },
  life: {
    prices: ['₹499/mo', '₹1,200/mo', '₹3,200/mo', '₹5,000/mo'],
    featureSets: [
      ['Pure life cover — low premium', 'Terminal illness benefit', 'Accidental death double benefit'],
      ['Premium waiver on disability', 'Free look period of 30 days', 'Tax benefit under Sec 80C & 10D'],
      ['Guaranteed maturity addition', 'Loan facility against policy', 'Partial withdrawal from year 5'],
      ['Market-linked returns (ULIP)', 'Fund switching allowed anytime', 'Loyalty bonus from year 6'],
    ]
  }
};

const BLANK_FORM = {
  category: 'health',
  name: '',
  price: '',
  coverAmount: '',
  amountLimit: 100000,
  features: [''],
  isPopular: false
};

export default function InsuranceManager() {
  const [insurances, setInsurances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [isEditing, setIsEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [toast, setToast] = useState(null);
  const [formData, setFormData] = useState(BLANK_FORM);

  // AI state
  const [aiLoading, setAiLoading] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState(null); // { price, features }

  useEffect(() => { fetchInsurances(); }, []);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const fetchInsurances = async () => {
    try {
      const res = await api.get('/insurances');
      setInsurances(res.data.data);
    } catch (err) {
      console.error(err);
      showToast('Failed to load insurance plans', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleFeatureChange = (index, value) => {
    const updated = [...formData.features];
    updated[index] = value;
    setFormData(f => ({ ...f, features: updated }));
  };

  const addFeature = () => setFormData(f => ({ ...f, features: [...f.features, ''] }));
  const removeFeature = (i) => setFormData(f => ({ ...f, features: f.features.filter((_, idx) => idx !== i) }));

  const generateAISuggestions = async () => {
    if (!formData.name.trim()) {
      showToast('Enter a Plan Name first to get AI suggestions.', 'error');
      return;
    }
    setAiLoading(true);
    setAiSuggestion(null);

    // Simulate AI processing delay
    await new Promise(r => setTimeout(r, 900));

    const bank = SUGGESTION_BANK[formData.category] || SUGGESTION_BANK.health;
    const idx = Math.floor(Math.random() * bank.featureSets.length);
    setAiSuggestion({ price: bank.prices[idx], features: bank.featureSets[idx] });
    setAiLoading(false);
  };

  const applyAISuggestions = () => {
    if (!aiSuggestion) return;
    setFormData(f => ({
      ...f,
      price: aiSuggestion.price,
      features: aiSuggestion.features
    }));
    setAiSuggestion(null);
    showToast('AI suggestions applied to form!');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...formData,
        amountLimit: Number(formData.amountLimit),
        features: formData.features.filter(f => f.trim() !== '')
      };
      if (isEditing) {
        await api.put(`/insurances/${isEditing}`, payload);
        showToast('Insurance plan updated successfully!');
      } else {
        await api.post('/insurances', payload);
        showToast('Insurance plan created successfully!');
      }
      setShowForm(false);
      setIsEditing(null);
      setFormData(BLANK_FORM);
      setAiSuggestion(null);
      fetchInsurances();
    } catch (err) {
      console.error(err);
      showToast(err.response?.data?.message || 'Failed to save. Is the backend running?', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (ins) => {
    setFormData({ ...ins, features: ins.features?.length ? ins.features : [''] });
    setIsEditing(ins._id);
    setAiSuggestion(null);
    setShowForm(true);
  };

  const handleCancelForm = () => {
    setShowForm(false);
    setIsEditing(null);
    setFormData(BLANK_FORM);
    setAiSuggestion(null);
  };

  const handleDelete = (id) => setDeleteConfirm(id);

  const confirmDelete = async () => {
    try {
      await api.delete(`/insurances/${deleteConfirm}`);
      showToast('Insurance plan deleted.');
      fetchInsurances();
    } catch (err) {
      console.error(err);
      showToast('Failed to delete plan.', 'error');
    } finally {
      setDeleteConfirm(null);
    }
  };

  if (loading) return (
    <div className="p-16 text-center">
      <div className="w-8 h-8 border-4 border-[#0c2d57] border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
      <p className="text-sm text-slate-500">Loading insurance plans…</p>
    </div>
  );

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 relative">

      {/* ── Toast ── */}
      {toast && (
        <div className={`fixed top-6 right-6 z-[999] px-5 py-3 rounded-xl shadow-xl font-semibold text-sm flex items-center gap-2.5 transition-all ${toast.type === 'success' ? 'bg-emerald-500 text-white' : 'bg-red-500 text-white'}`}>
          {toast.type === 'success' ? <CheckCircle className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
          {toast.message}
        </div>
      )}

      {/* ── Header ── */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-xl font-bold text-[#0c2d57]">Manage Insurances</h2>
          <p className="text-sm text-slate-500 mt-0.5">Add, edit, or delete plans. Changes reflect instantly for customers.</p>
        </div>
        {!showForm && (
          <button
            onClick={() => { setFormData(BLANK_FORM); setIsEditing(null); setAiSuggestion(null); setShowForm(true); }}
            className="bg-[#0c2d57] text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-[#0c2d57]/90 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Add Plan
          </button>
        )}
      </div>

      {/* ── Form ── */}
      {showForm ? (
        <form onSubmit={handleSave} className="bg-slate-50 p-6 rounded-2xl border border-slate-200 mb-8 space-y-5">
          {/* Form header */}
          <div className="flex justify-between items-center">
            <h3 className="font-bold text-lg text-slate-800">{isEditing ? 'Edit Plan' : 'Create New Plan'}</h3>
            <button
              type="button"
              onClick={generateAISuggestions}
              disabled={aiLoading}
              className="bg-purple-100 text-purple-700 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 hover:bg-purple-200 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {aiLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
              {aiLoading ? 'Generating…' : 'Ask AI for Suggestions'}
            </button>
          </div>

          {/* AI Suggestion Box */}
          {aiSuggestion && (
            <div className="bg-purple-50 border border-purple-200 rounded-xl p-4 space-y-2">
              <p className="text-xs font-bold text-purple-700 flex items-center gap-1.5 uppercase tracking-wide">
                <Sparkles className="w-3.5 h-3.5" /> AI Suggested for "{formData.name}"
              </p>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs text-slate-600 font-semibold">Price:</span>
                <span className="bg-purple-100 text-purple-800 px-2.5 py-0.5 rounded-full text-xs font-bold">{aiSuggestion.price}</span>
              </div>
              <div>
                <p className="text-xs text-slate-600 font-semibold mb-1">Features:</p>
                <ul className="space-y-0.5 pl-1">
                  {aiSuggestion.features.map((f, i) => (
                    <li key={i} className="text-xs text-purple-900 flex items-start gap-1.5">
                      <CheckCircle className="w-3 h-3 text-purple-400 shrink-0 mt-0.5" /> {f}
                    </li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                onClick={applyAISuggestions}
                className="mt-1 bg-purple-600 hover:bg-purple-700 text-white font-bold px-3 py-1.5 rounded-lg text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <Check className="w-3.5 h-3.5" /> Apply to Form
              </button>
            </div>
          )}

          {/* Fields Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Category *</label>
              <select
                value={formData.category}
                onChange={e => setFormData(f => ({ ...f, category: e.target.value }))}
                className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm bg-white focus:outline-none focus:border-[#0c2d57]"
              >
                <option value="health">Health</option>
                <option value="auto">Auto</option>
                <option value="home">Home</option>
                <option value="life">Life</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Plan Name *</label>
              <input required type="text" value={formData.name}
                onChange={e => setFormData(f => ({ ...f, name: e.target.value }))}
                className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-[#0c2d57]"
                placeholder="e.g. Family Floater" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Price (Display) *</label>
              <input required type="text" value={formData.price}
                onChange={e => setFormData(f => ({ ...f, price: e.target.value }))}
                className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-[#0c2d57]"
                placeholder="e.g. ₹899/mo" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Cover Amount (Display) *</label>
              <input required type="text" value={formData.coverAmount}
                onChange={e => setFormData(f => ({ ...f, coverAmount: e.target.value }))}
                className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-[#0c2d57]"
                placeholder="e.g. ₹10 Lakh cover" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Max Claim Limit (₹) *</label>
              <input required type="number" min="1" value={formData.amountLimit}
                onChange={e => setFormData(f => ({ ...f, amountLimit: e.target.value }))}
                className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-[#0c2d57]"
                placeholder="e.g. 1000000 for ₹10L" />
            </div>
            <div className="flex items-center gap-2 mt-5">
              <input type="checkbox" id="isPop" checked={formData.isPopular}
                onChange={e => setFormData(f => ({ ...f, isPopular: e.target.checked }))}
                className="w-4 h-4 accent-[#0c2d57]" />
              <label htmlFor="isPop" className="text-sm font-semibold text-slate-700 cursor-pointer">Mark as "Most Popular"</label>
            </div>
          </div>

          {/* Features */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-2">Features</label>
            {formData.features.map((feat, i) => (
              <div key={i} className="flex gap-2 mb-2">
                <input
                  value={feat}
                  onChange={e => handleFeatureChange(i, e.target.value)}
                  className="flex-1 px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-[#0c2d57]"
                  placeholder="e.g. Cashless hospitalisation" />
                <button type="button" onClick={() => removeFeature(i)} className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
            <button type="button" onClick={addFeature} className="text-xs font-bold text-[#0c2d57] hover:underline cursor-pointer mt-1">
              + Add Feature
            </button>
          </div>

          {/* Actions */}
          <div className="flex gap-3 justify-end pt-4 border-t border-slate-200">
            <button type="button" onClick={handleCancelForm}
              className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-600 border border-slate-200 hover:bg-slate-100 cursor-pointer transition-colors">
              Cancel
            </button>
            <button type="submit" disabled={saving}
              className="bg-[#0c2d57] text-white px-6 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-[#0c2d57]/90 cursor-pointer transition-colors disabled:opacity-60 disabled:cursor-not-allowed">
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              {saving ? 'Saving…' : 'Save Plan'}
            </button>
          </div>
        </form>
      ) : (
        /* ── Cards Grid ── */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {insurances.map(ins => (
            <div key={ins._id} className="border border-slate-200 rounded-xl p-5 hover:shadow-md transition-all relative group">
              {ins.isPopular && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#0c2d57] text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wide">
                  Popular
                </span>
              )}
              <div className="flex justify-between items-start mb-3">
                <span className="text-xs font-bold text-blue-600 uppercase bg-blue-50 px-2 py-0.5 rounded-md">{ins.category}</span>
                <div className="flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => handleEdit(ins)} title="Edit"
                    className="p-1.5 text-slate-400 hover:text-[#0c2d57] hover:bg-slate-100 rounded-lg cursor-pointer transition-colors">
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => handleDelete(ins._id)} title="Delete"
                    className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg cursor-pointer transition-colors">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <h3 className="font-bold text-base text-slate-800 leading-snug">{ins.name}</h3>
              <p className="text-xl font-extrabold text-[#0c2d57] mt-1">{ins.price}</p>
              <p className="text-sm text-slate-500 mt-0.5">{ins.coverAmount}</p>
              <p className="text-xs text-slate-400 mt-0.5">Max claim: ₹{Number(ins.amountLimit).toLocaleString('en-IN')}</p>
              <ul className="mt-3 space-y-1.5 border-t border-slate-100 pt-3">
                {(ins.features || []).map((f, i) => (
                  <li key={i} className="text-xs text-slate-600 flex items-start gap-1.5">
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" /> {f}
                  </li>
                ))}
              </ul>
            </div>
          ))}
          {insurances.length === 0 && (
            <div className="col-span-full py-20 text-center">
              <p className="font-semibold text-slate-500">No insurance plans yet.</p>
              <p className="text-sm text-slate-400 mt-1">Click "Add Plan" to create your first plan for customers.</p>
            </div>
          )}
        </div>
      )}

      {/* ── Delete Confirmation Modal ── */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-7 max-w-sm w-full text-center">
            <div className="w-14 h-14 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-7 h-7 text-red-500" />
            </div>
            <h3 className="font-bold text-lg text-slate-800">Delete this plan?</h3>
            <p className="text-sm text-slate-500 mt-1 mb-6 leading-relaxed">
              Customers will no longer see this plan. This cannot be undone.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteConfirm(null)}
                className="flex-1 px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-600 border border-slate-200 hover:bg-slate-100 cursor-pointer transition-colors">
                Cancel
              </button>
              <button onClick={confirmDelete}
                className="flex-1 px-4 py-2.5 rounded-xl text-sm font-bold bg-red-500 text-white hover:bg-red-600 cursor-pointer transition-colors">
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
