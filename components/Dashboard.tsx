import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, CartesianGrid } from 'recharts';
import { Iteration, BusinessComponent, Release, Document, JiraBug, Team, Ticket, Sprint, WorkStatus, BusinessCall } from '../types';
import { Layers, Rocket, Bug, FileText, AlertTriangle, CheckCircle2, Activity, GitPullRequest, BrainCircuit, Briefcase, Plus, Search, Calendar, Zap } from 'lucide-react';
import { storageService } from '../services/storage'; // Import to access business calls directly if not passed prop, but ideally passed prop

interface DashboardProps {
  iteration: Iteration;
  components: BusinessComponent[];
  releases: Release[];
  docs: Document[];
  bugs: JiraBug[];
  currentUserTeam: Team;
  tickets: Ticket[];
  sprints: Sprint[];
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444'];
const PRIORITY_COLORS = {
  'LOW': '#94a3b8',
  'MEDIUM': '#f59e0b',
  'HIGH': '#f97316',
  'CRITICAL': '#ef4444'
};

const Dashboard: React.FC<DashboardProps> = ({ iteration, components, releases, docs, bugs, currentUserTeam, tickets, sprints }) => {
  
  // Load Business Calls (Since it wasn't in original props, we can fetch from storage for display or rely on updated App.tsx passing it. 
  // For safety in this specific file update context, I will assume it's passed or use storage as fallback, 
  // but to keep it clean I will fetch from storageService as a read-only view here since App.tsx change wasn't requested for this prop)
  const businessCalls = storageService.getBusinessCalls();

  // Contextual Data Filtering
  const teamTickets = tickets.filter(t => t.team === currentUserTeam);
  const activeSprint = sprints.find(s => s.team === currentUserTeam && s.status === 'ACTIVE');
  const sprintTickets = activeSprint ? teamTickets.filter(t => t.sprintId === activeSprint.id) : [];
  
  // Sprint Progress
  const completedPoints = sprintTickets
    .filter(t => t.status === WorkStatus.PROD_QA_DONE || t.status === WorkStatus.PROD_RELEASED || t.status === WorkStatus.STAG_QA_DONE)
    .reduce((acc, t) => acc + (t.points || 0), 0);
  const totalPoints = sprintTickets.reduce((acc, t) => acc + (t.points || 0), 0);
  const progressPercent = totalPoints > 0 ? Math.round((completedPoints / totalPoints) * 100) : 0;

  // Pending Actions
  const pendingImpacts = iteration.impacts.filter(i => 
    i.status === 'PENDING' && i.requiredApprovals.includes(currentUserTeam) && !i.approvals.includes(currentUserTeam)
  );

  const pendingCalls = businessCalls.filter(b => b.status === 'IN_REVIEW' || b.status === 'DRAFT');

  // Proposal Readiness
  const proposals = iteration.proposals || [];
  const readyProposals = proposals.filter(p => p.impacts.every(i => i.emApproved && i.qaApproved)).length;

  // Chart Data
  const bugsByPriority = [
    { name: 'Critical', value: bugs.filter(b => b.priority === 'CRITICAL' && b.status !== 'CLOSED').length, fill: PRIORITY_COLORS.CRITICAL },
    { name: 'High', value: bugs.filter(b => b.priority === 'HIGH' && b.status !== 'CLOSED').length, fill: PRIORITY_COLORS.HIGH },
    { name: 'Medium', value: bugs.filter(b => b.priority === 'MEDIUM' && b.status !== 'CLOSED').length, fill: PRIORITY_COLORS.MEDIUM },
    { name: 'Low', value: bugs.filter(b => b.priority === 'LOW' && b.status !== 'CLOSED').length, fill: PRIORITY_COLORS.LOW },
  ];

  const proposalStatusData = [
      { name: 'Ready for Dev', value: readyProposals },
      { name: 'In Review', value: proposals.length - readyProposals }
  ];

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-br from-indigo-900 via-slate-900 to-slate-800 rounded-2xl p-8 text-white shadow-xl relative overflow-hidden">
          <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
              <div>
                  <div className="flex items-center gap-3 mb-2 opacity-80">
                      <span className="px-2 py-0.5 rounded border border-white/20 text-xs font-bold uppercase tracking-wider">{currentUserTeam} Team</span>
                      <span className="text-xs">{new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
                  </div>
                  <h2 className="text-3xl font-bold mb-2">Workspace Overview</h2>
                  <p className="text-indigo-200 max-w-xl">
                      {activeSprint 
                        ? `Focus: ${activeSprint.name} — ${activeSprint.goal}` 
                        : 'No active sprint. Check backlog to plan next cycle.'}
                  </p>
              </div>
              
              {/* Key Metrics */}
              <div className="flex gap-4">
                  <div className="bg-white/10 backdrop-blur-md px-5 py-3 rounded-xl border border-white/10 flex flex-col items-center min-w-[100px]">
                      <span className="text-3xl font-bold">{pendingImpacts.length}</span>
                      <span className="text-[10px] uppercase font-bold text-indigo-200 tracking-wide mt-1">Pending Approvals</span>
                  </div>
                  <div className="bg-white/10 backdrop-blur-md px-5 py-3 rounded-xl border border-white/10 flex flex-col items-center min-w-[100px]">
                      <span className="text-3xl font-bold">{progressPercent}%</span>
                      <span className="text-[10px] uppercase font-bold text-emerald-300 tracking-wide mt-1">Sprint Done</span>
                  </div>
              </div>
          </div>
          
          {/* Decorative Background */}
          <div className="absolute right-0 bottom-0 opacity-10 pointer-events-none">
              <Activity size={300} className="-mr-20 -mb-20 text-indigo-500" />
          </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Left Column: Quick Actions & Status */}
        <div className="lg:col-span-1 space-y-6">
            {/* Quick Actions */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="p-4 border-b border-slate-100 bg-slate-50 flex items-center gap-2">
                    <Zap size={16} className="text-amber-500" />
                    <h3 className="font-bold text-slate-700 text-sm">Quick Actions</h3>
                </div>
                <div className="p-2 grid grid-cols-2 gap-2">
                    <button className="flex flex-col items-center justify-center gap-2 p-3 rounded-lg hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-100 group">
                        <div className="p-2 bg-indigo-50 text-indigo-600 rounded-full group-hover:bg-indigo-100 transition-colors"><Plus size={18} /></div>
                        <span className="text-xs font-bold text-slate-600">New Ticket</span>
                    </button>
                    <button className="flex flex-col items-center justify-center gap-2 p-3 rounded-lg hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-100 group">
                        <div className="p-2 bg-emerald-50 text-emerald-600 rounded-full group-hover:bg-emerald-100 transition-colors"><Briefcase size={18} /></div>
                        <span className="text-xs font-bold text-slate-600">Log Decision</span>
                    </button>
                    <button className="flex flex-col items-center justify-center gap-2 p-3 rounded-lg hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-100 group">
                        <div className="p-2 bg-pink-50 text-pink-600 rounded-full group-hover:bg-pink-100 transition-colors"><Bug size={18} /></div>
                        <span className="text-xs font-bold text-slate-600">Report Bug</span>
                    </button>
                    <button className="flex flex-col items-center justify-center gap-2 p-3 rounded-lg hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-100 group">
                        <div className="p-2 bg-blue-50 text-blue-600 rounded-full group-hover:bg-blue-100 transition-colors"><Search size={18} /></div>
                        <span className="text-xs font-bold text-slate-600">Search Docs</span>
                    </button>
                </div>
            </div>

            {/* Business Decisions Widget */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="p-4 border-b border-slate-100 flex justify-between items-center">
                    <h3 className="font-bold text-slate-700 text-sm flex items-center gap-2">
                        <Briefcase size={16} className="text-slate-400" /> Pending Decisions
                    </h3>
                    <span className="bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full text-[10px] font-bold">{pendingCalls.length}</span>
                </div>
                <div className="max-h-64 overflow-y-auto">
                    {pendingCalls.length === 0 ? (
                        <div className="p-6 text-center text-slate-400 text-xs italic">All clear! No pending business calls.</div>
                    ) : (
                        pendingCalls.map(call => (
                            <div key={call.id} className="p-3 border-b border-slate-50 hover:bg-slate-50 transition-colors group cursor-pointer">
                                <div className="flex justify-between items-start mb-1">
                                    <span className="text-xs font-bold text-slate-700 line-clamp-1 group-hover:text-indigo-600">{call.title}</span>
                                    <span className="text-[10px] text-slate-400 whitespace-nowrap">{new Date(call.createdAt).toLocaleDateString()}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="text-[10px] px-1.5 py-0.5 bg-slate-100 text-slate-600 rounded border border-slate-200 uppercase">{call.status}</span>
                                    <div className="flex -space-x-1">
                                        {(call.componentIds || []).slice(0, 3).map(cid => (
                                            <div key={cid} className="w-4 h-4 rounded-full bg-indigo-100 border border-white flex items-center justify-center text-[8px] text-indigo-700 font-bold">
                                                {components.find(c => c.id === cid)?.name.charAt(0)}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>

        {/* Middle Column: Active Work */}
        <div className="lg:col-span-2 flex flex-col gap-6">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex flex-col h-full">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                        <GitPullRequest size={20} className="text-blue-600" /> Active Sprint Work
                    </h3>
                    <span className="text-xs font-bold text-slate-400 uppercase">{activeSprint?.name}</span>
                </div>
                
                <div className="flex-1 space-y-3">
                    {sprintTickets.filter(t => t.status !== WorkStatus.PROD_RELEASED && t.status !== WorkStatus.PROD_QA_DONE).length === 0 ? (
                        <div className="h-40 flex flex-col items-center justify-center text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                            <CheckCircle2 size={32} className="mb-2 opacity-50" />
                            <span className="text-sm">No active tickets</span>
                        </div>
                    ) : (
                        sprintTickets.filter(t => t.status === WorkStatus.IN_DEVELOPMENT || t.status === WorkStatus.TODO || t.status === WorkStatus.CODE_REVIEW).slice(0, 5).map(ticket => (
                            <div key={ticket.id} className="p-4 border border-slate-100 rounded-xl hover:shadow-md hover:border-indigo-100 transition-all cursor-pointer group bg-white">
                                <div className="flex justify-between items-start mb-2">
                                    <div className="flex items-center gap-2">
                                        <span className={`w-2 h-2 rounded-full ${ticket.status === WorkStatus.IN_DEVELOPMENT ? 'bg-blue-500' : ticket.status === WorkStatus.CODE_REVIEW ? 'bg-indigo-500' : 'bg-slate-300'}`}></span>
                                        <span className="font-mono text-[10px] font-bold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">{ticket.id}</span>
                                    </div>
                                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${ticket.status === WorkStatus.IN_DEVELOPMENT ? 'bg-blue-50 text-blue-700' : 'bg-slate-100 text-slate-600'}`}>{ticket.status}</span>
                                </div>
                                <div className="text-sm font-bold text-slate-800 group-hover:text-indigo-600 transition-colors line-clamp-1 mb-1">{ticket.title}</div>
                                <div className="flex items-center justify-between mt-2">
                                    <div className="flex items-center gap-2">
                                        {ticket.priority === 'CRITICAL' || ticket.priority === 'HIGH' ? (
                                            <span className="text-[10px] font-bold text-red-600 flex items-center gap-1 bg-red-50 px-1.5 py-0.5 rounded"><AlertTriangle size={10} /> High Priority</span>
                                        ) : null}
                                        <span className="text-[10px] text-slate-400">Assigned to me</span>
                                    </div>
                                    {ticket.points && <span className="text-[10px] font-bold text-slate-500 bg-slate-50 px-2 py-0.5 rounded border border-slate-200">{ticket.points} pts</span>}
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>

        {/* Right Column: Stats & Proposals */}
        <div className="lg:col-span-1 space-y-6">
             {/* Proposals Chart */}
             <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <h3 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2">
                    <BrainCircuit size={16} className="text-indigo-600" /> Proposal Readiness
                </h3>
                <div className="h-40 relative">
                    <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                        data={proposalStatusData}
                        cx="50%"
                        cy="50%"
                        innerRadius={40}
                        outerRadius={60}
                        paddingAngle={5}
                        dataKey="value"
                        >
                        <Cell fill="#10b981" />
                        <Cell fill="#cbd5e1" />
                        </Pie>
                        <Tooltip />
                        <Legend verticalAlign="bottom" height={36} iconSize={8} wrapperStyle={{fontSize: '10px'}} />
                    </PieChart>
                    </ResponsiveContainer>
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none mb-8">
                        <span className="text-2xl font-bold text-slate-700">{proposals.length}</span>
                    </div>
                </div>
            </div>

            {/* Defect Density */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <h3 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2">
                    <Bug size={16} className="text-red-500" /> Open Defects
                </h3>
                <div className="h-40">
                    <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={bugsByPriority} layout="vertical" margin={{ left: 0, right: 20 }}>
                        <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                        <XAxis type="number" hide />
                        <YAxis dataKey="name" type="category" width={50} tick={{fontSize: 10, fill: '#64748b'}} interval={0} />
                        <Tooltip cursor={{fill: 'transparent'}} contentStyle={{fontSize: '12px', borderRadius: '8px'}} />
                        <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={16}>
                        {bugsByPriority.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.fill} />
                        ))}
                        </Bar>
                    </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
      </div>

      {/* Bottom Row: Recent Releases */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
         <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <Layers className="text-slate-500" size={20} />
              Recent System Releases
            </h3>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wide">Global Timeline</span>
         </div>
         
         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {releases.slice(0, 4).map(r => (
                 <div key={r.id} className="p-4 border border-slate-200 rounded-lg bg-slate-50/50 hover:bg-white hover:shadow-md transition-all">
                    <div className="flex items-start justify-between mb-2">
                       <span className="px-2 py-0.5 bg-indigo-100 text-indigo-700 text-[10px] font-bold uppercase rounded">{r.version}</span>
                       <span className="text-[10px] text-slate-400">{new Date(r.releaseDate).toLocaleDateString()}</span>
                    </div>
                    <h4 className="font-bold text-slate-800 text-sm mb-1">{r.title}</h4>
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border uppercase ${r.status === 'PRODUCTION' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-slate-100 text-slate-600 border-slate-200'}`}>
                        {r.status}
                    </span>
                 </div>
            ))}
         </div>
      </div>
    </div>
  );
};

export default Dashboard;