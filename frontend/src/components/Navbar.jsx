import React, { useState, useEffect, useRef, useCallback } from 'react';
import { NavLink, Link as RouterLink, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../redux/authSlice';
import Logo from './Logo';
import { HeartPulse, Car, Home, Users, ChevronDown } from 'lucide-react';

const INSURANCE_LINKS = [
  { label: 'Health Insurance', path: '/insurance/health', icon: HeartPulse, desc: 'Cashless hospitalization cover' },
  { label: 'Auto Insurance', path: '/insurance/auto', icon: Car, desc: 'Accident & theft protection' },
  { label: 'Home Insurance', path: '/insurance/home', icon: Home, desc: 'Property & contents cover' },
  { label: 'Life Insurance', path: '/insurance/life', icon: Users, desc: 'Family financial security' },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [insOpen, setInsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const insDropRef = useRef(null);

  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) setProfileOpen(false);
      if (insDropRef.current && !insDropRef.current.contains(event.target)) setInsOpen(false);
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = useCallback(() => {
    dispatch(logout());
    setProfileOpen(false);
    navigate('/');
  }, [dispatch, navigate]);

  const getNavLinks = () => {
    if (!user) return [
      { label: 'Home', path: '/' },
      { label: 'Features', path: '/features' },
      { label: 'About', path: '/about' },
      { label: 'Contact', path: '/contact' },
    ];
    if (user.role === 'Admin') return [
      { label: 'Home', path: '/' },
      { label: 'Add Agent', path: '/admin/add-agent' },
    ];
    if (user.role === 'Agent') return [
      { label: 'Home', path: '/' },
      { label: 'Manage Claims', path: '/agent/dashboard' },
      { label: 'Agent Console', path: '/agent/console' },
      { label: 'Business Strategy', path: '/agent/strategy' },
    ];
    return [
      { label: 'Home', path: '/' },
      { label: 'My Claims', path: '/customer/dashboard' },
      { label: 'File Claim', path: '/customer/file-claim' },
    ];
  };

  const navLinks = getNavLinks();
  const showInsurancesMenu = !user || user.role === 'Customer';

  return (
    <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-gray-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20">
          {/* Logo */}
          <div className="flex items-center">
            <RouterLink to="/" className="flex-shrink-0">
              <Logo layout="horizontal" iconSize={46} />
            </RouterLink>
          </div>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center space-x-7">
            {navLinks.map((link) => (
              <NavLink
                key={link.label}
                to={link.path}
                className={({ isActive }) =>
                  `text-[15px] font-semibold transition-colors duration-200 ${isActive ? 'text-[#0c2d57] font-bold' : 'text-slate-600 hover:text-[#0c2d57]'}`
                }
              >
                {link.label}
              </NavLink>
            ))}

            {/* Insurances Dropdown */}
            {showInsurancesMenu && (
              <div className="relative" ref={insDropRef}>
                <button
                  onClick={() => setInsOpen(p => !p)}
                  className="flex items-center gap-1.5 text-[15px] font-semibold text-slate-600 hover:text-[#0c2d57] transition-colors duration-200"
                >
                  Insurances
                  <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${insOpen ? 'rotate-180' : ''}`} />
                </button>

                {insOpen && (
                  <div className="absolute top-full left-1/2 -translate-x-1/2 mt-3 w-72 bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden z-50">
                    <div className="p-2">
                      {INSURANCE_LINKS.map((ins) => {
                        const Icon = ins.icon;
                        return (
                          <RouterLink
                            key={ins.label}
                            to={ins.path}
                            onClick={() => setInsOpen(false)}
                            className="flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-slate-50 transition-colors group"
                          >
                            <div className="w-9 h-9 bg-[#0c2d57]/8 rounded-xl flex items-center justify-center shrink-0 group-hover:bg-[#0c2d57]/15 transition-colors">
                              <Icon className="w-4 h-4 text-[#0c2d57]" />
                            </div>
                            <div>
                              <p className="text-sm font-bold text-slate-800">{ins.label}</p>
                              <p className="text-xs text-slate-400">{ins.desc}</p>
                            </div>
                          </RouterLink>
                        );
                      })}
                    </div>
                    <div className="border-t border-slate-100 px-4 py-3 bg-slate-50">
                      <RouterLink to="/customer/file-claim" onClick={() => setInsOpen(false)} className="text-xs font-bold text-[#0c2d57] hover:underline flex items-center gap-1">
                        File a Claim Now →
                      </RouterLink>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Desktop Auth */}
          <div className="hidden md:flex items-center space-x-4">
            {!user ? (
              <>
                <RouterLink to="/login" className="text-base font-bold text-[#0c2d57] hover:text-[#0c2d57]/80 px-4 py-2.5 transition-colors">Login</RouterLink>
                <RouterLink to="/signup" className="text-base font-bold bg-[#0c2d57] text-white px-5 py-2.5 rounded-md hover:bg-[#0c2d57]/90 transition-all duration-200 shadow-md shadow-blue-900/10 hover:shadow-lg">Sign Up</RouterLink>
              </>
            ) : (
              <div className="relative" ref={dropdownRef}>
                <button onClick={() => setProfileOpen(!profileOpen)} className="flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-slate-50 transition-colors focus:outline-none">
                  <div className="h-10 w-10 rounded-full bg-[#0c2d57] text-white font-bold flex items-center justify-center text-sm shadow-inner uppercase">{user.name.charAt(0)}</div>
                  <div className="text-left hidden lg:block">
                    <p className="text-sm font-semibold text-slate-800 leading-tight">{user.name}</p>
                    <p className="text-xs text-slate-400 font-medium capitalize">{user.role}</p>
                  </div>
                  <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${profileOpen ? 'rotate-180' : ''}`} />
                </button>
                {profileOpen && (
                  <div className="absolute right-0 mt-2.5 w-52 bg-white rounded-lg shadow-lg border border-slate-100 py-1.5 z-50">
                    <div className="px-4 py-3 border-b border-slate-100">
                      <p className="text-sm font-semibold text-slate-800">{user.name}</p>
                      <p className="text-xs text-slate-400 capitalize">{user.role} Account</p>
                    </div>
                    <button onClick={handleLogout} className="w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 font-medium transition-colors">Logout</button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Mobile hamburger */}
          <div className="flex items-center md:hidden">
            <button onClick={() => setIsOpen(!isOpen)} type="button" className="inline-flex items-center justify-center p-2 rounded-md text-gray-500 hover:text-gray-900 hover:bg-gray-100 focus:outline-none transition-colors">
              {!isOpen ? (
                <svg className="block h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" /></svg>
              ) : (
                <svg className="block h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden bg-white border-b border-gray-100 shadow-inner">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            {navLinks.map((link) => (
              <RouterLink key={link.label} to={link.path} onClick={() => setIsOpen(false)} className="block px-3 py-2 rounded-md text-base font-semibold text-slate-700 hover:text-[#0c2d57] hover:bg-gray-50">{link.label}</RouterLink>
            ))}
            {showInsurancesMenu && (
              <>
                <div className="px-3 pt-2 pb-1 text-xs font-bold text-slate-400 uppercase tracking-wide">Insurances</div>
                {INSURANCE_LINKS.map((ins) => {
                  const Icon = ins.icon;
                  return (
                    <RouterLink key={ins.label} to={ins.path} onClick={() => setIsOpen(false)} className="flex items-center gap-3 px-3 py-2 rounded-md text-sm font-semibold text-slate-700 hover:text-[#0c2d57] hover:bg-gray-50">
                      <Icon className="w-4 h-4 text-[#0c2d57]" /> {ins.label}
                    </RouterLink>
                  );
                })}
              </>
            )}
          </div>
          <div className="pt-4 pb-4 border-t border-gray-100 px-4 flex flex-col gap-3">
            {!user ? (
              <>
                <RouterLink to="/login" onClick={() => setIsOpen(false)} className="w-full text-center py-2.5 text-base font-bold text-[#0c2d57] bg-gray-50 rounded-md hover:bg-gray-100">Login</RouterLink>
                <RouterLink to="/signup" onClick={() => setIsOpen(false)} className="w-full text-center py-2.5 text-base font-bold text-white bg-[#0c2d57] rounded-md hover:bg-[#0c2d57]/90">Sign Up</RouterLink>
              </>
            ) : (
              <div className="space-y-2">
                <div className="px-3 py-2 bg-slate-50 rounded-md flex items-center gap-3">
                  <div className="h-9 w-9 rounded-full bg-[#0c2d57] text-white font-bold flex items-center justify-center text-sm uppercase">{user.name.charAt(0)}</div>
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{user.name}</p>
                    <p className="text-xs text-slate-400 capitalize">{user.role}</p>
                  </div>
                </div>
                <button onClick={() => { handleLogout(); setIsOpen(false); }} className="w-full text-center py-2.5 text-base font-bold text-red-600 bg-red-50 hover:bg-red-100 rounded-md transition-colors">Logout</button>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
