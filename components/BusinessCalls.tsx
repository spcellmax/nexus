import React, { useState } from 'react';
import { 
  Briefcase, 
  ChevronRight, 
  ChevronDown, 
  Layers, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Plus, 
  FileText, 
  Building2, 
  Scale, 
  ShieldCheck, 
  BadgeDollarSign, 
  Wallet,
  X
} from 'lucide-react';
import { BusinessComponent, BusinessCall, Stakeholder, ApprovalStatus } from '../types';

interface BusinessCallsProps {
  components: BusinessComponent[];
  businessCalls: BusinessCall[];
  onAddCall: (call: BusinessCall) => void;
  onUpdateCall: (call: BusinessCall) => void;
}

const STAKEHOLDERS: { key: Stakeholder; label: string; icon: React.ReactNode }[] = [
    { key: 'BUSINESS', label: 'Business', icon: <Briefcase size={14} /> },
    { key: 'TECH', label: 'Technology', icon: <Layers size={14} /> },
    { key: 'ACCOUNTS', label: 'Accounts', icon: <Wallet size={14} /> },
    { key: 'FINANCE', label: 'Finance', icon: <BadgeDollarSign size={14} /> },
    { key: 'LEGAL', label: 'Legal', icon: <Scale size={14} /> },
    { key: 'COMPLIANCE', label: 'Compliance', icon: <ShieldCheck size={14} /> }
];

