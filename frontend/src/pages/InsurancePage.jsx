import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { HeartPulse, Car, Home, Users, ChevronLeft, ChevronRight, CheckCircle, Star, ArrowRight, ShieldCheck, Clock, Banknote, FileText } from 'lucide-react';
import socket from '../utils/socket';

const INSURANCE_DATA = {
  health: {
    label: 'Health Insurance',
    icon: HeartPulse,
    color: 'from-rose-600 to-pink-700',
    light: 'bg-rose-50',
    border: 'border-rose-200',
    accent: 'text-rose-600',
    tagline: 'Cashless hospitalization. Zero paperwork. 100% online.',
    description: 'ClaimNest Health Insurance ensures that a medical emergency never becomes a financial crisis. From routine surgeries to critical illness, we settle claims directly with 5,000+ network hospitals.',
    highlights: ['Cashless treatment at 5,000+ hospitals', 'Pre & post hospitalization cover', 'No-claim bonus up to 50%', 'Mental health & daycare procedures', 'Annual health check-up included', 'OPD coverage available'],
    plans: [
      { name: 'Individual Shield', price: '₹499/mo', cover: '₹5 Lakh cover', features: ['Single individual cover', 'Cashless hospitalization', 'Pre-existing after 2 yrs', '24x7 AI claim support'] },
      { name: 'Family Floater', price: '₹899/mo', cover: '₹10 Lakh cover', features: ['Up to 4 family members', 'Maternity & newborn cover', 'Critical illness rider', 'Free annual health check'] },
      { name: 'Super Top-Up', price: '₹299/mo', cover: '₹20 Lakh cover', features: ['Top-up existing policy', 'High deductible savings', 'Senior citizen friendly', 'Recharge benefit included'] },
    ],
    slides: [
      { title: 'Instant Cashless Claims', body: 'Walk into any of our 5,000+ network hospitals. Your treatment begins immediately — no pre-authorization delays, no upfront payments.', stat: '5,000+', statLabel: 'Network Hospitals' },
      { title: '24hr Claim Settlement', body: 'Submit your discharge summary and bills online. Our AI verifies documents and agents approve claims within 24 working hours.', stat: '24hrs', statLabel: 'Avg. Settlement Time' },
      { title: 'No-Claim Bonus', body: 'Stay healthy, earn rewards. Every claim-free year adds up to 10% bonus to your sum insured — up to 50% cumulative bonus.', stat: '50%', statLabel: 'Max NCB Bonus' },
    ],
    faqs: [
      { q: 'What is the waiting period for pre-existing diseases?', a: '2 years for most pre-existing conditions. Critical illnesses have a 90-day waiting period.' },
      { q: 'Can I add family members mid-policy?', a: 'Yes. New spouse or newborn can be added within 60 days of marriage or birth.' },
      { q: 'Is COVID-19 covered?', a: 'Yes. All COVID-19 related hospitalization and treatment costs are fully covered.' },
    ],
    reviews: [
      { name: 'Priya S.', city: 'Bangalore', rating: 5, text: 'My husband needed emergency heart surgery. ClaimNest settled ₹4.2L in just 18 hours. Truly life-saving.' },
      { name: 'Rajan M.', city: 'Mumbai', rating: 5, text: 'The cashless feature at Apollo Hospital was seamless. Zero stress during my wife\'s delivery.' },
      { name: 'Anjali K.', city: 'Delhi', rating: 4, text: 'NCB bonus has grown my cover to ₹7.5L without paying extra. Great value for money.' },
    ]
  },
  auto: {
    label: 'Auto Insurance',
    icon: Car,
    color: 'from-blue-600 to-indigo-700',
    light: 'bg-blue-50',
    border: 'border-blue-200',
    accent: 'text-blue-600',
    tagline: 'Accident to payout in 48 hours. No garage visits required.',
    description: 'ClaimNest Auto Insurance covers your vehicle from accidents, theft, and third-party damages. File your claim online with photos — our AI assesses the damage and agents approve within 48 hours.',
    highlights: ['Cashless repairs at 3,500+ garages', 'Zero depreciation add-on available', 'Engine & gearbox protection', '24/7 roadside assistance', 'Total loss settlement', 'No-claim bonus protection'],
    plans: [
      { name: 'Third Party', price: '₹2,000/yr', cover: 'Mandatory Cover', features: ['Third-party liability', 'Legal compliance', 'Personal accident cover', 'Govt mandated policy'] },
      { name: 'Comprehensive', price: '₹8,500/yr', cover: 'Own + Third Party', features: ['Own damage coverage', 'Natural calamity protection', 'Theft & vandalism', 'Free towing service'] },
      { name: 'Bumper to Bumper', price: '₹14,000/yr', cover: 'Zero Depreciation', features: ['Zero depreciation settlement', 'Engine protection cover', 'Return to invoice', 'Consumables cover'] },
    ],
    slides: [
      { title: 'Photo-Based AI Claims', body: 'Just take photos of the accident. Our AI system assesses damage, estimates repair cost, and pre-approves your claim within hours — no surveyor visit needed.', stat: '48hrs', statLabel: 'Claim Settlement' },
      { title: '3,500+ Cashless Garages', body: 'Drive to any network garage. We pay directly — no paperwork, no reimbursement forms, no out-of-pocket spend for covered repairs.', stat: '3,500+', statLabel: 'Network Garages' },
      { title: 'Roadside Anywhere in India', body: 'Stuck on a highway? Our 24/7 roadside assistance dispatches help within 30 minutes — towing, fuel, flat tyre, and more.', stat: '30min', statLabel: 'Response Time' },
    ],
    faqs: [
      { q: 'What documents are needed for accident claims?', a: 'Driving license, RC book, accident photos, and FIR copy (if applicable).' },
      { q: 'Does it cover flood damage?', a: 'Yes, under Comprehensive policy. Engine protection add-on covers hydrostatic lock damage.' },
      { q: 'What is zero depreciation?', a: 'Zero depreciation means full cost of parts is settled without depreciation deduction — ideal for new vehicles.' },
    ],
    reviews: [
      { name: 'Suresh P.', city: 'Chennai', rating: 5, text: 'My car was totalled in a flood. ClaimNest settled the IDV (₹9.8L) in 3 days — fully online.' },
      { name: 'Meena R.', city: 'Hyderabad', rating: 5, text: 'The cashless garage experience was flawless. Zero payment from my pocket for bumper repair.' },
      { name: 'Arjun T.', city: 'Pune', rating: 4, text: 'AI damage assessment got my claim approved before the garage even called me!' },
    ]
  },
  home: {
    label: 'Home Insurance',
    icon: Home,
    color: 'from-emerald-600 to-teal-700',
    light: 'bg-emerald-50',
    border: 'border-emerald-200',
    accent: 'text-emerald-600',
    tagline: 'Protect your home against disasters, theft & damages.',
    description: 'Your home is your most valuable asset. ClaimNest Home Insurance shields your property and belongings from natural disasters, fire, theft, and structural damage — all settled 100% online.',
    highlights: ['Structure & contents coverage', 'Natural disaster protection', 'Burglary & theft coverage', 'Appliance breakdown cover', 'Alternate accommodation benefit', 'Public liability coverage'],
    plans: [
      { name: 'Structure Only', price: '₹1,200/yr', cover: 'Building Cover', features: ['Structural damage', 'Fire & earthquake cover', 'Explosion protection', 'Rental income loss'] },
      { name: 'Home Shield', price: '₹2,800/yr', cover: 'Building + Contents', features: ['Structure + belongings', 'Electronics & appliances', 'Jewellery & valuables', 'Burglary & theft'] },
      { name: 'Premium Guard', price: '₹4,500/yr', cover: 'Comprehensive Home', features: ['Complete protection', 'Public liability cover', 'Alternate accommodation', 'Art & antique cover'] },
    ],
    slides: [
      { title: 'Natural Disaster Coverage', body: 'Earthquake, flood, cyclone, or landslide — ClaimNest settles structural damage claims within 5 working days with our expert digital valuation team.', stat: '5 days', statLabel: 'Settlement Time' },
      { title: 'Contents Coverage', body: 'From your LED TV to jewellery, we cover loss due to theft, fire, or accidental damage. Simply upload photos and get reimbursed — no physical survey for claims under ₹1L.', stat: '₹25L', statLabel: 'Max Contents Cover' },
      { title: 'Alternate Accommodation', body: 'If your home is uninhabitable due to a covered disaster, we pay your rent or hotel bills for up to 30 days while repairs are underway.', stat: '30 days', statLabel: 'Accommodation Cover' },
    ],
    faqs: [
      { q: 'Is tenant property covered?', a: 'Yes, if you opt for contents-only coverage as a tenant — your belongings are covered regardless of ownership.' },
      { q: 'What is the claim process for theft?', a: 'File an FIR, upload it with a list of stolen items and purchase proofs. Agent settles within 5 working days.' },
      { q: 'Does it cover rental properties?', a: 'Yes. Landlords can insure structures and also cover rental income loss during forced vacancy.' },
    ],
    reviews: [
      { name: 'Kavitha N.', city: 'Kochi', rating: 5, text: 'Cyclone Mandous damaged our roof. ClaimNest settled ₹3.2L without us ever visiting an office.' },
      { name: 'Rohit S.', city: 'Ahmedabad', rating: 5, text: 'Our flat was burglarized. Filed the claim Sunday night, got ₹1.8L by Tuesday. Amazing service.' },
      { name: 'Deepa M.', city: 'Coimbatore', rating: 4, text: 'The alternate accommodation benefit saved us ₹90,000 when our flat needed major repairs.' },
    ]
  },
  life: {
    label: 'Life Insurance',
    icon: Users,
    color: 'from-purple-600 to-violet-700',
    light: 'bg-purple-50',
    border: 'border-purple-200',
    accent: 'text-purple-600',
    tagline: 'Secure your family\'s future with guaranteed payouts.',
    description: 'Life insurance is not for you — it is for everyone who depends on you. ClaimNest\'s life insurance portfolio ensures your family receives financial security when they need it most, with digital claim settlement.',
    highlights: ['Guaranteed death benefit payout', 'Tax benefits under Sec 80C & 10D', 'Terminal illness early payout', 'Nominee protection', 'Online premium payment', 'Flexible policy terms 10–40 yrs'],
    plans: [
      { name: 'Term Life', price: '₹650/mo', cover: '₹1 Cr cover', features: ['Pure death benefit', 'Low premium high cover', 'Terminal illness benefit', 'Premium waiver on disability'] },
      { name: 'Endowment Plan', price: '₹3,200/mo', cover: '₹25L + bonus', features: ['Death + maturity benefit', 'Guaranteed additions', 'Loan against policy', 'Tax-free maturity'] },
      { name: 'ULIP Gold', price: '₹5,000/mo', cover: 'Market-linked', features: ['Insurance + investment', 'Fund switching allowed', 'Partial withdrawal allowed', 'Loyalty additions from yr 6'] },
    ],
    slides: [
      { title: 'Guaranteed Death Benefit', body: 'On the policyholder\'s unfortunate demise, the nominee receives the full sum assured directly to their bank account — processed digitally within 7 working days.', stat: '7 days', statLabel: 'Nominee Payout' },
      { title: '₹1 Crore Cover at ₹650/mo', body: 'A 30-year-old non-smoker can secure ₹1 Crore life cover for just ₹650/month — giving complete peace of mind for your family\'s future.', stat: '₹650', statLabel: 'Per Month' },
      { title: 'Tax Savings up to ₹1.5L', body: 'Life insurance premiums qualify for deduction under Section 80C. Maturity proceeds are tax-free under Section 10(10D). Double tax advantage!', stat: '₹1.5L', statLabel: 'Annual Tax Saving' },
    ],
    faqs: [
      { q: 'Can nominees claim online?', a: 'Yes. Nominees submit the death certificate, policy document, and KYC online. No office visits required.' },
      { q: 'What happens if I stop paying premiums?', a: 'After 3 years of payment, the policy acquires a paid-up value and continues with a reduced sum assured.' },
      { q: 'Is suicide covered?', a: 'Suicide within 12 months of policy start is not covered. After 12 months, 80% of premiums paid are returned to nominee.' },
    ],
    reviews: [
      { name: 'Vinitha R. (Nominee)', city: 'Mysore', rating: 5, text: 'After my husband\'s sudden passing, ClaimNest transferred ₹75L to our account in 6 days. They handled everything.' },
      { name: 'Krishnan A.', city: 'Trichy', rating: 5, text: 'Got ₹1 Cr cover at just ₹700/mo. ClaimNest made the whole process online and paperless in 15 minutes.' },
      { name: 'Sunita B.', city: 'Jaipur', rating: 4, text: 'ULIP is performing well and I can switch funds anytime from the app. Great modern insurance platform.' },
    ]
  }
};

