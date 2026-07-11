import React, { useState, useEffect, useRef } from 'react';
import { Brain, X, Send, ArrowRight, Sparkles, FileText, ShieldCheck, Landmark, HelpCircle, AlertTriangle, CheckCircle, Search, Clock, TrendingUp } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';

function MD({ text }) {
  return <span dangerouslySetInnerHTML={{ __html: text.replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>').replace(/\n\*/g,'\n•').replace(/\n/g,'<br/>') }} />;
}

// ── GUEST / CUSTOMER PRESETS ──────────────────────────────────────────────
const CUSTOMER_GROUPS = [
  { label: 'Claim Process', icon: FileText, color: 'text-blue-600 bg-blue-50 border-blue-100', questions: [
    { q: 'How do I file a claim?', a: 'Filing is 100% online:\n1. **Login** → Click **Submit New Claim**.\n2. Select insurance type (Health/Auto/Home/Life).\n3. Enter amount, title, description.\n4. **Upload documents** and submit.\n\nAn agent reviews digitally — **no bank visits needed!**' },
    { q: 'What documents do I need?', a: '- **Health**: Hospital bills, discharge summary, Aadhaar.\n- **Auto**: Driving license, RC book, accident photos, FIR.\n- **Home**: Property deed, damage photos, valuation report.\n- **Life**: Policy document, nominee ID proof.\n\nOur AI auto-suggests the checklist on the claim form!' },
    { q: 'How long does approval take?', a: '- **Document Review**: 24–48 hours.\n- **Agent Decision**: 2–5 business days.\n- **KYC Payout**: 5–7 working days after approval.\n\nReal-time status updates appear on your **My Claims dashboard**.' },
  ]},
  { label: 'Insurance Types', icon: ShieldCheck, color: 'text-emerald-600 bg-emerald-50 border-emerald-100', questions: [
    { q: 'Health Insurance coverage?', a: '**Health Insurance** covers:\n- Hospitalization, ICU & surgery costs\n- Pre & post-hospitalization expenses\n- Diagnostic tests & OPD visits\n- Critical illness & day-care procedures\n\n**Cashless settlement at 5,000+ hospitals in 24 hrs.**' },
    { q: 'Auto Insurance claim steps?', a: '**Auto Insurance** covers accident, theft & third-party damage.\n\nSteps:\n1. Upload **FIR copy + accident photos + RC book**.\n2. AI assesses damage instantly.\n3. Agent approves cashless garage repair.\n\n**No surveyor visit. Settled in 48 hours.**' },
    { q: 'Home & Life Insurance?', a: '**Home Insurance**: Covers flood, earthquake, theft, structural damage — upload photos + valuation report online.\n\n**Life Insurance**: Nominee submits death certificate + policy doc digitally. **₹1 Cr term cover from ₹650/month.** Payout in 7 working days.' },
  ]},
  { label: 'KYC & Payout', icon: Landmark, color: 'text-purple-600 bg-purple-50 border-purple-100', questions: [
    { q: 'How does KYC settlement work?', a: 'After claim **Approved**:\n1. **Complete KYC** button appears on your dashboard.\n2. Submit **Aadhaar + PAN + Bank Account + IFSC**.\n3. Accept Terms & Conditions.\n4. Direct bank transfer initiated.\n\n**Payout credited in 5–7 working days. No cheques!**' },
    { q: 'What if my claim is rejected?', a: 'If rejected:\n1. Check the **reason** shown on your dashboard.\n2. **Re-submit** with corrected/additional documents.\n3. Escalate via **Contact page** if wrongly assessed.\n\nCommon reasons: Incomplete docs, policy scope mismatch, duplicate submission.' },
    { q: 'Is my data secure?', a: 'Yes — ClaimNest uses:\n- **256-bit AES encryption** for all data\n- **JWT auth** — no session hijacking\n- **OTP login verification**\n- **Audit logs** for every agent action\n\nYour Aadhaar & bank details are **end-to-end encrypted.**' },
  ]},
  { label: 'Help', icon: HelpCircle, color: 'text-amber-600 bg-amber-50 border-amber-100', questions: [
    { q: 'How to check claim status?', a: 'Login → **My Claims** dashboard.\n\nStatus updates in real-time:\n- **Pending** → Submitted, awaiting agent.\n- **Under Review** → Agent is reviewing.\n- **Approved** → Complete KYC for payout.\n- **Settled** → Payment transferred to your bank.' },
    { q: 'Do I need to visit a bank?', a: '**No!** The entire process is digital:\n- Submit claim online\n- Upload documents digitally\n- Agent approves remotely\n- KYC submitted online\n- Payout direct to bank\n\n**Zero physical visits required.**' },
    { q: 'How to contact support?', a: '- **AI Chat** (here!) — 24/7 instant answers\n- **Contact page** — Detailed inquiry form\n- **Helpline**: 1800-XXX-XXXX (Mon–Sat 9AM–6PM)\n- **Email**: support@claimnest.in\n- **Emergency**: 1800-XXX-9999 (24/7)' },
  ]},
];

// ── AGENT PRESETS ─────────────────────────────────────────────────────────
const AGENT_GROUPS = [
  { label: 'Reviewing Claims', icon: Search, color: 'text-blue-600 bg-blue-50 border-blue-100', questions: [
    { q: 'How do I review a claim?', a: 'In your **Agent Console**:\n1. Click **Review** next to any claim.\n2. Read the customer\'s description and check documents.\n3. Check the **AI Audit Report** — risk score & recommendation.\n4. Add your agent notes.\n5. Click **Under Review**, **Approve**, or **Reject**.\n\nEvery action is **logged with a timestamp** for compliance.' },
    { q: 'What is the AI risk score?', a: 'The **AI Risk Score (0–100)** flags potential fraud:\n- **0–24**: Low risk — ✅ Likely genuine claim.\n- **25–49**: Medium risk — ⚠️ Verify documents carefully.\n- **50+**: High risk — 🚨 Cross-check all details before approval.\n\nThe AI also gives a **written recommendation** — always review it before deciding.' },
    { q: 'What if documents are incomplete?', a: 'If documents are missing or unclear:\n1. Set status to **Under Review**.\n2. Add a note in **Agent Notes** specifying what is missing.\n3. The customer sees your note and can re-submit.\n\nNever reject without giving the customer a chance to provide missing docs.' },
  ]},
  { label: 'Fraud Detection', icon: AlertTriangle, color: 'text-red-600 bg-red-50 border-red-100', questions: [
    { q: 'How to detect fraudulent claims?', a: 'Red flags to watch for:\n- **Claim amount** significantly higher than typical for the incident.\n- **Documents look altered** — check font inconsistencies, blurred edges.\n- **Multiple claims** from same customer in short period.\n- **High AI risk score (50+)** — always investigate further.\n- **FIR date** after reported incident date.\n\nWhen in doubt, set to **Under Review** and add a note.' },
    { q: 'What are common fraud patterns?', a: 'Common insurance fraud patterns:\n- **Inflated medical bills** — charges higher than market rate.\n- **Staged accidents** — no police report or witnesses.\n- **Pre-existing damage claimed as new** — check document dates.\n- **Duplicate claims** — same incident filed multiple times.\n- **Document fabrication** — mismatched hospital letterheads.\n\nUse the **AI recommendation** + your judgment to decide.' },
    { q: 'Can I escalate suspicious claims?', a: 'Yes. For highly suspicious claims:\n1. Set status to **Under Review**.\n2. Write detailed **Agent Notes** about your concern.\n3. Contact your supervisor or the **compliance team**.\n4. Do **not** approve until fully verified.\n\nFraud rejection protects genuine customers and our network.' },
  ]},
  { label: 'Approvals & SLA', icon: CheckCircle, color: 'text-emerald-600 bg-emerald-50 border-emerald-100', questions: [
    { q: 'What is the SLA for approvals?', a: 'ClaimNest Service Level Agreement:\n- **Initial Review**: Within **24 hours** of submission.\n- **Approval/Rejection Decision**: Within **48–72 hours**.\n- **Life Insurance Priority**: Within **24 hours** (highest priority).\n- **High-value claims (>₹5L)**: Requires supervisor sign-off.\n\nKeeping SLA green directly improves customer trust scores.' },
    { q: 'What happens after I approve?', a: 'After you click **Approve**:\n1. Customer receives a notification.\n2. A **Complete KYC** option appears on their dashboard.\n3. Customer submits Aadhaar, PAN, and bank details.\n4. KYC is verified and **bank transfer is initiated**.\n5. Claim moves to **Settled** status.\n\nYou can monitor all approved claims in the **Approved** filter tab.' },
    { q: 'When should I reject a claim?', a: 'Reject a claim only when:\n- The incident is **clearly outside policy scope**.\n- Documents are **confirmed fraudulent**.\n- The claim is a **duplicate** of an already processed one.\n- Customer **fails to provide documents** after multiple requests.\n\nAlways write a **clear rejection reason** in Agent Notes — the customer sees it.' },
  ]},
  { label: 'Best Practices', icon: TrendingUp, color: 'text-purple-600 bg-purple-50 border-purple-100', questions: [
    { q: 'How to be an effective agent?', a: 'Top agent practices:\n- **Review AI report first** before reading the claim.\n- **Check all documents** — open each file, don\'t just count them.\n- **Write clear notes** — customers and supervisors read them.\n- **Meet SLA targets** — 24hr first touch on every new claim.\n- **Prioritize Life insurance claims** — highest sensitivity.\n\nYour **approval rate and SLA score** are tracked on your performance dashboard.' },
    { q: 'What tools do I have?', a: 'Your Agent Console includes:\n- **Claims Table** — Filter by status, search by customer or title.\n- **AI Audit Report** — Risk score, fraud indicators, recommendation.\n- **Document Viewer** — Open and download all uploaded files.\n- **Status Controls** — Set Under Review / Approve / Reject.\n- **Agent Notes** — Write detailed decision rationale.\n- **Real-time Refresh** — Get latest submitted claims instantly.' },
    { q: 'Performance tips?', a: 'Boost your agent performance:\n- Process **Pending claims first** — reduces SLA breach risk.\n- Handle **Life Insurance claims** within same day.\n- Use **AI risk score** to prioritize high-risk cases.\n- **Document your decisions** thoroughly in notes.\n- Re-check claims set to **Under Review** every 24 hours.\n\nTop agents maintain **>90% SLA compliance** and **<5% escalation rate**.' },
  ]},
];

function ChatBot({ groups, welcomeText, ctaText, ctaPath, headerSub }) {
  const [activeGroup, setActiveGroup] = useState(0);
  const [chatHistory, setChatHistory] = useState([{ sender: 'ai', text: welcomeText }]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(false);
  const endRef = useRef(null);
  const navigate = useNavigate();
  const { user } = useSelector(s => s.auth);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [chatHistory, typing]);
  useEffect(() => { const t = setTimeout(() => { if (!open) setUnread(true); }, 4000); return () => clearTimeout(t); }, [open]);

  const allQA = groups.flatMap(g => g.questions);

  const getResponse = (text) => {
    const lower = text.toLowerCase();
    for (const qa of allQA) {
      const words = qa.q.toLowerCase().split(/\s+/).filter(w => w.length > 3);
      if (words.filter(w => lower.includes(w)).length >= 2) return qa.a;
    }
    return groups[0].questions[0].a;
  };

  const send = (msg) => {
    if (!msg.trim()) return;
    setChatHistory(p => [...p, { sender: 'user', text: msg }]);
    setInput(''); setTyping(true);
    setTimeout(() => { setChatHistory(p => [...p, { sender: 'ai', text: getResponse(msg) }]); setTyping(false); }, 750);
  };

  const AG = groups[activeGroup];

  return (
    <div className="fixed bottom-6 right-4 sm:right-6 z-[100] font-sans flex flex-col items-end gap-3">
      {!open && (
        <button onClick={() => { setOpen(true); setUnread(false); }}
          className="relative bg-[#0c2d57] text-white p-4 rounded-full shadow-2xl hover:bg-[#0c2d57]/90 active:scale-95 transition-all cursor-pointer border border-white/10">
          <Brain className="w-7 h-7" />
          {unread && (<span className="absolute -top-1 -right-1 flex"><span className="animate-ping absolute inline-flex h-4 w-4 rounded-full bg-emerald-400 opacity-75"></span><span className="relative inline-flex rounded-full h-4 w-4 bg-emerald-500 text-[9px] font-bold items-center justify-center text-white">1</span></span>)}
        </button>
      )}
      {open && (
        <div className="w-[92vw] sm:w-[400px] bg-white rounded-2xl shadow-2xl border border-slate-100 flex flex-col overflow-hidden" style={{ maxHeight: 'calc(100vh - 96px)', height: '580px' }}>
          <div className="bg-gradient-to-r from-[#0c2d57] to-[#1a4b8f] p-4 flex items-center justify-between text-white shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-white/20 rounded-full flex items-center justify-center"><Brain className="w-5 h-5" /></div>
              <div>
                <h3 className="font-bold text-sm flex items-center gap-1.5">ClaimNest AI <Sparkles className="w-3.5 h-3.5 text-emerald-400" /></h3>
                <span className="text-[11px] text-blue-200 flex items-center gap-1"><span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse inline-block"></span>{headerSub}</span>
              </div>
            </div>
            <button onClick={() => setOpen(false)} className="text-white/80 hover:text-white p-1 cursor-pointer"><X className="w-5 h-5" /></button>
          </div>

          <div className="flex gap-1 px-3 pt-2.5 pb-1 bg-white border-b border-slate-100 shrink-0 overflow-x-auto scrollbar-none">
            {groups.map((g, i) => { const Icon = g.icon; return (
              <button key={i} onClick={() => setActiveGroup(i)}
                className={`flex items-center gap-1.5 text-[11px] font-semibold px-3 py-1.5 rounded-full whitespace-nowrap transition-all cursor-pointer border shrink-0 ${activeGroup === i ? 'bg-[#0c2d57] text-white border-[#0c2d57]' : 'text-slate-500 bg-slate-50 border-slate-200 hover:bg-slate-100'}`}>
                <Icon className="w-3 h-3 shrink-0" /> {g.label}
              </button>
            ); })}
          </div>

          <div className="px-3 py-2 bg-slate-50/60 border-b border-slate-100 flex flex-col gap-1.5 shrink-0">
            {AG.questions.map((qa, i) => (
              <button key={i} onClick={() => { setChatHistory(p => [...p, { sender: 'user', text: qa.q }]); setTyping(true); setTimeout(() => { setChatHistory(p => [...p, { sender: 'ai', text: qa.a }]); setTyping(false); }, 650); }}
                className={`text-left text-[11px] font-semibold px-3 py-2 rounded-xl border transition-all cursor-pointer active:scale-95 ${AG.color}`}>
                {qa.q}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50">
            {chatHistory.map((msg, i) => (
              <div key={i} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                {msg.sender === 'ai' && <div className="w-6 h-6 bg-[#0c2d57] rounded-full flex items-center justify-center shrink-0 mr-2 mt-0.5"><Brain className="w-3.5 h-3.5 text-white" /></div>}
                <div className={`max-w-[82%] px-3.5 py-2.5 rounded-2xl text-[12px] leading-relaxed ${msg.sender === 'user' ? 'bg-[#0c2d57] text-white rounded-tr-none' : 'bg-white border border-slate-100 text-slate-700 rounded-tl-none shadow-sm'}`}>
                  <MD text={msg.text} />
                </div>
              </div>
            ))}
            {typing && (
              <div className="flex justify-start">
                <div className="w-6 h-6 bg-[#0c2d57] rounded-full flex items-center justify-center shrink-0 mr-2"><Brain className="w-3.5 h-3.5 text-white animate-pulse" /></div>
                <div className="bg-white border border-slate-100 rounded-2xl rounded-tl-none px-3.5 py-3 flex gap-1.5 items-center shadow-sm">
                  {[0,150,300].map(d => <span key={d} className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: `${d}ms` }}></span>)}
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          <div className="p-3 border-t border-slate-100 bg-white flex gap-2 items-center shrink-0">
            <input type="text" value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), send(input))}
              placeholder="Ask me anything..." className="flex-grow border border-slate-200 rounded-xl px-3 py-2.5 text-xs sm:text-sm outline-none focus:border-[#0c2d57] transition-colors" />
            <button onClick={() => send(input)} disabled={!input.trim() || typing}
              className="bg-[#0c2d57] text-white p-2.5 rounded-xl hover:bg-[#0c2d57]/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-95 cursor-pointer shrink-0">
              <Send className="w-4 h-4" />
            </button>
          </div>

          <div className="bg-slate-50 px-4 py-2 border-t border-slate-100 flex items-center justify-between shrink-0">
            <span className="text-[10px] text-slate-400 font-medium">{ctaText}</span>
            <button onClick={() => { setOpen(false); navigate(ctaPath); }} className="text-[10px] font-bold text-[#0c2d57] hover:underline flex items-center gap-1 cursor-pointer">
              {user?.role === 'Agent' ? 'Open Console' : 'Start Online Claim'} <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function FloatingAIBot() {
  const { user } = useSelector(s => s.auth);

  if (user?.role === 'Agent') {
    return <ChatBot
      groups={AGENT_GROUPS}
      welcomeText={'Hello **Agent**! I am your **ClaimNest AI Assistant**.\n\nI help you review claims efficiently, detect fraud, understand SLA targets, and make accurate decisions.\n\nPick a topic or ask me anything about claim management!'}
      ctaText="Ready to process claims?"
      ctaPath="/agent/dashboard"
      headerSub="Agent Claim Assistant"
    />;
  }

  return <ChatBot
    groups={CUSTOMER_GROUPS}
    welcomeText={'Hello! I am your **ClaimNest AI Assistant**.\n\nI guide you through filing and settling insurance claims — 100% online, no bank visits.\n\n**Pick a topic below or type your question!**'}
    ctaText="Ready to file a claim?"
    ctaPath={user ? '/customer/file-claim' : '/login?redirect=/customer/file-claim'}
    headerSub="Online Claims Companion"
  />;
}