const BusinessCalls: React.FC<BusinessCallsProps> = ({ components, businessCalls, onAddCall, onUpdateCall }) => {
  const [activeComponentId, setActiveComponentId] = useState<string | 'ALL'>('ALL');
  const [expandedNodes, setExpandedNodes] = useState<string[]>([]);
  const [selectedCallId, setSelectedCallId] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  // Editor State
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [selectedComponents, setSelectedComponents] = useState<string[]>([]);

  // Helpers
  const toggleExpand = (id: string) => {
    setExpandedNodes(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  const getFilteredCalls = () => {
      if (activeComponentId === 'ALL') return businessCalls;
      // Get calls for this component and its children
      const getAllChildIds = (id: string): string[] => {
          const children = components.filter(c => c.parentId === id);
          return [id, ...children.flatMap(c => getAllChildIds(c.id))];
      };
      const relevantIds = getAllChildIds(activeComponentId);
      
      // Filter calls where AT LEAST ONE linked component is in the relevant subtree
      return businessCalls.filter(b => 
          (b.componentIds || []).some(id => relevantIds.includes(id))
      );
  };

  const filteredCalls = getFilteredCalls();
  const selectedCall = businessCalls.find(b => b.id === selectedCallId);

  // Handlers
  const handleCreateNew = () => {
      setSelectedCallId(null);
      setIsEditing(true);
      setTitle('');
      setDesc('');
      // Default to selecting the active component if one is chosen
      setSelectedComponents(activeComponentId !== 'ALL' ? [activeComponentId] : []);
  };

  const handleSave = () => {
      if (!title || selectedComponents.length === 0) {
          alert('Title and at least one mapped component are required.');
          return;
      }

      const newCall: BusinessCall = {
          id: Math.random().toString(36).substr(2, 9),
          title,
          description: desc,
          componentIds: selectedComponents,
          createdAt: Date.now(),
          status: 'DRAFT',
          approvals: {
              BUSINESS: ApprovalStatus.PENDING,
              TECH: ApprovalStatus.PENDING,
              ACCOUNTS: ApprovalStatus.PENDING,
              FINANCE: ApprovalStatus.PENDING,
              LEGAL: ApprovalStatus.PENDING,
              COMPLIANCE: ApprovalStatus.PENDING
          }
      };
      
      onAddCall(newCall);
      
      // Reset and switch view
      setIsEditing(false);
      setSelectedCallId(newCall.id);
      setTitle('');
      setDesc('');
      setSelectedComponents([]);
  };

  const handleToggleApproval = (stakeholder: Stakeholder) => {
      if (!selectedCall) return;
      const current = selectedCall.approvals[stakeholder];
      const next = current === ApprovalStatus.APPROVED ? ApprovalStatus.PENDING : ApprovalStatus.APPROVED;
      
      const updatedCall = {
          ...selectedCall,
          approvals: {
              ...selectedCall.approvals,
              [stakeholder]: next
          }
      };

      // Auto-update status if all approved
      const allApproved = Object.values(updatedCall.approvals).every(s => s === ApprovalStatus.APPROVED);
      if (allApproved) updatedCall.status = 'APPROVED';
      else if (Object.values(updatedCall.approvals).some(s => s === ApprovalStatus.APPROVED)) updatedCall.status = 'IN_REVIEW';
      
      onUpdateCall(updatedCall);
  };

  // Renderers
  const renderNode = (comp: BusinessComponent, level: number) => {
    const children = components.filter(c => c.parentId === comp.id);
    const hasChildren = children.length > 0;
    const isExpanded = expandedNodes.includes(comp.id);
    const isSelected = activeComponentId === comp.id;

    return (
      <div key={comp.id} className="select-none">
        <div 
          className={`flex items-center gap-2 p-2 rounded-lg cursor-pointer transition-colors border border-transparent ${isSelected ? 'bg-indigo-50 border-indigo-200 text-indigo-700' : 'hover:bg-slate-50 text-slate-700'}`}
          style={{ paddingLeft: `${(level * 12) + 8}px` }}
          onClick={() => setActiveComponentId(comp.id)}
        >
          <button 
            onClick={(e) => { e.stopPropagation(); toggleExpand(comp.id); }}
            className={`p-0.5 rounded hover:bg-slate-200 text-slate-400 ${hasChildren ? 'visible' : 'invisible'}`}
          >
            {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
          </button>
          
          <Layers size={14} className={isSelected ? 'text-indigo-600' : 'text-slate-400'} />
          
          <div className="flex-1 min-w-0">
            <div className="font-medium text-xs truncate">{comp.name}</div>
          </div>
        </div>

        {isExpanded && children.map(child => renderNode(child, level + 1))}
      </div>
    );
  };

  const rootComponents = components.filter(c => !c.parentId);

  return (
    <div className="flex h-[calc(100vh-140px)] gap-6 animate-fade-in">
        {/* Left: Component Tree */}
        <div className="w-72 bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
             <div className="p-4 border-b border-slate-100 bg-slate-50/50">
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wide flex items-center gap-2">
                    <Building2 size={14} /> System Map
                </h3>
            </div>
            <div className="flex-1 overflow-y-auto custom-scrollbar p-2">
                 <button 
                    onClick={() => setActiveComponentId('ALL')}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs font-bold uppercase transition-colors mb-2 ${activeComponentId === 'ALL' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-500 hover:bg-slate-50'}`}
                 >
                    All Components
                 </button>
                 {rootComponents.map(c => renderNode(c, 0))}
            </div>
        </div>

        {/* Middle: List */}
        <div className="w-80 bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
             <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                <div>
                    <h3 className="font-bold text-slate-800 text-sm">Business Calls</h3>
                    <div className="text-[10px] text-slate-500 font-medium uppercase mt-0.5">
                        {activeComponentId === 'ALL' ? 'All Registered Calls' : components.find(c => c.id === activeComponentId)?.name}
                    </div>
                </div>
                <button onClick={handleCreateNew} className="p-1.5 bg-slate-900 text-white rounded hover:bg-slate-700 transition-colors shadow-sm">
                    <Plus size={16} />
                </button>
            </div>
            <div className="flex-1 overflow-y-auto custom-scrollbar">
                {filteredCalls.length === 0 ? (
                    <div className="p-8 text-center text-slate-400 text-sm italic">
                        No business calls logged.
                    </div>
                ) : (
                    filteredCalls.map(call => (
                        <div 
                            key={call.id}
                            onClick={() => { setSelectedCallId(call.id); setIsEditing(false); }}
                            className={`p-4 border-b border-slate-50 cursor-pointer hover:bg-slate-50 transition-colors ${selectedCallId === call.id ? 'bg-indigo-50/50 border-l-4 border-l-indigo-500' : ''}`}
                        >
                            <h4 className={`font-semibold text-sm mb-1 leading-snug ${selectedCallId === call.id ? 'text-indigo-900' : 'text-slate-800'}`}>{call.title}</h4>
                            <div className="flex items-center gap-2 mt-2">
                                <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase border ${call.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-700 border-emerald-200' : 'bg-slate-100 text-slate-600 border-slate-200'}`}>
                                    {call.status.replace('_', ' ')}
                                </span>
                                <span className="text-[10px] text-slate-400">{new Date(call.createdAt).toLocaleDateString()}</span>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>

        {/* Right: Detail */}
        <div className="flex-1 bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
            {isEditing ? (
                 <div className="p-6 flex-col flex h-full animate-fade-in-up">
                      <h2 className="text-xl font-bold text-slate-900 mb-6">Log New Business Call</h2>
                      <div className="space-y-4 flex-1 overflow-y-auto pr-2">
                          <input 
                             className="w-full text-lg font-bold p-3 border border-slate-200 rounded-lg outline-none focus:border-indigo-500"
                             placeholder="Title of the Decision / Agreement"
                             value={title}
                             onChange={e => setTitle(e.target.value)}
                             autoFocus
                          />
                          
                          {/* Multi-Component Selection */}
                          <div>
                              <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Impacted Components</label>
                              <div className="flex flex-wrap gap-2 mb-2">
                                  {selectedComponents.map(id => {
                                      const comp = components.find(c => c.id === id);
                                      return (
                                          <span key={id} className="flex items-center gap-1 px-2 py-1 bg-indigo-50 text-indigo-700 text-xs rounded border border-indigo-100">
                                              <Layers size={10} />
                                              {comp?.name || id}
                                              <button onClick={() => setSelectedComponents(prev => prev.filter(x => x !== id))} className="hover:text-indigo-900"><X size={12} /></button>
                                          </span>
                                      )
                                  })}
                              </div>
                              <select 
                                 className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm outline-none"
                                 value=""
                                 onChange={e => {
                                     if(e.target.value && !selectedComponents.includes(e.target.value)) {
                                         setSelectedComponents([...selectedComponents, e.target.value]);
                                     }
                                 }}
                              >
                                  <option value="">+ Add Component to Impact List...</option>
                                  {components.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                              </select>
                          </div>

                          <textarea 
                             className="w-full h-64 p-3 bg-slate-50 border border-slate-200 rounded-lg text-sm outline-none focus:border-indigo-500 resize-none"
                             placeholder="Describe the agreement, constraints, and scope..."
                             value={desc}
                             onChange={e => setDesc(e.target.value)}
                          />
                      </div>
                      <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 mt-4">
                          <button onClick={() => setIsEditing(false)} className="px-4 py-2 text-slate-600 font-bold hover:bg-slate-100 rounded-lg">Cancel</button>
                          <button onClick={handleSave} className="px-6 py-2 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-700 shadow-sm">Save Record</button>
                      </div>
                 </div>
            ) : selectedCall ? (
                <div className="flex flex-col h-full animate-fade-in">
                    <div className="p-8 border-b border-slate-100 bg-slate-50/30">
                        <div className="flex justify-between items-start mb-4">
                            <span className={`px-3 py-1 rounded text-xs font-bold uppercase tracking-wide border ${selectedCall.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-700 border-emerald-200' : 'bg-amber-100 text-amber-700 border-amber-200'}`}>
                                {selectedCall.status.replace('_', ' ')}
                            </span>
                            <div className="text-xs text-slate-500 flex items-center gap-1">
                                <Clock size={12} /> Logged: {new Date(selectedCall.createdAt).toLocaleDateString()}
                            </div>
                        </div>
                        <h1 className="text-3xl font-bold text-slate-900 mb-4">{selectedCall.title}</h1>
                        
                        <div className="space-y-2">
                            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Impacted Areas</h4>
                            <div className="flex flex-wrap gap-2">
                                {(selectedCall.componentIds || []).map(id => {
                                    const comp = components.find(c => c.id === id);
                                    return (
                                        <div key={id} className="flex items-center gap-2 text-xs font-medium text-slate-700 bg-white px-3 py-1.5 rounded-full border border-slate-200 shadow-sm">
                                            <Layers size={14} className="text-indigo-500" />
                                            <span>{comp?.name || id}</span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto p-8">
                        <div className="prose prose-slate max-w-none mb-10">
                            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-2">Description & Scope</h3>
                            <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">{selectedCall.description}</p>
                        </div>

                        <div>
                            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Stakeholder Approvals</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {STAKEHOLDERS.map(stakeholder => {
                                    const status = selectedCall.approvals[stakeholder.key];
                                    const isApproved = status === ApprovalStatus.APPROVED;
                                    
                                    return (
                                        <div 
                                          key={stakeholder.key}
                                          onClick={() => handleToggleApproval(stakeholder.key)}
                                          className={`p-4 rounded-xl border transition-all cursor-pointer flex items-center justify-between group ${isApproved ? 'bg-emerald-50 border-emerald-200' : 'bg-white border-slate-200 hover:border-indigo-300 hover:shadow-sm'}`}
                                        >
                                            <div className="flex items-center gap-3">
                                                <div className={`p-2 rounded-lg ${isApproved ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-500'}`}>
                                                    {stakeholder.icon}
                                                </div>
                                                <span className={`font-bold text-sm ${isApproved ? 'text-emerald-900' : 'text-slate-700'}`}>{stakeholder.label}</span>
                                            </div>
                                            <div className={isApproved ? 'text-emerald-500' : 'text-slate-300 group-hover:text-indigo-400'}>
                                                {isApproved ? <CheckCircle2 size={20} /> : <div className="w-5 h-5 rounded-full border-2 border-current" />}
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="h-full flex flex-col items-center justify-center text-slate-400">
                    <Briefcase size={48} className="mb-4 opacity-20" />
                    <p className="font-medium">Select a business call to view details</p>
                </div>
            )}
        </div>
    </div>
  );
};

export default BusinessCalls;