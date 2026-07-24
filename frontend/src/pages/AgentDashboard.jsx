import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchClaims, updateClaimStatus, clearClaimMessages } from '../redux/claimSlice';
import {
  HeartPulse, Car, Home, Users, FileText, Clock, CheckCircle, XCircle,
  Search, RefreshCw, X, AlertTriangle, HelpCircle, ArrowRight, Download,
  Paperclip, Brain, FolderOpen, TrendingUp, ShieldCheck, Zap, BadgeCheck, Star,
  PhoneCall, Mail, Send, Bell, Wifi, WifiOff
} from 'lucide-react';
import api from '../utils/api';
import socket from '../utils/socket';
import InsuranceManager from '../components/InsuranceManager';

const STATUS_STYLES = {
  Pending: 'bg-blue-50 text-blue-700 border-blue-200',
  'Under Review': 'bg-amber-50 text-amber-700 border-amber-200',
  Approved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Rejected: 'bg-red-50 text-red-700 border-red-200',
  'Settlement Processing': 'bg-sky-50 text-sky-700 border-sky-200',
  Settled: 'bg-purple-50 text-purple-700 border-purple-200',
};
const STATUS_STEPS = ['Pending', 'Under Review', 'Approved', 'Settlement Processing', 'Settled'];
const INSURANCE_ICONS = { Health: HeartPulse, Auto: Car, Home, Life: Users };

