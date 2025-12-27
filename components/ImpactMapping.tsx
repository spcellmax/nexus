import React, { useState } from 'react';
import { 
  Plus, 
  BrainCircuit, 
  Filter, 
  CheckCircle2, 
  XCircle, 
  ChevronDown, 
  FileText,
  Link as LinkIcon,
  Layers,
  ShieldCheck,
  Trash2
} from 'lucide-react';
import { ImpactItem, Iteration, ImpactType, ImpactSeverity, ApprovalStatus, Team, BusinessComponent, ProductProposal, ComponentImpact } from '../types';
import { getRequiredApprovers } from '../constants';

interface ProposalEditorProps {
  proposal: ProductProposal;
  components: BusinessComponent[];
  onClose: () => void;
  onUpdate: (updated: ProductProposal) => void;
}

const ProposalEditor: React.FC<ProposalEditorProps> = ({ proposal, components, onClose, onUpdate }) => {
    const [addComponentId, setAddComponentId] = useState('');

    const handleUpdateMapping = (mapping: ComponentImpact) => {
        const updatedImpacts = proposal.impacts.map(i => i.componentId === mapping.componentId ? mapping : i);
        onUpdate({ ...proposal, impacts: updatedImpacts });
    };

    const handleAddComponent = () => {
        if (!addComponentId) return;
        if (proposal.impacts.find(i => i.componentId === addComponentId)) return;
        
        const newMapping: ComponentImpact = {
            componentId: addComponentId,
            description: '',
            devApproach: '',
            emApproved: false,
            qaApproved: false
        };
        
        onUpdate({ ...proposal, impacts: [...proposal.impacts, newMapping] });
        setAddComponentId('');
    };

    const handleRemoveComponent = (compId: string) => {
        const updatedImpacts = proposal.impacts.filter(i => i.componentId !== compId);
        onUpdate({ ...proposal, impacts: updatedImpacts });
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl h-[90vh] flex flex-col animate-fade-in-up">
                <div className="p-6 border-b border-slate-100 flex justify-between items-start">
                    <div>
                        <div className="flex items-center gap-2 mb-2">
                           <div className="p-1.5 bg-indigo-50 rounded text-indigo-600"><BrainCircuit size={18} /></div>
                           <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Product Proposal</span>
                        </div>
                        <h2 className="text-2xl font-bold text-slate-900">{proposal.title}</h2>
                        {proposal.prdLink && (
                            <a href={proposal.prdLink} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-sm text-indigo-600 hover:underline mt-1">
                                <LinkIcon size={12} /> {proposal.prdLink}
                            </a>
                        )}
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full text-slate-500"><XCircle size={24} /></button>
                </div>

                <div className="flex-1 overflow-y-auto bg-slate-50/50 p-6">
                    <div className="mb-6 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                        <h3 className="text-sm font-bold text-slate-800 mb-2">Description</h3>
                        <p className="text-slate-600 text-sm leading-relaxed">{proposal.description || 'No description provided.'}</p>
                    </div>

                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-bold text-slate-800">Component Impact Mapping</h3>
                        <div className="flex gap-2">
                            <select 
                              className="bg-white border border-slate-300 rounded-lg text-sm p-2 outline-none w-64"
                              value={addComponentId}
                              onChange={(e) => setAddComponentId(e.target.value)}
                            >
                                <option value="">Select Component to Map...</option>
                                {components.filter(c => !proposal.impacts.find(i => i.componentId === c.id)).map(c => (
                                    <option key={c.id} value={c.id}>{c.name}</option>
                                ))}
                            </select>
                            <button 
                              disabled={!addComponentId}
                              onClick={handleAddComponent}
                              className="px-4 py-2 bg-slate-900 text-white rounded-lg text-sm font-bold hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Add
                            </button>
                        </div>
                    </div>

                    <div className="space-y-4">
                        {proposal.impacts.length === 0 ? (
                            <div className="text-center py-12 border-2 border-dashed border-red-300 bg-red-50/50 rounded-xl text-red-500">
                                Warning: You must map at least one component to this proposal.
                            </div>
                        ) : (
                            proposal.impacts.map(impact => {
                                const comp = components.find(c => c.id === impact.componentId);
                                const isReady = impact.emApproved && impact.qaApproved;
                                
                                return (
                                    <div key={impact.componentId} className={`bg-white rounded-xl border shadow-sm overflow-hidden transition-all ${isReady ? 'border-emerald-200 ring-1 ring-emerald-100' : 'border-slate-200'}`}>
                                        <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                                            <div className="flex items-center gap-3">
                                                <div className="p-2 bg-white border border-slate-200 rounded-lg text-slate-600">
                                                    <Layers size={18} />
                                                </div>
                                                <div>
                                                    <h4 className="font-bold text-slate-800 text-sm">{comp?.name}</h4>
                                                    <div className="text-[10px] text-slate-500 uppercase">{comp?.owner}</div>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                {isReady ? (
                                                    <span className="flex items-center gap-1 text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded border border-emerald-100">
                                                        <CheckCircle2 size={14} /> Dev Ready
                                                    </span>
                                                ) : (
                                                    <span className="text-xs font-medium text-slate-400 italic">Readiness Pending</span>
                                                )}
                                                <button onClick={() => handleRemoveComponent(impact.componentId)} className="p-1.5 text-slate-400 hover:text-red-500 rounded hover:bg-red-50" title="Remove Mapping">
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </div>
                                        
                                        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
                                            <div>
                                                <label className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase mb-2"><FileText size={14} /> Initial Impact Assessment</label>
                                                <textarea 
                                                    className="w-full h-32 p-3 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 outline-none focus:border-indigo-400 resize-none placeholder:text-slate-400"
                                                    value={impact.description}
                                                    onChange={(e) => handleUpdateMapping({ ...impact, description: e.target.value })}
                                                />
                                            </div>
                                            <div className="flex flex-col h-full">
                                                <label className="flex items-center gap-2 text-xs font-bold text-indigo-600 uppercase mb-2"><BrainCircuit size={14} /> Development Approach</label>
                                                <textarea 
                                                    className="w-full h-20 p-3 bg-indigo-50/30 border border-indigo-100 rounded-lg text-sm text-slate-800 outline-none focus:border-indigo-400 resize-none placeholder:text-indigo-300 mb-3"
                                                    value={impact.devApproach}
                                                    onChange={(e) => handleUpdateMapping({ ...impact, devApproach: e.target.value })}
                                                />
                                                <div className="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between">
                                                    <div className="text-[10px] font-bold text-slate-400 uppercase">Approvals Required</div>
                                                    <div className="flex gap-2">
                                                        <button onClick={() => handleUpdateMapping({ ...impact, emApproved: !impact.emApproved })} className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-bold transition-all ${impact.emApproved ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-white border-slate-200 text-slate-400 hover:border-slate-300'}`}><ShieldCheck size={14} /> EM</button>
                                                        <button disabled={!impact.emApproved} onClick={() => handleUpdateMapping({ ...impact, qaApproved: !impact.qaApproved })} className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-bold transition-all ${impact.qaApproved ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : impact.emApproved ? 'bg-white border-slate-200 text-slate-400 hover:border-slate-300' : 'bg-slate-50 border-transparent text-slate-300 cursor-not-allowed'}`}><CheckCircle2 size={14} /> QA</button>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

interface ImpactMappingProps {
  iteration: Iteration;
  components: BusinessComponent[];
  currentUserTeam: Team;
  isAnalyzing: boolean;
  onAnalyze: () => void;
  onAddImpact: (impact: Partial<ImpactItem>) => void;
  onToggleApproval: (id: string, reject: boolean) => void;
  onAddProposal?: (p: ProductProposal) => void;
  onUpdateProposal?: (p: ProductProposal) => void;
}

const ImpactMapping: React.FC<ImpactMappingProps> = ({
  iteration, components, currentUserTeam, isAnalyzing, onAnalyze, onAddImpact, onToggleApproval, onAddProposal, onUpdateProposal
}) => {
  const [activeView, setActiveView] = useState<'IMPACTS' | 'PROPOSALS'>('PROPOSALS');
  const [isAddingLegacy, setIsAddingLegacy] = useState(false);
  const [isAddingProposal, setIsAddingProposal] = useState(false);
  
  const [selectedProposal, setSelectedProposal] = useState<ProductProposal | null>(null);
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [type, setType] = useState<ImpactType>(ImpactType.FRONTEND);
  const [severity, setSeverity] = useState<ImpactSeverity>(ImpactSeverity.LOW);
  const [selectedComps, setSelectedComps] = useState<string[]>([]);
  
  // Proposal Creation State
  const [propTitle, setPropTitle] = useState('');
  const [propDesc, setPropDesc] = useState('');
  const [propPrd, setPropPrd] = useState('');
  const [propInitialComp, setPropInitialComp] = useState(''); // Mandatory Mapping

  const handleSaveLegacy = () => {
    if (!title) return;
    onAddImpact({ title, description: desc, type, severity, affectedComponentIds: selectedComps });
    setIsAddingLegacy(false);
    setTitle(''); setDesc(''); setSelectedComps([]);
  };

  const handleCreateProposal = () => {
      if(!propTitle) {
          alert('Proposal Title is required');
          return;
      }
      if(!propInitialComp) {
          alert('Mandatory: Map at least one Business Component to this proposal.');
          return;
      }

      const initialImpact: ComponentImpact = {
          componentId: propInitialComp,
          description: 'Initial mapping',
          devApproach: '',
          emApproved: false,
          qaApproved: false
      };

      const newProp: ProductProposal = {
          id: Math.random().toString(36).substr(2, 9),
          title: propTitle,
          description: propDesc,
          prdLink: propPrd,
          impacts: [initialImpact], // Created with one impact mandatory
          createdAt: Date.now(),
          createdBy: currentUserTeam
      };
      onAddProposal?.(newProp);
      setIsAddingProposal(false);
      setPropTitle(''); setPropDesc(''); setPropPrd(''); setPropInitialComp('');
      setSelectedProposal(newProp);
  };

  const handleProposalUpdate = (updated: ProductProposal) => {
      onUpdateProposal?.(updated);
      setSelectedProposal(updated);
  };

  const getSeverityBadge = (sev: ImpactSeverity) => {
    switch (sev) {
      case 'BLOCKER': return 'bg-red-100 text-red-700 border-red-200';
      case 'HIGH': return 'bg-orange-100 text-orange-700 border-orange-200';
      case 'MEDIUM': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      default: return 'bg-blue-100 text-blue-700 border-blue-200';
    }
  };

  const getProposalStatus = (p: ProductProposal) => {
      if (!p.impacts || p.impacts.length === 0) return { label: 'DRAFT', color: 'bg-slate-100 text-slate-500' };
      const allReady = p.impacts.every(i => i.emApproved && i.qaApproved);
      if (allReady) return { label: 'DEV READY', color: 'bg-emerald-100 text-emerald-700 border-emerald-200' };
      const someApproved = p.impacts.some(i => i.emApproved || i.qaApproved);
      if (someApproved) return { label: 'IN REVIEW', color: 'bg-amber-100 text-amber-700 border-amber-200' };
      return { label: 'ASSESSMENT', color: 'bg-blue-100 text-blue-700 border-blue-200' };
  }

  const inputClass = "w-full bg-white text-slate-900 border border-slate-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500 outline-none";
  const labelClass = "block text-xs font-bold text-slate-500 uppercase mb-1.5";

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex gap-1 bg-slate-200 p-1 rounded-lg w-fit">
          <button onClick={() => setActiveView('PROPOSALS')} className={`px-4 py-2 rounded-md text-sm font-bold transition-all ${activeView === 'PROPOSALS' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>Product Proposals</button>
          <button onClick={() => setActiveView('IMPACTS')} className={`px-4 py-2 rounded-md text-sm font-bold transition-all ${activeView === 'IMPACTS' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>Ad-hoc Impacts</button>
      </div>

      {activeView === 'PROPOSALS' ? (
          <div className="space-y-4">
              <div className="flex justify-between items-center bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                  <div>
                      <h3 className="font-bold text-slate-800">Feature Proposals</h3>
                      <p className="text-xs text-slate-500">Map PRDs to system components.</p>
                  </div>
                  <button onClick={() => setIsAddingProposal(true)} className="flex items-center gap-2 px-5 py-2.5 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors shadow-md"><Plus size={18} /> New Proposal</button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {(!iteration.proposals || iteration.proposals.length === 0) ? (
                      <div className="col-span-3 text-center py-20 text-slate-400 italic bg-white rounded-xl border border-dashed border-slate-300">No proposals found.</div>
                  ) : (
                      iteration.proposals.map(prop => {
                          const status = getProposalStatus(prop);
                          const readyCount = prop.impacts ? prop.impacts.filter(i => i.emApproved && i.qaApproved).length : 0;
                          const totalCount = prop.impacts ? prop.impacts.length : 0;
                          return (
                              <div key={prop.id} className="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-lg transition-all flex flex-col group">
                                  <div className="p-5 flex-1">
                                      <div className="flex justify-between items-start mb-3">
                                          <div className={`px-2 py-0.5 rounded text-[10px] font-bold border ${status.color}`}>{status.label}</div>
                                          <div className="text-[10px] text-slate-400">{new Date(prop.createdAt).toLocaleDateString()}</div>
                                      </div>
                                      <h3 className="font-bold text-slate-900 mb-2 leading-tight group-hover:text-indigo-600 transition-colors">{prop.title}</h3>
                                      <p className="text-sm text-slate-500 line-clamp-3 mb-4">{prop.description}</p>
                                      <div className="space-y-2">
                                          <div className="flex justify-between text-xs font-bold text-slate-600"><span>Readiness</span><span>{readyCount}/{totalCount} Components</span></div>
                                          <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden"><div className="bg-indigo-500 h-full transition-all duration-500" style={{ width: totalCount > 0 ? `${(readyCount/totalCount)*100}%` : '0%' }}/></div>
                                      </div>
                                  </div>
                                  <div className="p-4 border-t border-slate-50 bg-slate-50/50 rounded-b-xl flex justify-between items-center">
                                      <div className="flex -space-x-2">
                                          {prop.impacts && prop.impacts.slice(0,3).map((i, idx) => (
                                              <div key={idx} className="w-6 h-6 rounded-full bg-white border border-slate-200 flex items-center justify-center text-[10px] font-bold text-slate-500" title={components.find(c => c.id === i.componentId)?.name}>{components.find(c => c.id === i.componentId)?.name.charAt(0)}</div>
                                          ))}
                                          {prop.impacts && prop.impacts.length > 3 && <div className="w-6 h-6 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-[8px] text-slate-500">+{prop.impacts.length-3}</div>}
                                      </div>
                                      <button onClick={() => setSelectedProposal(prop)} className="text-sm font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1">Manage <ChevronDown size={14} className="-rotate-90" /></button>
                                  </div>
                              </div>
                          );
                      })
                  )}
              </div>
          </div>
      ) : (
          <div className="space-y-6">
              <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                <div className="flex items-center gap-3 w-full md:w-auto"><div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg"><Filter size={20} /></div><div><div className="text-sm font-bold text-slate-800">Impact Log</div><div className="text-xs text-slate-500">{iteration.impacts.length} items logged</div></div></div>
                <div className="flex items-center gap-3 w-full md:w-auto">
                    <button onClick={onAnalyze} disabled={isAnalyzing} className="flex-1 md:flex-none flex items-center justify-center gap-2 px-5 py-2.5 bg-gradient-to-r from-violet-600 to-indigo-600 text-white rounded-lg hover:shadow-lg hover:shadow-indigo-200 transition-all disabled:opacity-70 font-bold text-sm">{isAnalyzing ? <span className="animate-pulse">Analyzing...</span> : <><BrainCircuit size={18} /> AI Suggest</>}</button>
                    <button onClick={() => setIsAddingLegacy(true)} className="flex-1 md:flex-none flex items-center justify-center gap-2 px-5 py-2.5 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors font-bold text-sm shadow-lg shadow-slate-200"><Plus size={18} /> Log Impact</button>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-4">
                {iteration.impacts.length === 0 ? <div className="text-center py-20 bg-white rounded-xl border border-dashed border-slate-300"><div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4"><BrainCircuit className="text-slate-400" size={32} /></div><h3 className="text-lg font-bold text-slate-700">No impacts recorded</h3><p className="text-slate-500 mt-2">Use AI Suggest or log impacts manually.</p></div> : iteration.impacts.map(impact => (
                    <div key={impact.id} className={`group bg-white rounded-xl border p-6 shadow-sm hover:shadow-md transition-all relative overflow-hidden ${impact.status === 'REJECTED' ? 'border-red-200' : 'border-slate-200'}`}>
                       {impact.status === 'REJECTED' && <div className="absolute top-0 right-0 bg-red-500 text-white text-[10px] font-bold px-2 py-1 rounded-bl-lg">REJECTED</div>}
                       {impact.status === 'APPROVED' && <div className="absolute top-0 right-0 bg-emerald-500 text-white text-[10px] font-bold px-2 py-1 rounded-bl-lg">APPROVED</div>}
                       <div className="flex flex-col md:flex-row gap-6">
                          <div className="flex-1">
                             <div className="flex items-center gap-3 mb-3"><span className={`px-2.5 py-1 rounded text-[10px] font-bold border uppercase tracking-wide ${impact.type === 'FRONTEND' ? 'bg-pink-50 text-pink-700 border-pink-200' : 'bg-indigo-50 text-indigo-700 border-indigo-200'}`}>{impact.type}</span><span className={`px-2.5 py-1 rounded text-[10px] font-bold border uppercase tracking-wide ${getSeverityBadge(impact.severity)}`}>{impact.severity}</span></div>
                             <h3 className="text-lg font-bold text-slate-900 mb-1">{impact.title}</h3>
                             <p className="text-slate-600 text-sm leading-relaxed">{impact.description}</p>
                             <div className="mt-4 flex flex-wrap gap-2">{impact.affectedComponentIds.map(cid => { const comp = components.find(c => c.id === cid); return comp ? <span key={cid} className="px-2 py-1 bg-slate-100 text-slate-600 text-xs font-medium rounded border border-slate-200">{comp.name}</span> : null; })}</div>
                          </div>
                          <div className="w-full md:w-64 border-t md:border-t-0 md:border-l border-slate-100 pt-4 md:pt-0 md:pl-6 flex flex-col justify-between">
                              <div><div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Approval Chain</div><div className="space-y-2">{impact.requiredApprovals.map(team => { const approved = impact.approvals.includes(team); return <div key={team} className="flex items-center justify-between text-sm"><span className={`font-medium ${approved ? 'text-emerald-700' : 'text-slate-500'}`}>{team}</span>{approved ? <CheckCircle2 size={16} className="text-emerald-500" /> : <div className="w-4 h-4 rounded-full border-2 border-slate-200" />}</div> })}</div></div>
                              <div className="mt-6 pt-4 border-t border-slate-50">{impact.status === ApprovalStatus.PENDING && (impact.requiredApprovals.includes(currentUserTeam) && !impact.approvals.includes(currentUserTeam) ? <div className="flex gap-2"><button onClick={() => onToggleApproval(impact.id, true)} className="flex-1 py-2 text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors">Reject</button><button onClick={() => onToggleApproval(impact.id, false)} className="flex-1 py-2 text-xs font-bold text-emerald-600 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-colors">Approve</button></div> : impact.approvals.includes(currentUserTeam) ? <div className="text-center text-xs text-emerald-600 font-bold bg-emerald-50 py-2 rounded-lg">You approved this</div> : <div className="text-center text-xs text-slate-400 italic bg-slate-50 py-2 rounded-lg">Waiting on others</div>)}</div>
                          </div>
                       </div>
                    </div>
                  ))}
              </div>
          </div>
      )}

      {selectedProposal && <ProposalEditor proposal={selectedProposal} components={components} onClose={() => setSelectedProposal(null)} onUpdate={handleProposalUpdate}/>}
      
      {/* Create Proposal Modal */}
      {isAddingProposal && (
         <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg animate-fade-in-up">
               <div className="p-6 border-b border-slate-100"><h3 className="text-xl font-bold text-slate-900">New Product Proposal</h3></div>
               <div className="p-6 space-y-4">
                  <div><label className={labelClass}>Proposal Title</label><input className={inputClass} value={propTitle} onChange={e => setPropTitle(e.target.value)} placeholder="e.g. Loyalty Points Integration" /></div>
                  <div><label className={labelClass}>Description / Goal</label><textarea className={inputClass} rows={3} value={propDesc} onChange={e => setPropDesc(e.target.value)} placeholder="Business goal..." /></div>
                  <div><label className={labelClass}>PRD Link (Google Doc / Confluence)</label><input className={inputClass} value={propPrd} onChange={e => setPropPrd(e.target.value)} placeholder="https://..." /></div>
                  <div>
                      <label className={labelClass}>Primary Component Impact (Mandatory)</label>
                      <select className={inputClass} value={propInitialComp} onChange={e => setPropInitialComp(e.target.value)}>
                          <option value="">-- Select Main Component --</option>
                          {components.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                      </select>
                  </div>
               </div>
               <div className="p-6 border-t border-slate-100 flex justify-end gap-3 bg-slate-50 rounded-b-2xl"><button onClick={() => setIsAddingProposal(false)} className="px-6 py-2.5 bg-white text-slate-600 font-bold rounded-lg border border-slate-300 hover:bg-slate-50 transition-colors">Cancel</button><button onClick={handleCreateProposal} className="px-6 py-2.5 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-700 transition-colors shadow-sm">Create & Map</button></div>
            </div>
         </div>
      )}
      
      {/* Add Legacy Impact Modal - Same logic as before */}
      {isAddingLegacy && (
         <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl animate-fade-in-up">
               <div className="p-6 border-b border-slate-100"><h3 className="text-xl font-bold text-slate-900">Log Ad-hoc Impact</h3></div>
               <div className="p-6 space-y-4">
                  <div><label className={labelClass}>Title</label><input className={inputClass} value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. API Schema Change" /></div>
                  <div><label className={labelClass}>Description</label><textarea className={inputClass} rows={3} value={desc} onChange={e => setDesc(e.target.value)} placeholder="What is changing and why?" /></div>
                  <div className="grid grid-cols-2 gap-4"><div><label className={labelClass}>Type</label><select className={inputClass} value={type} onChange={e => setType(e.target.value as ImpactType)}><option value={ImpactType.FRONTEND}>Frontend</option><option value={ImpactType.BACKEND}>Backend</option></select></div><div><label className={labelClass}>Severity</label><select className={inputClass} value={severity} onChange={e => setSeverity(e.target.value as ImpactSeverity)}><option value={ImpactSeverity.LOW}>Low</option><option value={ImpactSeverity.MEDIUM}>Medium</option><option value={ImpactSeverity.HIGH}>High</option><option value={ImpactSeverity.BLOCKER}>Blocker</option></select></div></div>
                  <div><label className={labelClass}>Affected Components</label><div className="flex flex-wrap gap-2 p-3 bg-slate-50 rounded-lg border border-slate-100 max-h-32 overflow-y-auto">{components.map(c => (<button key={c.id} onClick={() => setSelectedComps(prev => prev.includes(c.id) ? prev.filter(id => id !== c.id) : [...prev, c.id])} className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-all ${selectedComps.includes(c.id) ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm' : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300'}`}>{c.name}</button>))}</div></div>
               </div>
               <div className="p-6 border-t border-slate-100 flex justify-end gap-3 bg-slate-50 rounded-b-2xl"><button onClick={() => setIsAddingLegacy(false)} className="px-6 py-2.5 bg-white text-slate-600 font-bold rounded-lg border border-slate-300 hover:bg-slate-50 transition-colors">Cancel</button><button onClick={handleSaveLegacy} className="px-6 py-2.5 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-700 transition-colors shadow-sm">Log Impact</button></div>
            </div>
         </div>
      )}
    </div>
  );
};

export default ImpactMapping;