function SlideCarousel({ slides, accent }) {
  const [current, setCurrent] = useState(0);
  const timerRef = useRef(null);

  const next = () => setCurrent(p => (p + 1) % slides.length);
  const prev = () => setCurrent(p => (p - 1 + slides.length) % slides.length);

  useEffect(() => {
    timerRef.current = setInterval(next, 4500);
    return () => clearInterval(timerRef.current);
  }, []);

  const s = slides[current];
  return (
    <div className="relative bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
      <div className="p-8 sm:p-10 min-h-[200px] transition-all duration-500">
        <div className={`text-4xl font-extrabold ${accent} mb-1`}>{s.stat}</div>
        <div className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-4">{s.statLabel}</div>
        <h3 className="text-xl font-bold text-slate-800 mb-2">{s.title}</h3>
        <p className="text-slate-500 text-sm leading-relaxed">{s.body}</p>
      </div>
      <div className="flex items-center justify-between px-6 py-4 bg-slate-50 border-t border-slate-100">
        <div className="flex gap-1.5">
          {slides.map((_, i) => (
            <button key={i} onClick={() => { setCurrent(i); clearInterval(timerRef.current); }} className={`h-1.5 rounded-full transition-all ${i === current ? 'w-6 bg-slate-700' : 'w-1.5 bg-slate-300'}`} />
          ))}
        </div>
        <div className="flex gap-2">
          <button onClick={prev} className="w-8 h-8 rounded-full border border-slate-200 flex items-center justify-center hover:bg-slate-100 transition-all cursor-pointer">
            <ChevronLeft className="w-4 h-4 text-slate-500" />
          </button>
          <button onClick={next} className="w-8 h-8 rounded-full border border-slate-200 flex items-center justify-center hover:bg-slate-100 transition-all cursor-pointer">
            <ChevronRight className="w-4 h-4 text-slate-500" />
          </button>
        </div>
      </div>
    </div>
  );
}

