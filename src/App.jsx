import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  Bug, 
  Code, 
  Plus, 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  LogOut, 
  Check, 
  RotateCcw, 
  X, 
  Eye
} from 'lucide-react';

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  const [bugs, setBugs] = useState([]);
  const [activeTab, setActiveTab] = useState('all');
  
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [isFixModalOpen, setIsFixModalOpen] = useState(false);
  const [selectedBug, setSelectedBug] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);

  const [newBug, setNewBug] = useState({
    title: '',
    area: 'Auth / Security API',
    severity: 'Medium',
    description: '',
    reproSteps: '',
    qaScreenshot: ''
  });

  const [fixForm, setFixForm] = useState({
    devNotes: '',
    devFixScreenshot: ''
  });

  const [reopenNotes, setReopenNotes] = useState('');

  const fetchBugs = async () => {
    try {
      const res = await fetch('/api/bugs');
      const data = await res.json();
      setBugs(data);
    } catch (err) {
      console.error('Failed to fetch database records', err);
    }
  };

  useEffect(() => {
    if (currentUser) {
      fetchBugs();
    }
  }, [currentUser]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');

    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, password: loginPassword })
      });
      const data = await res.json();

      if (data.success) {
        setCurrentUser(data.user);
      } else {
        setLoginError(data.message || 'Invalid email or password.');
      }
    } catch (err) {
      setLoginError('Cannot connect to database backend.');
    }
  };

  const handleReportBug = async (e) => {
    e.preventDefault();
    try {
      await fetch('/api/bugs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...newBug,
          reportedBy: currentUser.name
        })
      });
      setIsReportModalOpen(false);
      setNewBug({
        title: '',
        area: 'Auth / Security API',
        severity: 'Medium',
        description: '',
        reproSteps: '',
        qaScreenshot: ''
      });
      fetchBugs();
    } catch (err) {
      console.error('Failed to save bug to database', err);
    }
  };

  const handleDevSubmitFix = async (e) => {
    e.preventDefault();
    try {
      await fetch(`/api/bugs/${selectedBug.id}/fix`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(fixForm)
      });
      setIsFixModalOpen(false);
      setSelectedBug(null);
      setFixForm({ devNotes: '', devFixScreenshot: '' });
      fetchBugs();
    } catch (err) {
      console.error('Failed to save fix to database', err);
    }
  };

  const handleQAApprove = async (bugId) => {
    try {
      await fetch(`/api/bugs/${bugId}/approve`, { method: 'PUT' });
      fetchBugs();
    } catch (err) {
      console.error('Failed to update status', err);
    }
  };

  const handleQAReopen = async (bugId) => {
    if (!reopenNotes.trim()) return;
    try {
      await fetch(`/api/bugs/${bugId}/reopen`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ qaReopenNotes: reopenNotes })
      });
      setReopenNotes('');
      fetchBugs();
    } catch (err) {
      console.error('Failed to reopen bug', err);
    }
  };

  const handleFileUpload = (e, callback) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        callback(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-teal-950 flex items-center justify-center p-4 font-poppins">
        <div className="w-full max-w-md bg-teal-900/90 border border-teal-700/50 rounded-2xl p-8 shadow-2xl backdrop-blur-sm">
          <div className="flex flex-col items-center mb-8 text-center">
            <div className="h-16 w-16 rounded-2xl bg-teal-500/20 text-teal-300 flex items-center justify-center mb-4 border border-teal-400/30 shadow-inner">
              <ShieldCheck className="h-9 w-9 text-teal-300" />
            </div>
            <h1 className="text-2xl font-bold text-white tracking-tight">DevTrack Platform</h1>
            <p className="text-teal-200/70 text-sm mt-1"></p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-teal-100 mb-2">
                Work Email Address
              </label>
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="name@company.com"
                className="w-full bg-teal-950/80 border border-teal-700 text-white rounded-xl px-4 py-3 placeholder-teal-600 focus:outline-none focus:border-white focus:ring-2 focus:ring-teal-400/50 transition"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-teal-100 mb-2">
                Password
              </label>
              <input
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-teal-950/80 border border-teal-700 text-white rounded-xl px-4 py-3 placeholder-teal-600 focus:outline-none focus:border-white focus:ring-2 focus:ring-teal-400/50 transition"
              />
            </div>

            {loginError && (
              <div className="p-3 rounded-xl bg-red-950/60 border border-red-700/60 text-red-200 text-xs flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full bg-teal-500 hover:bg-teal-400 text-teal-950 font-bold py-3.5 rounded-xl transition duration-200 shadow-lg shadow-teal-500/25 active:scale-[0.99]"
            >
              Sign in to workspace
            </button>
          </form>
        </div>
      </div>
    );
  }

  const getFilteredBugs = () => {
    let list = [...bugs];
    if (currentUser.role === 'developer') {
      if (activeTab === 'assigned') list = list.filter(b => b.status === 'Open' || b.status === 'Reopened');
      if (activeTab === 'pending') list = list.filter(b => b.status === 'Fix Pending');
      if (activeTab === 'resolved') list = list.filter(b => b.status === 'Resolved');
    } else if (currentUser.role === 'tester') {
      if (activeTab === 'needs_verification') list = list.filter(b => b.status === 'Fix Pending');
      if (activeTab === 'open') list = list.filter(b => b.status === 'Open' || b.status === 'Reopened');
      if (activeTab === 'closed') list = list.filter(b => b.status === 'Resolved');
    }
    return list;
  };

  const filteredBugs = getFilteredBugs();

  return (
    <div className="min-h-screen bg-teal-950 text-white flex flex-col font-poppins">
      <header className="h-16 border-b border-teal-800/60 bg-teal-900 px-6 flex items-center justify-between sticky top-0 z-30 shadow-md">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-teal-500/20 text-teal-300 flex items-center justify-center border border-teal-400/30">
            <ShieldCheck className="h-6 w-6 text-teal-300" />
          </div>
          <div>
            <h1 className="font-bold text-white text-base tracking-wide">Dev-QA Track Workspace</h1>
            <span className="text-xs text-teal-300/70">Database Powered Edition</span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3 bg-teal-950/80 px-3.5 py-1.5 rounded-xl border border-teal-700/50">
            <div className="h-8 w-8 rounded-full bg-teal-500 text-teal-950 font-bold text-xs flex items-center justify-center">
              {currentUser.name.charAt(0)}
            </div>
            <div className="text-left">
              <div className="text-xs font-semibold text-white">{currentUser.name}</div>
              <div className="text-[10px] text-teal-300 font-medium uppercase tracking-wider">
                {currentUser.role === 'manager' && 'Project Manager'}
                {currentUser.role === 'developer' && 'Software Engineer'}
                {currentUser.role === 'tester' && 'QA Test Engineer'}
              </div>
            </div>
          </div>

          <button 
            onClick={() => setCurrentUser(null)}
            className="p-2 text-teal-200 hover:text-white hover:bg-teal-800/60 rounded-xl transition"
            title="Log Out"
          >
            <LogOut className="h-5 w-5" />
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
              {currentUser.role === 'manager' && 'Manager Workspace & Database Audit'}
              {currentUser.role === 'developer' && 'Developer Resolution Pipeline'}
              {currentUser.role === 'tester' && 'QA Bug Reporting & Verification Dashboard'}
            </h2>
            <p className="text-xs text-teal-200/70 mt-1">
              All data read and stored live in SQLite Database tables.
            </p>
          </div>

          {currentUser.role === 'tester' && (
            <button
              onClick={() => setIsReportModalOpen(true)}
              className="bg-white hover:bg-teal-50 text-teal-950 font-bold text-xs px-5 py-3 rounded-xl flex items-center gap-2 shadow-lg shadow-teal-900/40 transition shrink-0 active:scale-95"
            >
              <Plus className="h-4 w-4 text-teal-900" />
              Report New Bug
            </button>
          )}
        </div>

        {currentUser.role === 'manager' && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <div className="bg-teal-900/60 border border-teal-700/50 p-5 rounded-2xl shadow-lg">
              <div className="text-xs text-teal-200/80 font-medium">Total Work Items</div>
              <div className="text-3xl font-bold text-white mt-1">{bugs.length}</div>
            </div>
            <div className="bg-teal-900/60 border border-amber-500/40 p-5 rounded-2xl shadow-lg">
              <div className="text-xs text-amber-300 font-medium">Open / Active Issues</div>
              <div className="text-3xl font-bold text-amber-200 mt-1">
                {bugs.filter(b => b.status === 'Open' || b.status === 'Reopened').length}
              </div>
            </div>
            <div className="bg-teal-900/60 border border-teal-400/40 p-5 rounded-2xl shadow-lg">
              <div className="text-xs text-teal-300 font-medium">Pending QA Review</div>
              <div className="text-3xl font-bold text-teal-200 mt-1">
                {bugs.filter(b => b.status === 'Fix Pending').length}
              </div>
            </div>
            <div className="bg-teal-900/60 border border-emerald-500/40 p-5 rounded-2xl shadow-lg">
              <div className="text-xs text-emerald-300 font-medium">Resolved & Closed</div>
              <div className="text-3xl font-bold text-emerald-200 mt-1">
                {bugs.filter(b => b.status === 'Resolved').length}
              </div>
            </div>
          </div>
        )}

        <div className="flex items-center gap-2 border-b border-teal-800/80 pb-3 mb-6 overflow-x-auto">
          <button 
            onClick={() => setActiveTab('all')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${activeTab === 'all' ? 'bg-white text-teal-950 font-bold shadow' : 'text-teal-200 hover:bg-teal-900/60'}`}
          >
            All Issues ({bugs.length})
          </button>
          
          {currentUser.role === 'developer' && (
            <>
              <button 
                onClick={() => setActiveTab('assigned')}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${activeTab === 'assigned' ? 'bg-white text-teal-950 font-bold shadow' : 'text-teal-200 hover:bg-teal-900/60'}`}
              >
                Needs Fix ({bugs.filter(b => b.status === 'Open' || b.status === 'Reopened').length})
              </button>
              <button 
                onClick={() => setActiveTab('pending')}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${activeTab === 'pending' ? 'bg-white text-teal-950 font-bold shadow' : 'text-teal-200 hover:bg-teal-900/60'}`}
              >
                Fix Pending Verification ({bugs.filter(b => b.status === 'Fix Pending').length})
              </button>
            </>
          )}

          {currentUser.role === 'tester' && (
            <>
              <button 
                onClick={() => setActiveTab('needs_verification')}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${activeTab === 'needs_verification' ? 'bg-teal-400 text-teal-950 font-bold shadow' : 'text-teal-200 hover:bg-teal-900/60'}`}
              >
                Ready for QA Verification ({bugs.filter(b => b.status === 'Fix Pending').length})
              </button>
              <button 
                onClick={() => setActiveTab('open')}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${activeTab === 'open' ? 'bg-white text-teal-950 font-bold shadow' : 'text-teal-200 hover:bg-teal-900/60'}`}
              >
                Open Bugs ({bugs.filter(b => b.status === 'Open' || b.status === 'Reopened').length})
              </button>
            </>
          )}
        </div>

        <div className="space-y-4">
          {filteredBugs.length === 0 ? (
            <div className="text-center py-16 bg-teal-900/40 rounded-2xl border border-teal-800/60">
              <CheckCircle2 className="h-12 w-12 text-teal-400/60 mx-auto mb-3" />
              <p className="text-teal-200 text-sm font-medium">No bug tickets found in database.</p>
            </div>
          ) : (
            filteredBugs.map(bug => (
              <div 
                key={bug.id}
                className="bg-teal-900/80 border border-teal-700/60 hover:border-teal-400/60 rounded-2xl p-6 transition shadow-xl"
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                  <div className="flex-1 space-y-3">
                    <div className="flex items-center gap-3 flex-wrap">
                      <span className="text-xs font-mono font-bold text-teal-950 bg-teal-300 px-2.5 py-0.5 rounded-md shadow-sm">
                        {bug.id}
                      </span>
                      
                      {bug.status === 'Open' && (
                        <span className="text-xs bg-amber-500/20 text-amber-200 border border-amber-400/40 px-3 py-0.5 rounded-full font-medium flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" /> Open
                        </span>
                      )}
                      {bug.status === 'Fix Pending' && (
                        <span className="text-xs bg-teal-400/20 text-teal-200 border border-teal-400/40 px-3 py-0.5 rounded-full font-medium flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" /> Fix Pending Verification
                        </span>
                      )}
                      {bug.status === 'Resolved' && (
                        <span className="text-xs bg-emerald-500/20 text-emerald-200 border border-emerald-400/40 px-3 py-0.5 rounded-full font-medium flex items-center gap-1">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Resolved & Closed
                        </span>
                      )}
                      {bug.status === 'Reopened' && (
                        <span className="text-xs bg-rose-500/20 text-rose-200 border border-rose-400/40 px-3 py-0.5 rounded-full font-medium flex items-center gap-1">
                          <RotateCcw className="h-3.5 w-3.5" /> Reopened by QA
                        </span>
                      )}

                      <span className="text-xs bg-teal-950/80 text-teal-200 border border-teal-800 px-3 py-0.5 rounded-md font-medium">
                        Area: {bug.area}
                      </span>
                      
                      <span className={`text-xs px-2.5 py-0.5 rounded-md font-bold ${
                        bug.severity === 'Critical' ? 'text-red-200 bg-red-950/80 border border-red-600/50' :
                        bug.severity === 'High' ? 'text-amber-200 bg-amber-950/80 border border-amber-600/50' :
                        'text-teal-100 bg-teal-800/80 border border-teal-600/50'
                      }`}>
                        {bug.severity}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-white">{bug.title}</h3>
                    <p className="text-xs text-teal-100/80 leading-relaxed">{bug.description}</p>
                    
                    {bug.reproSteps && (
                      <div className="bg-teal-950/90 p-3.5 rounded-xl text-xs font-mono text-teal-200/90 border border-teal-800/80 mt-2">
                        <span className="text-teal-400 font-semibold block mb-1 uppercase tracking-wider text-[10px]">Steps to Reproduce:</span>
                        {bug.reproSteps}
                      </div>
                    )}

                    {bug.devNotes && (
                      <div className="bg-teal-950/90 border border-teal-500/30 p-3.5 rounded-xl text-xs text-white mt-2">
                        <span className="text-teal-300 font-bold block mb-1">Developer Solution Notes:</span>
                        {bug.devNotes}
                      </div>
                    )}

                    {bug.qaReopenNotes && (
                      <div className="bg-rose-950/60 border border-rose-700/50 p-3.5 rounded-xl text-xs text-rose-100 mt-2">
                        <span className="text-rose-300 font-bold block mb-1">QA Reopen Reason:</span>
                        {bug.qaReopenNotes}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 border-t lg:border-t-0 border-teal-800/80 pt-4 lg:pt-0">
                    <div className="flex items-center gap-3">
                      {bug.qaScreenshot && (
                        <div className="text-center">
                          <button 
                            onClick={() => setPreviewImage(bug.qaScreenshot)}
                            className="relative group h-16 w-20 rounded-xl overflow-hidden border border-teal-600 bg-teal-950 block shadow"
                          >
                            <img src={bug.qaScreenshot} alt="QA Bug" className="h-full w-full object-cover group-hover:opacity-75 transition" />
                            <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition">
                              <Eye className="h-4 w-4 text-white" />
                            </div>
                          </button>
                          <span className="text-[10px] text-teal-300/70 mt-1 block font-medium">QA Issue</span>
                        </div>
                      )}

                      {bug.devFixScreenshot && (
                        <div className="text-center">
                          <button 
                            onClick={() => setPreviewImage(bug.devFixScreenshot)}
                            className="relative group h-16 w-20 rounded-xl overflow-hidden border border-white/60 bg-teal-950 block shadow"
                          >
                            <img src={bug.devFixScreenshot} alt="Dev Fix" className="h-full w-full object-cover group-hover:opacity-75 transition" />
                            <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition">
                              <Eye className="h-4 w-4 text-white" />
                            </div>
                          </button>
                          <span className="text-[10px] text-white font-semibold mt-1 block">Dev Fix Proof</span>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-col gap-2 min-w-[160px]">
                      {currentUser.role === 'developer' && (bug.status === 'Open' || bug.status === 'Reopened') && (
                        <button
                          onClick={() => {
                            setSelectedBug(bug);
                            setIsFixModalOpen(true);
                          }}
                          className="w-full bg-teal-400 hover:bg-teal-300 text-teal-950 font-bold text-xs py-2.5 px-4 rounded-xl flex items-center justify-center gap-1.5 transition shadow-md active:scale-95"
                        >
                          <Code className="h-4 w-4" />
                          Submit Code Fix
                        </button>
                      )}

                      {currentUser.role === 'tester' && bug.status === 'Fix Pending' && (
                        <div className="space-y-2">
                          <button
                            onClick={() => handleQAApprove(bug.id)}
                            className="w-full bg-emerald-500 hover:bg-emerald-400 text-teal-950 font-bold text-xs py-2.5 px-4 rounded-xl flex items-center justify-center gap-1.5 transition shadow-md"
                          >
                            <Check className="h-4 w-4" />
                            Approve & Close
                          </button>

                          <div className="space-y-1">
                            <input 
                              type="text" 
                              placeholder="Reason if reopening..."
                              value={reopenNotes}
                              onChange={(e) => setReopenNotes(e.target.value)}
                              className="w-full bg-teal-950 border border-teal-700 text-[11px] rounded-lg px-2.5 py-1.5 text-white placeholder-teal-600 focus:outline-none focus:border-teal-400"
                            />
                            <button
                              onClick={() => handleQAReopen(bug.id)}
                              className="w-full bg-rose-900/60 hover:bg-rose-900 text-rose-100 font-bold text-xs py-2 px-3 rounded-xl flex items-center justify-center gap-1.5 transition border border-rose-700/60"
                            >
                              <RotateCcw className="h-3.5 w-3.5" />
                              Reopen Issue
                            </button>
                          </div>
                        </div>
                      )}

                      {currentUser.role === 'manager' && (
                        <div className="text-right text-xs text-teal-200/70">
                          <div>Assigned: <span className="text-white font-semibold">{bug.assignedTo}</span></div>
                          <div>Reporter: <span className="text-white font-semibold">{bug.reportedBy}</span></div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </main>

      {isReportModalOpen && (
        <div className="fixed inset-0 bg-teal-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-teal-900 border border-teal-700/70 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-teal-800 pb-3">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Bug className="h-5 w-5 text-teal-300" />
                Report New Bug Area
              </h3>
              <button onClick={() => setIsReportModalOpen(false)} className="text-teal-300 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleReportBug} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-teal-100 mb-1">Issue Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Memory Leak on Dashboard Render"
                  value={newBug.title}
                  onChange={(e) => setNewBug({ ...newBug, title: e.target.value })}
                  className="w-full bg-teal-950 border border-teal-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-teal-100 mb-1">Bug Area / Module</label>
                  <select
                    value={newBug.area}
                    onChange={(e) => setNewBug({ ...newBug, area: e.target.value })}
                    className="w-full bg-teal-950 border border-teal-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-white"
                  >
                    <option value="Auth / Security API">Auth / Security API</option>
                    <option value="Task Modal UI">Task Modal UI</option>
                    <option value="Backend Database">Backend Database</option>
                    <option value="Payment Gateway">Payment Gateway</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-teal-100 mb-1">Severity</label>
                  <select
                    value={newBug.severity}
                    onChange={(e) => setNewBug({ ...newBug, severity: e.target.value })}
                    className="w-full bg-teal-950 border border-teal-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-white"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Critical">Critical</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-teal-100 mb-1">Description</label>
                <textarea
                  rows="2"
                  required
                  placeholder="Describe expected behavior vs actual bug..."
                  value={newBug.description}
                  onChange={(e) => setNewBug({ ...newBug, description: e.target.value })}
                  className="w-full bg-teal-950 border border-teal-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-white"
                ></textarea>
              </div>

              <div>
                <label className="block text-xs font-semibold text-teal-100 mb-1">Steps to Reproduce</label>
                <textarea
                  rows="2"
                  placeholder="1. Step one... 2. Step two..."
                  value={newBug.reproSteps}
                  onChange={(e) => setNewBug({ ...newBug, reproSteps: e.target.value })}
                  className="w-full bg-teal-950 border border-teal-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-white"
                ></textarea>
              </div>

              <div>
                <label className="block text-xs font-semibold text-teal-100 mb-1">Attach Issue Screenshot Proof</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileUpload(e, (url) => setNewBug({ ...newBug, qaScreenshot: url }))}
                  className="text-xs text-teal-200 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-teal-500 file:text-teal-950 hover:file:bg-teal-400"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-teal-800">
                <button
                  type="button"
                  onClick={() => setIsReportModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-teal-300 hover:bg-teal-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl text-xs font-bold bg-white text-teal-950 hover:bg-teal-50 shadow"
                >
                  Submit Bug Report
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isFixModalOpen && selectedBug && (
        <div className="fixed inset-0 bg-teal-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-teal-900 border border-teal-700/70 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-teal-800 pb-3">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Code className="h-5 w-5 text-teal-300" />
                Submit Fix & Request Verification: {selectedBug.id}
              </h3>
              <button onClick={() => setIsFixModalOpen(false)} className="text-teal-300 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleDevSubmitFix} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-teal-100 mb-1">Developer Resolution / Code Commit Notes</label>
                <textarea
                  rows="3"
                  required
                  placeholder="Explain what root cause was fixed and relevant code PR link..."
                  value={fixForm.devNotes}
                  onChange={(e) => setFixForm({ ...fixForm, devNotes: e.target.value })}
                  className="w-full bg-teal-950 border border-teal-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-white"
                ></textarea>
              </div>

              <div>
                <label className="block text-xs font-semibold text-teal-100 mb-1">Upload Fixed State Proof (Screenshot)</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileUpload(e, (url) => setFixForm({ ...fixForm, devFixScreenshot: url }))}
                  className="text-xs text-teal-200 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-teal-500 file:text-teal-950 hover:file:bg-teal-400"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-teal-800">
                <button
                  type="button"
                  onClick={() => setIsFixModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-teal-300 hover:bg-teal-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl text-xs font-bold bg-white text-teal-950 hover:bg-teal-50 shadow"
                >
                  Send to QA Verification
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {previewImage && (
        <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4">
          <div className="relative max-w-4xl w-full flex flex-col items-center">
            <button
              onClick={() => setPreviewImage(null)}
              className="absolute -top-10 right-0 text-white hover:text-teal-300"
            >
              <X className="h-6 w-6" />
            </button>
            <img src={previewImage} alt="Preview" className="max-h-[80vh] w-auto rounded-2xl border border-teal-500/50 shadow-2xl" />
          </div>
        </div>
      )}
    </div>
  );
}
