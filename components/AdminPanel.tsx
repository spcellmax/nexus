import React, { useState, useMemo } from 'react';
import { 
  Plus, 
  Trash2, 
  Users, 
  ShieldAlert, 
  Crown,
  Search,
  MoreHorizontal
} from 'lucide-react';
import { Iteration, Member, Team } from '../types';
import { ALL_TEAMS } from '../constants';

interface AdminPanelProps {
  iterations: Iteration[];
  members: Member[];
  onAddIteration: (iteration: Iteration) => void;
  onDeleteIteration: (id: string) => void;
  onAddMember: (member: Member) => void;
  onRemoveMember: (id: string) => void;
  onSelectIteration: (id: string) => void;
  activeIterationId: string;
}

const AdminPanel: React.FC<AdminPanelProps> = ({ 
  members, 
  onAddMember, 
  onRemoveMember
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterTeam, setFilterTeam] = useState<string>('All');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Stats
  const stats = {
    total: members.length,
    admins: members.filter(m => m.team === Team.ADMIN).length,
    leads: members.filter(m => m.role === 'LEAD').length,
    regular: members.filter(m => m.role === 'MEMBER').length,
  };

  // Filtered Members
  const filteredMembers = useMemo(() => {
    return members.filter(member => {
      const matchesSearch = member.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            member.email.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesTeam = filterTeam === 'All' || member.team === filterTeam;
      return matchesSearch && matchesTeam;
    });
  }, [members, searchTerm, filterTeam]);

  // New Member State
  const [newMemberName, setNewMemberName] = useState('');
  const [newMemberEmail, setNewMemberEmail] = useState('');
  const [newMemberTeam, setNewMemberTeam] = useState<Team>(Team.PRODUCT);
  const [newMemberRole, setNewMemberRole] = useState<'LEAD' | 'MEMBER'>('MEMBER');

  const handleAddMember = () => {
    if(!newMemberName || !newMemberEmail) return;
    onAddMember({
      id: Math.random().toString(36).substr(2, 9),
      name: newMemberName,
      email: newMemberEmail,
      team: newMemberTeam,
      role: newMemberRole,
      joinedAt: Date.now()
    });
    setIsAddModalOpen(false);
    setNewMemberName('');
    setNewMemberEmail('');
  };

  const getTeamBadgeColor = (team: Team) => {
    if (String(team).includes('Backend')) return 'bg-purple-100 text-purple-700';
    if (String(team).includes('Android')) return 'bg-emerald-100 text-emerald-700';
    if (String(team).includes('iOS')) return 'bg-blue-100 text-blue-700';
    if (String(team).includes('Web')) return 'bg-orange-100 text-orange-700';
    if (String(team).includes('Product')) return 'bg-pink-100 text-pink-700';
    if (String(team).includes('Admin')) return 'bg-red-100 text-red-700';
    return 'bg-slate-100 text-slate-700';
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex justify-between items-end">
        <div>
           <h2 className="text-2xl font-bold text-slate-900">Team Management</h2>
           <p className="text-slate-500 mt-1">Manage team members, roles, and access permissions.</p>
        </div>
        <button 
          onClick={() => setIsAddModalOpen(true)}
          className="flex items-center gap-2 px-5 py-2.5 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors shadow-lg shadow-slate-200"
        >
          <Plus size={18} />
          <span>Add Member</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard icon={<Users className="text-emerald-500" />} label="Total Members" value={stats.total} />
        <StatCard icon={<ShieldAlert className="text-red-500" />} label="Admins" value={stats.admins} />
        <StatCard icon={<Crown className="text-amber-500" />} label="Team Leads" value={stats.leads} />
        <StatCard icon={<Users className="text-slate-500" />} label="Members" value={stats.regular} />
      </div>

      {/* Toolbar */}
      <div className="flex flex-col md:flex-row gap-4 justify-between bg-white p-2 rounded-xl border border-slate-200">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text" 
            placeholder="Search members by name or email..." 
            className="w-full pl-10 pr-4 py-2.5 bg-transparent rounded-lg outline-none text-sm text-slate-700 placeholder:text-slate-400"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="w-full md:w-64 border-l border-slate-100 pl-2">
           <select 
             className="w-full p-2.5 outline-none text-sm text-slate-600 bg-transparent"
             value={filterTeam}
             onChange={(e) => setFilterTeam(e.target.value)}
           >
             <option value="All">All Teams</option>
             {ALL_TEAMS.map(t => <option key={t} value={t}>{t}</option>)}
           </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/50 border-b border-slate-200">
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Member</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Team</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Role</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Added</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredMembers.length === 0 ? (
               <tr>
                 <td colSpan={5} className="px-6 py-10 text-center text-slate-400 text-sm">
                   No members found matching your criteria.
                 </td>
               </tr>
            ) : (
              filteredMembers.map(member => (
                <tr key={member.id} className="hover:bg-slate-50 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold text-sm">
                        {member.name.charAt(0)}{member.name.split(' ')[1]?.charAt(0)}
                      </div>
                      <div>
                        <div className="font-semibold text-slate-800 text-sm">{member.name}</div>
                        <div className="text-slate-500 text-xs">{member.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${getTeamBadgeColor(member.team)}`}>
                      {member.team}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium border ${member.role === 'LEAD' ? 'bg-slate-800 text-white border-slate-800' : 'bg-slate-100 text-slate-600 border-slate-200'}`}>
                      {member.role}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-500">
                    {new Date(member.joinedAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button 
                      onClick={() => onRemoveMember(member.id)}
                      className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                      title="Remove Member"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Add Member Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-fade-in-up">
            <div className="p-6 border-b border-slate-100">
              <h3 className="text-xl font-bold text-slate-900">Add New Member</h3>
              <p className="text-sm text-slate-500">Invite a colleague to collaborate.</p>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Full Name</label>
                <input 
                  type="text" 
                  className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500 outline-none bg-white text-slate-900"
                  value={newMemberName}
                  onChange={e => setNewMemberName(e.target.value)}
                  placeholder="e.g. Sarah Connor"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Email Address</label>
                <input 
                  type="email" 
                  className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500 outline-none bg-white text-slate-900"
                  value={newMemberEmail}
                  onChange={e => setNewMemberEmail(e.target.value)}
                  placeholder="sarah@company.com"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Department</label>
                  <select 
                    className="w-full border border-slate-300 rounded-lg p-2.5 text-sm outline-none bg-white text-slate-900"
                    value={newMemberTeam}
                    onChange={e => setNewMemberTeam(e.target.value as Team)}
                  >
                    {ALL_TEAMS.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Role</label>
                  <select 
                    className="w-full border border-slate-300 rounded-lg p-2.5 text-sm outline-none bg-white text-slate-900"
                    value={newMemberRole}
                    onChange={e => setNewMemberRole(e.target.value as 'LEAD' | 'MEMBER')}
                  >
                    <option value="MEMBER">Member</option>
                    <option value="LEAD">Team Lead</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
              <button 
                onClick={() => setIsAddModalOpen(false)}
                className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-800 hover:bg-slate-200 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={handleAddMember}
                className="px-6 py-2 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-md transition-colors"
              >
                Add Member
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const StatCard = ({ icon, label, value }: any) => (
  <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
    <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
      {icon}
    </div>
    <div>
      <div className="text-2xl font-bold text-slate-800">{value}</div>
      <div className="text-xs text-slate-500 uppercase font-semibold">{label}</div>
    </div>
  </div>
);

export default AdminPanel;