export default function InsurancePage() {
  const { type } = useParams();
  const navigate = useNavigate();
  const data = INSURANCE_DATA[type];
  
  const [dynamicPlans, setDynamicPlans] = useState([]);
  const [loadingPlans, setLoadingPlans] = useState(true);

  const fetchPlans = async () => {
    try {
      setLoadingPlans(true);
      const res = await fetch('http://localhost:5000/api/insurances');
      const json = await res.json();
      if (json.success) {
        // category stored lowercase in DB, type from URL is also lowercase
        setDynamicPlans(json.data.filter(p => p.category.toLowerCase() === type.toLowerCase()));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingPlans(false);
    }
  };

  useEffect(() => {
    if (data) fetchPlans();
  }, [type, data]);

  // Real-time: refresh when agent adds/edits/deletes a plan
  useEffect(() => {
    const refresh = () => { if (data) fetchPlans(); };
    socket.on('insuranceCreated', refresh);
    socket.on('insuranceUpdated', refresh);
    socket.on('insuranceDeleted', refresh);
    return () => {
      socket.off('insuranceCreated', refresh);
      socket.off('insuranceUpdated', refresh);
      socket.off('insuranceDeleted', refresh);
    };
  }, [type, data]);

  useEffect(() => {
    if (!data) navigate('/insurance/health', { replace: true });
    window.scrollTo(0, 0);
  }, [type, data, navigate]);

  if (!data) return null;

  const Icon = data.icon;
  const [openFaq, setOpenFaq] = useState(null);

  const types = ['health', 'auto', 'home', 'life'];

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Hero */}
      <div className={`bg-gradient-to-br ${data.color} text-white`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <div className="flex flex-col lg:flex-row lg:items-center gap-10">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center">
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <span className="text-sm font-bold bg-white/20 px-3 py-1 rounded-full">{data.label}</span>
              </div>
              <h1 className="text-3xl sm:text-5xl font-extrabold leading-tight mb-4">{data.tagline}</h1>
              <p className="text-white/80 text-base sm:text-lg leading-relaxed max-w-2xl mb-8">{data.description}</p>
              <div className="flex flex-wrap gap-3">
                <Link to="/customer/file-claim" className="bg-white text-slate-900 font-bold px-6 py-3 rounded-xl hover:bg-white/90 transition-all shadow-lg flex items-center gap-2 text-sm">
                  File a Claim <ArrowRight className="w-4 h-4" />
                </Link>
                <Link to="/contact" className="border-2 border-white/40 text-white font-bold px-6 py-3 rounded-xl hover:bg-white/10 transition-all text-sm">
                  Talk to an Expert
                </Link>
              </div>
            </div>
            {/* Insurance type switcher */}
            <div className="flex lg:flex-col gap-2 flex-wrap lg:flex-nowrap">
              {types.map(t => {
                const d = INSURANCE_DATA[t];
                const TIcon = d.icon;
                return (
                  <Link key={t} to={`/insurance/${t}`}
                    className={`flex items-center gap-2.5 px-4 py-3 rounded-xl font-semibold text-sm transition-all ${t === type ? 'bg-white text-slate-900 shadow-lg' : 'bg-white/15 text-white hover:bg-white/25'}`}>
                    <TIcon className="w-4 h-4 shrink-0" /> {d.label}
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-16">

        {/* Highlights + Carousel */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-800 mb-6">What's Covered</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {data.highlights.map((h, i) => (
                <div key={i} className={`flex items-start gap-3 p-4 rounded-xl border ${data.border} ${data.light}`}>
                  <CheckCircle className={`w-5 h-5 ${data.accent} shrink-0 mt-0.5`} />
                  <span className="text-sm font-semibold text-slate-700">{h}</span>
                </div>
              ))}
            </div>
          </div>
          <div>
            <h2 className="text-2xl font-extrabold text-slate-800 mb-6">Key Benefits</h2>
            <SlideCarousel slides={data.slides} accent={data.accent} />
          </div>
        </div>

      {/* Plans */}
        <div>
          <div className="text-center mb-10">
            <h2 className="text-3xl font-extrabold text-slate-800">Choose Your Plan</h2>
            <p className="text-slate-500 mt-2">Flexible plans for every need and budget.</p>
          </div>
          {loadingPlans ? (
            <div className="flex justify-center py-10">
              <div className="w-8 h-8 border-4 border-[#0c2d57] border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {dynamicPlans.map((plan, i) => (
                <div key={i} className={`bg-white rounded-2xl border ${plan.isPopular ? 'border-2 border-[#0c2d57] shadow-xl scale-[1.02]' : 'border-slate-100 shadow-sm'} p-6 flex flex-col relative`}>
                  {plan.isPopular && <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#0c2d57] text-white text-[11px] font-bold px-4 py-1 rounded-full">Most Popular</span>}
                  <div className={`text-xs font-bold uppercase tracking-wide ${data.accent} mb-2`}>{plan.coverAmount}</div>
                  <h3 className="text-lg font-extrabold text-slate-800 mb-1">{plan.name}</h3>
                  <div className="text-2xl font-extrabold text-slate-900 mb-5">{plan.price}</div>
                  <ul className="space-y-2.5 mb-6 flex-1">
                    {plan.features.map((f, fi) => (
                      <li key={fi} className="flex items-center gap-2 text-sm text-slate-600">
                        <CheckCircle className={`w-4 h-4 ${data.accent} shrink-0`} /> {f}
                      </li>
                    ))}
                  </ul>
                  <Link to={`/customer/file-claim?type=${plan.category.charAt(0).toUpperCase() + plan.category.slice(1)}&amount=${plan.amountLimit}&plan=${plan.name}`} className={`block text-center py-2.5 rounded-xl font-bold text-sm transition-all ${plan.isPopular ? 'bg-[#0c2d57] text-white hover:bg-[#0c2d57]/90' : 'border border-slate-200 text-slate-700 hover:bg-slate-50'}`}>
                    Get Started <ArrowRight className="inline w-3.5 h-3.5 ml-1" />
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Why ClaimNest strip */}
        <div className="bg-[#0c2d57] rounded-2xl p-8 sm:p-10">
          <h2 className="text-2xl font-extrabold text-white text-center mb-8">Why Choose ClaimNest?</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 text-center">
            {[
              { icon: Clock, label: '24hr Settlement', sub: 'Industry fastest' },
              { icon: ShieldCheck, label: '100% Digital', sub: 'No office visits' },
              { icon: Banknote, label: 'Direct Payout', sub: 'Bank transfer' },
              { icon: FileText, label: 'AI Document Verify', sub: 'Instant checks' },
            ].map((w, i) => {
              const WIcon = w.icon;
              return (
                <div key={i} className="flex flex-col items-center gap-2">
                  <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center">
                    <WIcon className="w-6 h-6 text-blue-300" />
                  </div>
                  <p className="font-bold text-white text-sm">{w.label}</p>
                  <p className="text-blue-300 text-xs">{w.sub}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* FAQ */}
        <div className="max-w-2xl mx-auto">
          <h2 className="text-2xl font-extrabold text-slate-800 mb-6 text-center">Frequently Asked Questions</h2>
          <div className="space-y-3">
            {data.faqs.map((faq, i) => (
              <div key={i} className="bg-white border border-slate-100 rounded-xl overflow-hidden shadow-sm">
                <button onClick={() => setOpenFaq(openFaq === i ? null : i)} className="w-full text-left px-5 py-4 flex items-center justify-between gap-3 cursor-pointer">
                  <span className="font-semibold text-slate-800 text-sm">{faq.q}</span>
                  <ChevronRight className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${openFaq === i ? 'rotate-90' : ''}`} />
                </button>
                {openFaq === i && (
                  <div className="px-5 pb-4 text-sm text-slate-600 leading-relaxed border-t border-slate-50">{faq.a}</div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Reviews */}
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800 text-center mb-8">Customer Reviews</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {data.reviews.map((r, i) => (
              <div key={i} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                <div className="flex gap-0.5 mb-3">
                  {Array.from({ length: r.rating }).map((_, s) => <Star key={s} className="w-4 h-4 text-amber-400 fill-amber-400" />)}
                </div>
                <p className="text-sm text-slate-600 leading-relaxed mb-4 italic">"{r.text}"</p>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-[#0c2d57] text-white text-xs font-bold flex items-center justify-center uppercase">{r.name.charAt(0)}</div>
                  <div>
                    <p className="text-sm font-bold text-slate-800">{r.name}</p>
                    <p className="text-xs text-slate-400">{r.city}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom CTA */}
        <div className={`rounded-2xl p-8 sm:p-12 bg-gradient-to-r ${data.color} text-white text-center`}>
          <h2 className="text-2xl sm:text-3xl font-extrabold mb-3">Ready to Protect What Matters?</h2>
          <p className="text-white/80 mb-8 max-w-xl mx-auto">Join 50,000+ customers who trust ClaimNest for fast, 100% digital insurance claim settlement.</p>
          <Link to="/customer/file-claim" className="inline-flex items-center gap-2 bg-white text-slate-900 font-bold px-8 py-3.5 rounded-xl hover:bg-white/90 transition-all shadow-lg text-sm">
            File a Claim Now <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