const renderStepper = (claim) => {
  if (!claim) return null;
  const status = claim.status;
  const hasKyc = !!claim.kycDetails?.submittedAt;
  
  // Define 7 stages
  const stages = [
    { label: 'Submitted', key: 'Submitted' },
    { label: 'Docs Verified', key: 'Verified' },
    { label: 'In Review', key: 'Review' },
    { label: status === 'Rejected' ? 'Rejected' : 'Approved', key: 'Decision' },
    { label: 'KYC Completed', key: 'KYC' },
    { label: 'Processing', key: 'Processing' },
    { label: 'Settled', key: 'Settled' }
  ];

  // Determine current active stage index
  let activeIndex = 0;
  if (status === 'Pending') {
    activeIndex = (claim.documents && claim.documents.length > 0) ? 2 : 1;
  } else if (status === 'Under Review') {
    activeIndex = 2;
  } else if (status === 'Approved') {
    activeIndex = hasKyc ? 5 : 4;
  } else if (status === 'Settlement Processing') {
    activeIndex = 5;
  } else if (status === 'Settled') {
    activeIndex = 6;
  } else if (status === 'Rejected') {
    activeIndex = 3;
  }

  return (
    <div className="w-full py-4 mb-6 border-b border-slate-100">
      <div className="flex items-center justify-between">
        {stages.map((stage, idx) => {
          const isCompleted = idx < activeIndex || (status === 'Settled' && idx === 6);
          const isCurrent = idx === activeIndex && status !== 'Settled';
          const isUpcoming = idx > activeIndex && (status !== 'Settled');
          const isRejectedStage = status === 'Rejected' && idx === 3;
          
          let circleBg = 'bg-slate-100 border-slate-200 text-slate-400';
          let textColor = 'text-slate-400';
          let circleContent = idx + 1;

          if (isCompleted) {
            circleBg = 'bg-emerald-500 border-emerald-600 text-white';
            textColor = 'text-emerald-700 font-bold';
            circleContent = '✓';
          } else if (isRejectedStage) {
            circleBg = 'bg-red-500 border-red-600 text-white';
            textColor = 'text-red-700 font-bold';
            circleContent = '✗';
          } else if (isCurrent) {
            circleBg = 'bg-[#0c2d57] border-[#0c2d57] text-white animate-pulse';
            textColor = 'text-[#0c2d57] font-semibold';
          }

          return (
            <div key={idx} className="flex-1 flex flex-col items-center relative">
              {/* Connecting line */}
              {idx < stages.length - 1 && (
                <div className={`absolute top-4 left-[50%] right-[-50%] h-0.5 z-0 ${
                  idx < activeIndex ? 'bg-emerald-500' : 'bg-slate-200'
                }`} />
              )}
              
              {/* Circle */}
              <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-xs font-semibold z-10 ${circleBg} shadow-sm transition-all`}>
                {circleContent}
              </div>
              
              {/* Label */}
              <span className={`text-[10px] mt-2 text-center font-medium ${textColor} max-w-[70px] truncate hidden md:block`}>
                {stage.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const renderTimeline = (claim) => {
  if (!claim) return null;
  const timeline = claim.timeline || [];
  
  const formatTime = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    const day = d.getDate();
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const month = months[d.getMonth()];
    let hours = d.getHours();
    const minutes = String(d.getMinutes()).padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12;
    return `${day} ${month}, ${hours}:${minutes} ${ampm}`;
  };

  const items = [];
  const status = claim.status;
  const hasKyc = !!claim.kycDetails?.submittedAt;
  const agentName = claim.assignedTo?.name || 'Rahul';
  const createdAt = claim.createdAt || new Date();
  const updatedAt = claim.updatedAt || new Date();

  // Helper to filter timeline entries by stage
  const getDbEntries = (stageName) => {
    return timeline.filter(t => t.stage === stageName);
  };

  // Stage 1: Claim Submitted
  const submittedEntries = getDbEntries('Claim Submitted');
  if (submittedEntries.length > 0) {
    submittedEntries.forEach(e => {
      items.push({
        type: 'completed',
        title: e.title,
        time: formatTime(e.timestamp),
        desc: e.activityDetails
      });
    });
  } else {
    items.push({
      type: 'completed',
      title: 'Claim submitted',
      time: formatTime(createdAt),
      desc: 'Claim folder opened online'
    });
  }

  // Stage 2: Documents Verified
  const docEntries = getDbEntries('Documents Verified');
  const hasDocs = claim.documents && claim.documents.length > 0;
  if (docEntries.length > 0) {
    docEntries.forEach(e => {
      items.push({
        type: 'completed',
        title: e.title,
        time: formatTime(e.timestamp),
        desc: e.activityDetails
      });
    });
  } else if (hasDocs) {
    items.push({
      type: 'completed',
      title: 'Documents received',
      time: formatTime(createdAt),
      desc: `${claim.documents.length} document(s) uploaded successfully`
    });
  } else if (status === 'Pending') {
    items.push({
      type: 'current',
      title: 'Awaiting Document Upload',
      desc: 'Please upload supporting documents to proceed with verification.'
    });
  } else {
    items.push({
      type: 'completed',
      title: 'Documents received',
      time: formatTime(createdAt),
      desc: 'No additional documents uploaded'
    });
  }

  // Stage 3: Under Review
  const reviewEntries = getDbEntries('Under Review');
  if (status === 'Pending') {
    if (hasDocs) {
      items.push({
        type: 'current',
        title: 'Awaiting Agent Assignment',
        desc: 'Claim is queued for manual agent review.'
      });
    }
    items.push({ type: 'upcoming', title: 'Decision pending' });
    items.push({ type: 'upcoming', title: 'KYC Verification' });
    items.push({ type: 'upcoming', title: 'Settlement Processing' });
    items.push({ type: 'upcoming', title: 'Settled' });
  } else if (status === 'Under Review') {
    if (reviewEntries.length > 0) {
      reviewEntries.forEach(e => {
        items.push({
          type: e.title.startsWith('Assigned') ? 'completed' : 'current',
          title: e.title,
          time: formatTime(e.timestamp),
          desc: e.activityDetails
        });
      });
      const hasUnderReviewText = reviewEntries.some(e => e.stage === 'Under Review' && e.title.toLowerCase().includes('review'));
      if (!hasUnderReviewText) {
        items.push({
          type: 'current',
          title: 'Under review',
          desc: `Agent ${agentName} is verifying the uploaded files.`
        });
      }
    } else {
      if (claim.assignedTo) {
        items.push({
          type: 'completed',
          title: `Assigned to Agent ${agentName}`,
          time: formatTime(updatedAt),
          desc: 'Assigned for manual review'
        });
      }
      items.push({
        type: 'current',
        title: 'Under review',
        desc: `Agent ${agentName} is verifying the uploaded files.`
      });
    }
    items.push({ type: 'upcoming', title: 'Decision pending' });
    items.push({ type: 'upcoming', title: 'KYC Verification' });
    items.push({ type: 'upcoming', title: 'Settlement Processing' });
    items.push({ type: 'upcoming', title: 'Settled' });
  } else {
    // Approved, Rejected, Settlement Processing, Settled
    if (reviewEntries.length > 0) {
      reviewEntries.forEach(e => {
        items.push({
          type: 'completed',
          title: e.title,
          time: formatTime(e.timestamp),
          desc: e.activityDetails
        });
      });
    } else {
      if (claim.assignedTo) {
        items.push({
          type: 'completed',
          title: `Assigned to Agent ${agentName}`,
          time: formatTime(updatedAt),
          desc: 'Assigned for manual review'
        });
      }
      items.push({
        type: 'completed',
        title: 'Under review',
        time: formatTime(updatedAt),
        desc: 'Agent manual verification completed'
      });
    }

    // Stage 4: Decision (Approved or Rejected)
    if (status === 'Rejected') {
      const rejectedEntries = getDbEntries('Rejected');
      if (rejectedEntries.length > 0) {
        rejectedEntries.forEach(e => {
          items.push({
            type: 'rejected',
            title: e.title,
            time: formatTime(e.timestamp),
            desc: e.activityDetails
          });
        });
      } else {
        items.push({
          type: 'rejected',
          title: 'Claim Rejected',
          time: formatTime(updatedAt),
          desc: `Rejected by Agent ${agentName}`
        });
      }
    } else {
      const approvedEntries = getDbEntries('Approved');
      if (approvedEntries.length > 0) {
        approvedEntries.forEach(e => {
          items.push({
            type: 'completed',
            title: e.title,
            time: formatTime(e.timestamp),
            desc: e.activityDetails
          });
        });
      } else {
        items.push({
          type: 'completed',
          title: 'Claim Approved',
          time: formatTime(updatedAt),
          desc: `Approved by Agent ${agentName}`
        });
      }

      // Stage 5: KYC Verification
      const kycEntries = getDbEntries('KYC Completed');
      if (kycEntries.length > 0) {
        kycEntries.forEach(e => {
          items.push({
            type: 'completed',
            title: e.title,
            time: formatTime(e.timestamp),
            desc: e.activityDetails
          });
        });
      } else if (hasKyc) {
        items.push({
          type: 'completed',
          title: 'KYC Completed',
          time: formatTime(claim.kycDetails?.submittedAt || updatedAt),
          desc: 'Aadhar, PAN, and Bank details verified'
        });
      } else {
        items.push({
          type: 'current',
          title: 'KYC Completion Pending',
          desc: 'Please submit your Aadhaar, PAN, and Bank details to initiate settlement.'
        });
        items.push({ type: 'upcoming', title: 'Settlement Processing' });
        items.push({ type: 'upcoming', title: 'Settled' });
      }

      // If KYC completed, show Settlement stages
      if (hasKyc || status === 'Settlement Processing' || status === 'Settled') {
        // Stage 6: Settlement Processing
        const processingEntries = getDbEntries('Settlement Processing');
        if (status === 'Settlement Processing') {
          if (processingEntries.length > 0) {
            processingEntries.forEach(e => {
              items.push({
                type: 'current',
                title: e.title,
                time: formatTime(e.timestamp),
                desc: e.activityDetails
              });
            });
          } else {
            items.push({
              type: 'current',
              title: 'Settlement Processing',
              desc: 'Direct bank payout initiated. Funds will be sent in 5-7 working days.'
            });
          }
          items.push({ type: 'upcoming', title: 'Settled' });
        } else if (status === 'Settled') {
          if (processingEntries.length > 0) {
            processingEntries.forEach(e => {
              items.push({
                type: 'completed',
                title: e.title,
                time: formatTime(e.timestamp),
                desc: e.activityDetails
              });
            });
          } else {
            items.push({
              type: 'completed',
              title: 'Settlement Processing',
              time: formatTime(updatedAt),
              desc: 'Direct bank payout processed'
            });
          }

          // Stage 7: Settled
          const settledEntries = getDbEntries('Settled');
          if (settledEntries.length > 0) {
            settledEntries.forEach(e => {
              items.push({
                type: 'completed',
                title: e.title,
                time: formatTime(e.timestamp),
                desc: e.activityDetails
              });
            });
          } else {
            items.push({
              type: 'completed',
              title: 'Claim Settled',
              time: formatTime(updatedAt),
              desc: 'Direct payout processed. Funds sent to bank account.'
            });
          }
        }
      }
    }
  }

  return (
    <div className="flow-root">
      <ul className="-mb-8">
        {items.map((item, itemIdx) => (
          <li key={itemIdx}>
            <div className="relative pb-8">
              {itemIdx !== items.length - 1 ? (
                <span className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-slate-200" aria-hidden="true" />
              ) : null}
              <div className="relative flex space-x-3">
                <div>
                  {item.type === 'completed' ? (
                    <span className="h-8 w-8 rounded-full bg-emerald-50 border border-emerald-250 flex items-center justify-center text-emerald-600 font-bold text-sm shadow-sm">
                      ✓
                    </span>
                  ) : item.type === 'rejected' ? (
                    <span className="h-8 w-8 rounded-full bg-red-50 border border-red-200 flex items-center justify-center text-red-650 font-bold text-sm shadow-sm">
                      ✗
                    </span>
                  ) : item.type === 'current' ? (
                    <span className="h-8 w-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-lg animate-pulse shadow-md">
                      ●
                    </span>
                  ) : (
                    <span className="h-8 w-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-350 text-lg">
                      ○
                    </span>
                  )}
                </div>
                <div className="flex-1 min-w-0 pt-1.5 flex justify-between gap-4">
                  <div>
                    <p className={`text-sm font-bold ${
                      item.type === 'upcoming' ? 'text-slate-400' :
                      item.type === 'rejected' ? 'text-red-650' : 'text-slate-800'
                    }`}>
                      {item.title}
                    </p>
                    {item.desc && (
                      <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{item.desc}</p>
                    )}
                  </div>
                  {item.time && (
                    <div className="text-right text-xs whitespace-nowrap text-slate-400 font-semibold pt-0.5">
                      {item.time}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default function AgentDashboard() {
  const dispatch = useDispatch();
  const { user } = useSelector(s => s.auth);
  const { claims, loading, error, successMessage } = useSelector(s => s.claims);

  const [selectedClaim, setSelectedClaim] = useState(null);
  const [agentNote, setAgentNote] = useState('');
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');

  const handleOpenDocument = async (e, fileId, originalName) => {
    e.preventDefault();
    try {
      const response = await api.get(`/claims/document/${fileId}`, {
        responseType: 'blob',
      });
      const blob = new Blob([response.data], { type: response.headers['content-type'] || 'application/octet-stream' });
      const url = window.URL.createObjectURL(blob);
      const win = window.open(url, '_blank');
      if (!win) {
        const link = document.createElement('a');
        link.href = url;
        link.download = originalName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
      setTimeout(() => window.URL.revokeObjectURL(url), 5000);
    } catch (error) {
      console.error('Error opening document:', error);
      alert('Failed to load secure document. Please try again.');
    }
  };

  const [activeTab, setActiveTab] = useState('claims');
  const [inquiries, setInquiries] = useState([]);
  const [loadingInquiries, setLoadingInquiries] = useState(false);
  const [selectedInquiry, setSelectedInquiry] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [inquiryActionType, setInquiryActionType] = useState('');
  const [callingState, setCallingState] = useState('idle');
  const [socketConnected, setSocketConnected] = useState(socket.connected);
  const [newInquiryToast, setNewInquiryToast] = useState(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const activeTabRef = useRef(activeTab);
  useEffect(() => { activeTabRef.current = activeTab; }, [activeTab]);

  // Socket.io real-time listeners
  useEffect(() => {
    const onConnect = () => setSocketConnected(true);
    const onDisconnect = () => setSocketConnected(false);

    const onNewInquiry = (inquiry) => {
      setInquiries(prev => [inquiry, ...prev]);
      if (activeTabRef.current !== 'inquiries') {
        setUnreadCount(n => n + 1);
      }
      setNewInquiryToast(inquiry);
      setTimeout(() => setNewInquiryToast(null), 5000);
    };

    const onInquiryUpdated = (updated) => {
      setInquiries(prev => prev.map(inq => inq._id === updated._id ? updated : inq));
    };

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('newInquirySubmitted', onNewInquiry);
    socket.on('inquiryUpdated', onInquiryUpdated);

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('newInquirySubmitted', onNewInquiry);
      socket.off('inquiryUpdated', onInquiryUpdated);
    };
  }, []);

  const fetchInquiries = async () => {
    setLoadingInquiries(true);
    try {
      const response = await api.get('/inquiries');
      setInquiries(response.data);
    } catch (err) {
      console.error('Error fetching inquiries:', err);
    } finally {
      setLoadingInquiries(false);
    }
  };

  const handleReplyInquiry = async (inquiryId) => {
    if (!replyText.trim()) return;
    try {
      const response = await api.put(`/inquiries/${inquiryId}/reply`, { reply: replyText });
      setInquiries(prev => prev.map(inq => inq._id === inquiryId ? response.data : inq));
      setSelectedInquiry(null);
      setReplyText('');
      alert('Reply sent successfully via email!');
    } catch (err) {
      console.error('Error replying to inquiry:', err);
      alert('Failed to send reply. Please try again.');
    }
  };

  const handleResolveDirectly = async (inquiryId) => {
    try {
      const response = await api.put(`/inquiries/${inquiryId}/reply`, { reply: 'Resolved via direct agent telephone call.' });
      setInquiries(prev => prev.map(inq => inq._id === inquiryId ? response.data : inq));
      setSelectedInquiry(null);
      setCallingState('idle');
      alert('Inquiry marked as resolved!');
    } catch (err) {
      console.error('Error resolving inquiry:', err);
      alert('Failed to resolve inquiry.');
    }
  };

  useEffect(() => {
    dispatch(fetchClaims());
    fetchInquiries();
  }, [dispatch]);
  useEffect(() => {
    if (successMessage || error) {
      const t = setTimeout(() => dispatch(clearClaimMessages()), 4000);
      return () => clearTimeout(t);
    }
  }, [successMessage, error, dispatch]);

  useEffect(() => {
    if (activeTab === 'inquiries') {
      setUnreadCount(0);
      fetchInquiries();
    }
  }, [activeTab]);

  const stats = useMemo(() => [
    { title: 'Total Claims', value: claims.length, color: 'border-blue-500', bg: 'bg-blue-50', icon: FileText, iconColor: 'text-blue-600', desc: 'All submitted' },
    { title: 'Awaiting Review', value: claims.filter(c => c.status === 'Pending' || c.status === 'Under Review').length, color: 'border-amber-500', bg: 'bg-amber-50', icon: Clock, iconColor: 'text-amber-600', desc: 'Needs action' },
    { title: 'Approved', value: claims.filter(c => c.status === 'Approved').length, color: 'border-emerald-500', bg: 'bg-emerald-50', icon: CheckCircle, iconColor: 'text-emerald-600', desc: 'Settled claims' },
    { title: 'Rejected', value: claims.filter(c => c.status === 'Rejected').length, color: 'border-red-400', bg: 'bg-red-50', icon: XCircle, iconColor: 'text-red-600', desc: 'Declined claims' },
  ], [claims]);

  const filteredClaims = useMemo(() => claims.filter(c => {
    const matchFilter = filter === 'All' || c.status === filter;
    const matchSearch = !search || c.title?.toLowerCase().includes(search.toLowerCase()) || c.customer?.name?.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  }), [claims, filter, search]);

  const handleStatusUpdate = useCallback(async (claimId, newStatus) => {
    await dispatch(updateClaimStatus({ id: claimId, status: newStatus, aiNotes: agentNote })).unwrap();
    setSelectedClaim(null); setAgentNote('');
  }, [dispatch, agentNote]);

  const getRiskBadge = (ai) => {
    if (!ai) return <span className="text-slate-400 text-xs italic">Not assessed</span>;
    const color = ai.riskScore >= 50 ? 'bg-red-50 text-red-700 border-red-200'
      : ai.riskScore >= 25 ? 'bg-amber-50 text-amber-700 border-amber-200'
      : 'bg-emerald-50 text-emerald-700 border-emerald-200';
    const Icon = ai.riskScore >= 50 ? AlertTriangle : ai.riskScore >= 25 ? HelpCircle : CheckCircle;
    const iconColor = ai.riskScore >= 50 ? 'text-red-600' : ai.riskScore >= 25 ? 'text-amber-600' : 'text-emerald-600';
    return (
      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border ${color}`}>
        <Icon className={`w-3 h-3 ${iconColor}`} /> {ai.auditStatus}
      </span>
    );
  };

  const approvalRate = claims.length > 0
    ? Math.round((claims.filter(c => c.status === 'Approved').length / claims.length) * 100)
    : 0;

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Claim Toast */}
      {(successMessage || error) && (
        <div className={`fixed top-20 right-4 z-50 max-w-sm w-full px-5 py-3.5 rounded-xl shadow-lg text-sm font-semibold ${successMessage ? 'bg-emerald-600 text-white' : 'bg-red-600 text-white'}`}>
          {successMessage || error}
        </div>
      )}

      {/* Real-time New Inquiry Toast */}
      {newInquiryToast && (
        <div className="fixed top-20 right-4 z-50 max-w-sm w-full bg-white border-l-4 border-blue-600 rounded-2xl shadow-xl p-4 flex items-start gap-3 animate-pulse" style={{animation: 'slideIn 0.3s ease'}}>
          <div className="w-9 h-9 bg-blue-50 rounded-xl flex items-center justify-center shrink-0">
            <Bell className="w-4 h-4 text-blue-600" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-bold text-blue-700 uppercase tracking-wide">New Inquiry Received!</p>
            <p className="text-sm font-semibold text-slate-800 truncate mt-0.5">{newInquiryToast.name}</p>
            <p className="text-xs text-slate-500 truncate">{newInquiryToast.subject || 'General Inquiry'}</p>
          </div>
          <button onClick={() => setNewInquiryToast(null)} className="text-slate-400 hover:text-slate-600 cursor-pointer shrink-0"><X className="w-4 h-4" /></button>
        </div>
      )}

      {/* Hero Banner */}
      <div className="bg-gradient-to-br from-[#0c2d57] via-[#0f3d75] to-[#1a5c9e] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className="bg-emerald-400/20 border border-emerald-400/30 text-emerald-300 text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1.5">
                  <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse inline-block"></span>
                  Live Session · {user?.name}
                </span>
                <span className="bg-blue-400/20 border border-blue-400/30 text-blue-300 text-xs font-semibold px-3 py-1 rounded-full flex items-center gap-1.5">
                  <BadgeCheck className="w-3.5 h-3.5" /> Certified Agent
                </span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">Agent Claims Console</h1>
              <p className="text-blue-200 mt-2 text-sm sm:text-base max-w-xl">
                Review, audit, and authorize insurance claims in real-time. Every decision you make directly impacts a customer's financial security.
              </p>
            </div>

            {/* Quick Performance Metrics */}
            <div className="grid grid-cols-3 gap-3 lg:w-auto w-full">
              <div className="bg-white/10 border border-white/20 rounded-2xl px-4 py-4 text-center backdrop-blur-sm">
                <TrendingUp className="w-5 h-5 text-emerald-400 mx-auto mb-1" />
                <p className="text-2xl font-extrabold">{approvalRate}%</p>
                <p className="text-[11px] text-blue-200 font-semibold mt-0.5">Approval Rate</p>
              </div>
              <div className="bg-white/10 border border-white/20 rounded-2xl px-4 py-4 text-center backdrop-blur-sm">
                <Zap className="w-5 h-5 text-amber-400 mx-auto mb-1" />
                <p className="text-2xl font-extrabold">{claims.filter(c => c.status === 'Pending' || c.status === 'Under Review').length}</p>
                <p className="text-[11px] text-blue-200 font-semibold mt-0.5">Pending Action</p>
              </div>
              <div className="bg-white/10 border border-white/20 rounded-2xl px-4 py-4 text-center backdrop-blur-sm">
                <ShieldCheck className="w-5 h-5 text-blue-300 mx-auto mb-1" />
                <p className="text-2xl font-extrabold">{claims.length}</p>
                <p className="text-[11px] text-blue-200 font-semibold mt-0.5">Total Claims</p>
              </div>
            </div>
          </div>

          {/* Agent Guidelines Strip */}
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { icon: ShieldCheck, title: 'Verify Documents', desc: 'Cross-check all uploaded files for authenticity before approving.' },
              { icon: Brain, title: 'Trust AI Analysis', desc: 'AI risk scores help flag fraudulent patterns — always review them.' },
              { icon: Star, title: 'Be Fair & Fast', desc: 'Customers depend on timely decisions for financial stability.' },
            ].map((tip, i) => {
              const Icon = tip.icon;
              return (
                <div key={i} className="bg-white/10 border border-white/15 rounded-xl p-4 flex items-start gap-3 backdrop-blur-sm">
                  <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white">{tip.title}</p>
                    <p className="text-[11px] text-blue-200 mt-0.5 leading-relaxed">{tip.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-200 mb-8 gap-6 items-center">
          <button
            onClick={() => setActiveTab('claims')}
            className={`pb-4 px-1 text-sm font-bold border-b-2 transition-all cursor-pointer ${activeTab === 'claims' ? 'border-[#0c2d57] text-[#0c2d57]' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
          >
            Active Claims ({claims.length})
          </button>
          <button
            onClick={() => setActiveTab('inquiries')}
            className={`pb-4 px-1 text-sm font-bold border-b-2 transition-all cursor-pointer relative ${activeTab === 'inquiries' ? 'border-[#0c2d57] text-[#0c2d57]' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
          >
            Customer Inquiries ({inquiries.filter(i => i.status === 'Pending').length})
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-3 w-5 h-5 bg-red-500 text-white text-[10px] font-extrabold rounded-full flex items-center justify-center animate-bounce">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('insurance')}
            className={`pb-4 px-1 text-sm font-bold border-b-2 transition-all cursor-pointer ${activeTab === 'insurance' ? 'border-[#0c2d57] text-[#0c2d57]' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
          >
            Manage Insurance
          </button>
          {/* Live Socket Status */}
          <div className={`ml-auto mb-4 flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full border ${
            socketConnected ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-slate-100 text-slate-500 border-slate-200'
          }`}>
            {socketConnected ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
            {socketConnected ? 'Live' : 'Offline'}
            {socketConnected && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse inline-block" />}
          </div>
        </div>

        {activeTab === 'claims' && (
          <>
            {/* Stats Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {stats.map((s, i) => {
            const Icon = s.icon;
            return (
              <div key={i} className={`bg-white p-5 rounded-2xl shadow-sm border border-slate-100 border-l-4 ${s.color} flex items-center gap-4`}>
                <div className={`w-11 h-11 ${s.bg} rounded-xl flex items-center justify-center shrink-0`}>
                  <Icon className={`w-5 h-5 ${s.iconColor}`} />
                </div>
                <div>
                  <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">{s.title}</p>
                  <p className="text-2xl font-extrabold text-slate-800 leading-tight">{loading ? '—' : s.value}</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">{s.desc}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Filter & Search Bar */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-4 mb-6 flex flex-col sm:flex-row gap-3 items-start sm:items-center">
          <div className="flex gap-2 flex-wrap">
            {['All', 'Pending', 'Under Review', 'Approved', 'Settlement Processing', 'Settled', 'Rejected'].map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${filter === f ? 'bg-[#0c2d57] text-white border-[#0c2d57]' : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-slate-300'}`}
              >{f}</button>
            ))}
          </div>
          <div className="relative sm:ml-auto w-full sm:w-64 flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search title or customer..." className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl text-sm outline-none focus:border-[#0c2d57] transition-colors bg-white" />
            </div>
            <button onClick={() => dispatch(fetchClaims())} className="bg-slate-50 border border-slate-200 text-slate-600 px-3 py-2 rounded-xl text-xs font-semibold hover:bg-slate-100 transition-all flex items-center gap-1 cursor-pointer shrink-0">
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Claims Table */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="font-bold text-[#0c2d57] text-sm">
              {filter === 'All' ? 'All Claims' : `${filter} Claims`}
              <span className="ml-2 text-xs font-semibold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">{filteredClaims.length}</span>
            </h2>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="w-8 h-8 border-4 border-[#0c2d57] border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : filteredClaims.length === 0 ? (
            <div className="text-center py-20 text-slate-400">
              <FolderOpen className="w-12 h-12 mx-auto text-slate-300 mb-3" />
              <p className="font-semibold text-slate-600">No claims found.</p>
              <p className="text-sm mt-1">Try changing the filter or search term.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-400 text-xs font-semibold uppercase bg-slate-50/50">
                    <th className="py-3 px-6">Type</th>
                    <th className="py-3 px-4">Title / Customer</th>
                    <th className="py-3 px-4">Amount</th>
                    <th className="py-3 px-4">AI Assessment</th>
                    <th className="py-3 px-4">Documents</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-6 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {filteredClaims.map(claim => {
                    const InsuranceIcon = INSURANCE_ICONS[claim.insuranceType] || FileText;
                    return (
                      <tr key={claim._id} className="hover:bg-slate-50/60 transition-colors group">
                        <td className="py-4 px-6">
                          <div className="w-9 h-9 bg-slate-50 border border-slate-100 rounded-lg flex items-center justify-center group-hover:border-blue-200 transition-colors">
                            <InsuranceIcon className="w-4 h-4 text-slate-500" />
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <p className="font-semibold text-slate-800 truncate max-w-[180px]">{claim.title}</p>
                          <p className="text-xs text-slate-400 mt-0.5">{claim.customer?.name || 'Unknown'} · {claim.customer?.email}</p>
                        </td>
                        <td className="py-4 px-4 font-bold text-slate-700">₹{claim.claimAmount?.toLocaleString('en-IN')}</td>
                        <td className="py-4 px-4">{getRiskBadge(claim.aiAnalysis)}</td>
                        <td className="py-4 px-4">
                          <div className="flex flex-col gap-1">
                            {claim.documents?.length > 0 ? claim.documents.slice(0, 2).map((doc, i) => (
                              <button key={i} onClick={(e) => handleOpenDocument(e, doc.fileId, doc.originalName)}
                                className="text-xs text-[#0c2d57] hover:underline font-semibold flex items-center gap-1 truncate max-w-[130px] bg-transparent border-0 p-0 cursor-pointer text-left">
                                <Paperclip className="w-3 h-3 shrink-0" /> {doc.originalName}
                              </button>
                            )) : <span className="text-slate-400 text-xs">No files</span>}
                            {claim.documents?.length > 2 && <span className="text-[10px] text-slate-400">+{claim.documents.length - 2} more</span>}
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-bold border ${STATUS_STYLES[claim.status] || ''}`}>{claim.status}</span>
                        </td>
                        <td className="py-4 px-6 text-right">
                          <button
                            onClick={() => { setSelectedClaim(claim); setAgentNote(claim.aiAnalysis?.agentNotes || ''); }}
                            className="text-xs font-semibold bg-[#0c2d57] text-white px-4 py-2 rounded-xl hover:bg-[#0c2d57]/90 shadow-sm transition-all cursor-pointer flex items-center gap-1.5 inline-flex ml-auto"
                          >
                            Review <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
          </>
        )}

        {activeTab === 'inquiries' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
              <div>
                <h2 className="text-xl font-extrabold text-[#0c2d57] flex items-center gap-2">
                  <Mail className="w-5 h-5 text-blue-600" /> Customer Support Tickets & Inquiries
                </h2>
                <p className="text-xs text-slate-500 mt-1">Review questions, resolve claims inquiries, and reply to customers instantly.</p>
              </div>
              <button 
                onClick={fetchInquiries} 
                className="bg-slate-50 border border-slate-200 text-slate-600 px-4 py-2 rounded-xl text-xs font-semibold hover:bg-slate-100 transition-all flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingInquiries ? 'animate-spin' : ''}`} /> Refresh Tickets
              </button>
            </div>

            {loadingInquiries ? (
              <div className="text-center py-20 bg-white rounded-3xl border border-slate-100 shadow-sm">
                <RefreshCw className="w-8 h-8 text-blue-500 animate-spin mx-auto mb-3" />
                <p className="text-sm font-semibold text-slate-500">Loading support tickets...</p>
              </div>
            ) : inquiries.length === 0 ? (
              <div className="text-center py-20 bg-white rounded-3xl border border-slate-100 shadow-sm">
                <Mail className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <p className="text-sm font-bold text-slate-600">No Inquiries Found</p>
                <p className="text-xs text-slate-400 mt-1">Customers have not submitted any inquiries through the contact form yet.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {inquiries.map((inq) => (
                  <div key={inq._id} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 flex flex-col justify-between hover:shadow-md transition-shadow relative overflow-hidden">
                    {/* Status Badge */}
                    <div className="absolute top-4 right-4">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold border ${inq.status === 'Resolved' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-700 border-amber-200'}`}>
                        {inq.status === 'Resolved' ? <CheckCircle className="w-3 h-3 text-emerald-600" /> : <Clock className="w-3 h-3 text-amber-600" />} {inq.status}
                      </span>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wide bg-blue-50 px-2 py-0.5 rounded border border-blue-100">{inq.subject}</span>
                        <h3 className="font-extrabold text-slate-800 text-base mt-2">{inq.name}</h3>
                        <p className="text-xs text-slate-400">{inq.email} · {new Date(inq.createdAt).toLocaleString('en-IN')}</p>
                      </div>

                      <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-100">
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Customer Query:</p>
                        <p className="text-sm text-slate-600 leading-relaxed italic">"{inq.message}"</p>
                      </div>

                      {inq.status === 'Resolved' && (
                        <div className="bg-emerald-50/50 rounded-xl p-3.5 border border-emerald-100">
                          <p className="text-xs font-bold text-emerald-700 uppercase tracking-wider mb-1 flex items-center gap-1">
                            <CheckCircle className="w-3.5 h-3.5" /> Agent Response (Resolved by {inq.repliedBy?.name || 'Agent'}):
                          </p>
                          <p className="text-sm text-slate-700 leading-relaxed font-medium">"{inq.reply}"</p>
                        </div>
                      )}
                    </div>

                    {inq.status === 'Pending' && (
                      <div className="mt-5 pt-4 border-t border-slate-50 flex flex-wrap gap-2">
                        <button
                          onClick={() => { setSelectedInquiry(inq); setInquiryActionType('reply'); setReplyText(''); }}
                          className="bg-[#0c2d57] text-white font-bold px-4 py-2 rounded-xl text-xs hover:bg-[#0c2d57]/90 transition-all cursor-pointer flex items-center gap-1"
                        >
                          <Send className="w-3.5 h-3.5" /> Send Reply
                        </button>
                        <button
                          onClick={() => { setSelectedInquiry(inq); setInquiryActionType('call'); setCallingState('idle'); }}
                          className="bg-emerald-600 text-white font-bold px-4 py-2 rounded-xl text-xs hover:bg-emerald-700 transition-all cursor-pointer flex items-center gap-1"
                        >
                          <PhoneCall className="w-3.5 h-3.5" /> Outbound Call
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'insurance' && (
          <InsuranceManager />
        )}
      </div>

      {/* Support Inquiry Response Modal */}
      {selectedInquiry && inquiryActionType === 'reply' && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-lg shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="bg-[#0c2d57] p-5 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Mail className="w-5 h-5" />
                <div>
                  <h3 className="font-bold text-sm">Send Email Response</h3>
                  <p className="text-xs text-blue-200">To: {selectedInquiry.name} ({selectedInquiry.email})</p>
                </div>
              </div>
              <button onClick={() => setSelectedInquiry(null)} className="text-white/70 hover:text-white cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            
            <div className="p-6 space-y-4 overflow-y-auto">
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Ticket Subject:</p>
                <p className="text-sm text-slate-700 font-semibold">{selectedInquiry.subject}</p>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-3 mb-1">Customer Query:</p>
                <p className="text-sm text-slate-600 italic">"{selectedInquiry.message}"</p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Write Reply *</label>
                <textarea
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  rows="4"
                  placeholder="Type your official support response here. It will be recorded and emailed to the customer..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-sm focus:bg-white focus:ring-1 focus:ring-[#0c2d57] outline-none transition-all resize-none"
                  required
                />
              </div>
            </div>

            <div className="p-5 border-t border-slate-100 bg-white flex gap-3 justify-end">
              <button onClick={() => setSelectedInquiry(null)} className="px-4 py-2 text-xs font-bold text-slate-600 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer">
                Cancel
              </button>
              <button
                onClick={() => handleReplyInquiry(selectedInquiry._id)}
                disabled={!replyText.trim()}
                className="px-5 py-2 text-xs font-bold bg-[#0c2d57] text-white rounded-xl hover:bg-[#0c2d57]/90 transition-all shadow-sm cursor-pointer disabled:opacity-50"
              >
                Send Reply via Email
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Simulated Outbound Call Modal */}
      {selectedInquiry && inquiryActionType === 'call' && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-md shadow-xl overflow-hidden flex flex-col text-center p-8 space-y-6">
            <div className="mx-auto w-16 h-16 rounded-full bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600">
              <PhoneCall className={`w-8 h-8 ${callingState === 'dialing' ? 'animate-bounce' : callingState === 'connected' ? 'animate-pulse' : ''}`} />
            </div>

            <div className="space-y-1">
              <h3 className="font-extrabold text-slate-800 text-lg">Outbound Phone Operator</h3>
              <p className="text-xs text-slate-400">Connecting support line to {selectedInquiry.name}</p>
              <p className="text-sm font-extrabold text-slate-700 tracking-wider mt-1">{selectedInquiry.email}</p>
            </div>

            {/* Calling states display */}
            {callingState === 'idle' && (
              <div className="space-y-4">
                <p className="text-xs text-slate-500 px-4 leading-relaxed">
                  Call the customer directly to resolve this inquiry. Standard cellular rates apply. You can mark this ticket as resolved once the call completes.
                </p>
                <button
                  onClick={() => {
                    setCallingState('dialing');
                    setTimeout(() => {
                      setCallingState('connected');
                    }, 2500);
                  }}
                  className="w-full bg-emerald-600 text-white font-bold py-3 rounded-xl text-sm hover:bg-emerald-700 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <PhoneCall className="w-4 h-4" /> Start Simulated Call
                </button>
                <button
                  onClick={() => setSelectedInquiry(null)}
                  className="w-full bg-slate-50 text-slate-600 font-bold py-3 rounded-xl text-sm hover:bg-slate-100 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )}

            {callingState === 'dialing' && (
              <div className="space-y-3">
                <p className="text-xs text-amber-600 font-bold animate-pulse">Dialing outbound server...</p>
                <div className="flex justify-center gap-1.5 items-center py-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-ping"></span>
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-ping delay-75"></span>
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-ping delay-150"></span>
                </div>
                <button
                  onClick={() => setCallingState('idle')}
                  className="w-full bg-red-600 text-white font-bold py-3 rounded-xl text-sm hover:bg-red-700 transition-all cursor-pointer"
                >
                  Cancel Call
                </button>
              </div>
            )}

            {callingState === 'connected' && (
              <div className="space-y-4">
                <p className="text-xs text-emerald-600 font-bold animate-pulse flex items-center justify-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span> Live Call Connected (0:45)
                </p>
                <p className="text-xs text-slate-500 px-2 leading-relaxed">
                  Customer query: "{selectedInquiry.message}"
                </p>
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <button
                    onClick={() => {
                      setCallingState('ended');
                    }}
                    className="bg-slate-100 text-slate-600 font-semibold py-2.5 rounded-xl text-xs hover:bg-slate-200 transition-all cursor-pointer"
                  >
                    Hang Up
                  </button>
                  <button
                    onClick={() => handleResolveDirectly(selectedInquiry._id)}
                    className="bg-emerald-600 text-white font-bold py-2.5 rounded-xl text-xs hover:bg-emerald-700 transition-all cursor-pointer"
                  >
                    Resolve Ticket
                  </button>
                </div>
              </div>
            )}

            {callingState === 'ended' && (
              <div className="space-y-3">
                <p className="text-xs text-slate-600 font-bold">Call session terminated.</p>
                <div className="flex flex-col gap-2 pt-2">
                  <button
                    onClick={() => handleResolveDirectly(selectedInquiry._id)}
                    className="w-full bg-[#0c2d57] text-white font-bold py-3 rounded-xl text-sm hover:bg-[#0c2d57]/90 transition-all cursor-pointer"
                  >
                    Mark Inquiry Resolved
                  </button>
                  <button
                    onClick={() => setSelectedInquiry(null)}
                    className="w-full bg-slate-50 text-slate-600 font-semibold py-3 rounded-xl text-sm hover:bg-slate-100 transition-all cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Review Modal */}
      {selectedClaim && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="bg-gradient-to-r from-[#0c2d57] to-[#1e5799] p-5 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-white/20 rounded-lg flex items-center justify-center">
                  {React.createElement(INSURANCE_ICONS[selectedClaim.insuranceType] || FileText, { className: 'w-5 h-5 text-white' })}
                </div>
                <div>
                  <h2 className="text-white font-bold text-lg">Review Claim</h2>
                  <p className="text-blue-200 text-xs">{selectedClaim.insuranceType} Insurance · ₹{selectedClaim.claimAmount?.toLocaleString('en-IN')}</p>
                </div>
              </div>
              <button onClick={() => setSelectedClaim(null)} className="text-white/70 hover:text-white cursor-pointer"><X className="w-5 h-5" /></button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-5">
              {/* Claim Info */}
              <div className="bg-slate-50 rounded-xl p-4 space-y-2 border border-slate-100">
                <p className="font-bold text-slate-800">{selectedClaim.title}</p>
                <p className="text-sm text-slate-600 leading-relaxed">{selectedClaim.description}</p>
                <p className="text-xs text-slate-400">Filed by: <span className="font-semibold text-slate-600">{selectedClaim.customer?.name}</span> ({selectedClaim.customer?.email})</p>
              </div>

              {/* AI Analysis */}
              {selectedClaim.aiAnalysis && (
                <div className="bg-blue-50 rounded-xl p-4 border border-blue-100">
                  <p className="text-xs font-bold text-[#0c2d57] uppercase tracking-wide mb-3 flex items-center gap-1.5">
                    <Brain className="w-3.5 h-3.5 text-blue-600 animate-pulse" /> AI Audit Report
                  </p>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div className="bg-white rounded-lg p-3 border border-blue-100">
                      <p className="text-xs text-blue-400 font-semibold mb-1">Risk Score</p>
                      <p className="font-extrabold text-slate-700 text-lg">{selectedClaim.aiAnalysis.riskScore}<span className="text-sm text-slate-400 font-normal">/100</span></p>
                    </div>
                    <div className="bg-white rounded-lg p-3 border border-blue-100">
                      <p className="text-xs text-blue-400 font-semibold mb-1">Assessment</p>
                      <p className="font-bold text-slate-700">{selectedClaim.aiAnalysis.auditStatus}</p>
                    </div>
                    <div className="col-span-2 bg-white rounded-lg p-3 border border-blue-100">
                      <p className="text-xs text-blue-400 font-semibold mb-1">AI Recommendation</p>
                      <p className="font-semibold text-slate-700 text-sm">{selectedClaim.aiAnalysis.aiRecommendation}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Documents */}
              {selectedClaim.documents?.length > 0 && (
                <div>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-2 flex items-center gap-1.5">
                    <Paperclip className="w-3.5 h-3.5" /> Uploaded Documents ({selectedClaim.documents.length})
                  </p>
                  <div className="space-y-2">
                    {selectedClaim.documents.map((doc, i) => (
                      <button key={i} onClick={(e) => handleOpenDocument(e, doc.fileId, doc.originalName)}
                        className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 hover:bg-blue-50 hover:border-blue-200 transition-all cursor-pointer w-full text-left">
                        <FileText className="w-4 h-4 text-slate-400" />
                        <span className="text-sm font-semibold text-slate-700 flex-1 truncate">{doc.originalName}</span>
                        <span className="text-xs text-[#0c2d57] font-bold flex items-center gap-0.5 shrink-0">
                          <Download className="w-3.5 h-3.5" /> View
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Status Progress */}
              <div className="border-t border-slate-100 pt-4">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-3">Claim Status Timeline</p>
                {renderStepper(selectedClaim)}
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 mt-6">Detailed Activity History</p>
                <div className="max-h-60 overflow-y-auto pr-1">
                  {renderTimeline(selectedClaim)}
                </div>
              </div>

              {/* Agent Note */}
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">Agent Notes (optional)</label>
                <textarea value={agentNote} onChange={e => setAgentNote(e.target.value)} rows={2} placeholder="Add a note about your decision..." className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-[#0c2d57] resize-none transition-colors bg-white" />
              </div>
            </div>

            {/* Decision Buttons — sticky footer */}
            <div className="p-5 border-t border-slate-100 bg-white grid grid-cols-3 gap-3 shrink-0">
              {selectedClaim.status === 'Settlement Processing' ? (
                <>
                  <button onClick={() => handleStatusUpdate(selectedClaim._id, 'Under Review')} className="px-3 py-2.5 text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200 rounded-xl hover:bg-amber-100 transition-all cursor-pointer flex items-center justify-center gap-1">
                    <Search className="w-3.5 h-3.5" /> Under Review
                  </button>
                  <button onClick={() => handleStatusUpdate(selectedClaim._id, 'Settled')} className="px-3 py-2.5 text-xs font-bold bg-purple-600 text-white rounded-xl hover:bg-purple-700 transition-all shadow-sm cursor-pointer flex items-center justify-center gap-1">
                    <CheckCircle className="w-3.5 h-3.5" /> Settle Claim
                  </button>
                  <button onClick={() => handleStatusUpdate(selectedClaim._id, 'Rejected')} className="px-3 py-2.5 text-xs font-bold bg-red-600 text-white rounded-xl hover:bg-red-700 transition-all shadow-sm cursor-pointer flex items-center justify-center gap-1">
                    <XCircle className="w-3.5 h-3.5" /> Reject
                  </button>
                </>
              ) : selectedClaim.status === 'Settled' || selectedClaim.status === 'Rejected' ? (
                <div className="col-span-3 text-center py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-500 font-bold text-sm">
                  This claim has been finalized ({selectedClaim.status})
                </div>
              ) : (
                <>
                  <button onClick={() => handleStatusUpdate(selectedClaim._id, 'Under Review')} className={`px-3 py-2.5 text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200 rounded-xl hover:bg-amber-100 transition-all cursor-pointer flex items-center justify-center gap-1 ${selectedClaim.status === 'Under Review' ? 'opacity-50 cursor-not-allowed' : ''}`} disabled={selectedClaim.status === 'Under Review'}>
                    <Search className="w-3.5 h-3.5" /> Under Review
                  </button>
                  <button onClick={() => handleStatusUpdate(selectedClaim._id, 'Approved')} className={`px-3 py-2.5 text-xs font-bold bg-[#0c2d57] text-white rounded-xl hover:bg-[#0c2d57]/90 transition-all shadow-sm cursor-pointer flex items-center justify-center gap-1 ${selectedClaim.status === 'Approved' ? 'opacity-50 cursor-not-allowed' : ''}`} disabled={selectedClaim.status === 'Approved'}>
                    <CheckCircle className="w-3.5 h-3.5" /> Approve
                  </button>
                  <button onClick={() => handleStatusUpdate(selectedClaim._id, 'Rejected')} className="px-3 py-2.5 text-xs font-bold bg-red-600 text-white rounded-xl hover:bg-red-700 transition-all shadow-sm cursor-pointer flex items-center justify-center gap-1">
                    <XCircle className="w-3.5 h-3.5" /> Reject
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
