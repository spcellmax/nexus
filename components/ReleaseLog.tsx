import React, { useState } from 'react';
import { Rocket, Calendar, Tag, Link as LinkIcon, Plus, CheckCircle2, CircleDashed, ArrowUpRight, ShieldCheck, Lock } from 'lucide-react';
import { Release, BusinessComponent, Document, QAChecklist } from '../types';

interface ReleaseLogProps {
  releases: Release[];
  components: BusinessComponent[];
  docs: Document[];
  onAddRelease: (r: Release) => void;
  onUpdateRelease: (r: Release) => void;
}

const ReleaseLog: React.FC<ReleaseLogProps> = ({ releases, components, docs, onAddRelease, onUpdateRelease }) => {
  const [isAdding, setIsAdding] = useState(false);
  
  // Form State
  const [version, setVersion] = useState('');
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [compId, setCompId] = useState('');
  const [status, setStatus] = useState<'PLANNED' | 'STAGING' | 'PRODUCTION'>('PLANNED');
  const [selectedDocs, setSelectedDocs] = useState<string[]>([]);

  // Checklist State for Editing
  const [activeRelease, setActiveRelease] = useState<Release | null>(null);

  const handleSave = () => {
    if(!version || !title || !compId) return;
    const newRelease: Release = {
        id: Math.random().toString(36).substr(2, 9),
        version,
        title,
        description: desc,
        componentId: compId,
        linkedDocIds: selectedDocs,
        status,
        releaseDate: Date.now(),
        qaChecklist: {
            regression: false,
            progression: false,
            staging: false,
            preProd: false,
            production: false,
            postRelease: false
        }
    };
    onAddRelease(newRelease);
    setIsAdding(false);
    resetForm();
  };

  const handleUpdateChecklist = (field: keyof QAChecklist) => {
      if(!activeRelease) return;
      
      // Ensure checklist exists if legacy data
      const currentChecklist = activeRelease.qaChecklist || {
          regression: false, progression: false, staging: false, preProd: false, production: false, postRelease: false
      };

      const updatedRelease = {
          ...activeRelease,
          qaChecklist: {
              ...currentChecklist,
              [field]: !currentChecklist[field]
          }
      };
      
      setActiveRelease(updatedRelease);
      onUpdateRelease(updatedRelease);
  };

  const handleStatusChange = (newStatus: 'PLANNED' | 'STAGING' | 'PRODUCTION') => {
      if (!activeRelease) return;
      
      if (newStatus === 'PRODUCTION') {
          const check = activeRelease.qaChecklist || {
              regression: false, progression: false, staging: false, preProd: false, production: false, postRelease: false
          };
          if (!check.regression || !check.progression || !check.staging || !check.preProd) {
              alert("Cannot move to PRODUCTION. Mandatory QA Sign-offs missing (Regression, Progression, Staging, Pre-Prod).");
              return;
          }
      }

      const updated = { ...activeRelease, status: newStatus };
      setActiveRelease(updated);
      onUpdateRelease(updated);
  };

  const resetForm = () => {
      setVersion(''); setTitle(''); setDesc(''); setCompId(''); setSelectedDocs([]); setStatus('PLANNED');
  };

  const getStatusColor = (s: string) => {
      switch(s) {
          case 'PRODUCTION': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
          case 'STAGING': return 'bg-blue-100 text-blue-700 border-blue-200';
          default: return 'bg-slate-100 text-slate-700 border-slate-200';
      }
  };

  const inputClass = "w-full bg-white text-slate-900 border border-slate-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500 outline-none";
  const labelClass = "block text-xs font-bold text-slate-500 uppercase mb-1.5";

  return (
    <div className="h-full animate-fade-in flex flex-col">
       <div className="flex justify-between items-center mb-6">
           <div>
               <h3 className="text-lg font-bold text-slate-800">Release Log</h3>
               <p className="text-sm text-slate-500">Track versioned changes and mandatory QA sign-offs.</p>
           </div>
           <button 
             onClick={() => setIsAdding(true)} 
             className="px-4 py-2 bg-slate-900 text-white rounded-lg flex items-center gap-2 text-sm font-bold shadow-lg shadow-slate-200 hover:bg-slate-800 transition-colors"
           >
               <Plus size={16} /> Plan Release
           </button>
       </div>

       <div className="flex gap-6 h-full overflow-hidden">
           {/* List */}
           <div className="w-1/2 overflow-y-auto space-y-4 pb-4">
               {releases.length === 0 ? (
                   <div className="text-center p-12 bg-white rounded-xl border border-dashed border-slate-300">
                       <Rocket className="mx-auto text-slate-300 mb-4" size={48} />
                       <p className="text-slate-500 font-medium">No releases recorded yet.</p>
                   </div>
               ) : (
                   releases.sort((a,b) => b.releaseDate - a.releaseDate).map(release => {
                       const comp = components.find(c => c.id === release.componentId);
                       return (
                           <div 
                                key={release.id} 
                                onClick={() => setActiveRelease(release)}
                                className={`bg-white p-6 rounded-xl border shadow-sm hover:shadow-md transition-all cursor-pointer ${activeRelease?.id === release.id ? 'border-indigo-500 ring-1 ring-indigo-500' : 'border-slate-200'}`}
                            >
                               <div className="flex justify-between items-start mb-4">
                                   <div className="flex items-center gap-3">
                                       <span className="text-xl font-mono font-bold text-slate-900">{release.version}</span>
                                       <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold border uppercase tracking-wide ${getStatusColor(release.status)}`}>
                                           {release.status}
                                       </span>
                                   </div>
                                   <div className="flex items-center gap-1.5 text-xs text-slate-400">
                                       <Calendar size={14} />
                                       {new Date(release.releaseDate).toLocaleDateString()}
                                   </div>
                               </div>
                               
                               <h4 className="text-lg font-bold text-slate-800 mb-2">{release.title}</h4>
                               <p className="text-slate-600 text-sm mb-4">{release.description}</p>

                               {comp && (
                                   <div className="flex items-center gap-2 text-xs font-medium text-slate-500 bg-slate-50 px-2 py-1 rounded w-fit">
                                       <Rocket size={12} /> {comp.name}
                                   </div>
                               )}
                           </div>
                       );
                   })
               )}
           </div>

           {/* Detail / Checklist */}
           <div className="w-1/2 bg-white rounded-xl border border-slate-200 shadow-sm p-6 overflow-y-auto">
               {activeRelease ? (
                   <div className="space-y-6">
                       <div className="border-b border-slate-100 pb-4">
                           <div className="flex justify-between items-center mb-2">
                               <h3 className="text-xl font-bold text-slate-900">QA Sign-off & Accountability</h3>
                               <div className="flex gap-2">
                                   {activeRelease.status !== 'PRODUCTION' && (
                                       <button 
                                            onClick={() => handleStatusChange('PRODUCTION')}
                                            className="flex items-center gap-2 px-3 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-bold hover:bg-emerald-700"
                                       >
                                           <ShieldCheck size={14} /> Promote to Production
                                       </button>
                                   )}
                                   {activeRelease.status === 'PLANNED' && (
                                       <button 
                                            onClick={() => handleStatusChange('STAGING')}
                                            className="flex items-center gap-2 px-3 py-1.5 bg-blue-600 text-white rounded-lg text-xs font-bold hover:bg-blue-700"
                                       >
                                           Promote to Staging
                                       </button>
                                   )}
                               </div>
                           </div>
                           <p className="text-sm text-slate-500">Mandatory checklist before release progression.</p>
                       </div>

                       <div className="space-y-4">
                           {/* Defensive coding: Ensure qaChecklist object exists before accessing props */}
                           <ChecklistItem 
                                label="Regression Testing" 
                                checked={activeRelease.qaChecklist?.regression || false} 
                                onChange={() => handleUpdateChecklist('regression')}
                                requiredFor="STAGING"
                           />
                           <ChecklistItem 
                                label="Progression Testing" 
                                checked={activeRelease.qaChecklist?.progression || false} 
                                onChange={() => handleUpdateChecklist('progression')}
                                requiredFor="STAGING"
                           />
                           <ChecklistItem 
                                label="Staging Build Verification" 
                                checked={activeRelease.qaChecklist?.staging || false} 
                                onChange={() => handleUpdateChecklist('staging')}
                                requiredFor="PRODUCTION"
                           />
                           <ChecklistItem 
                                label="Pre-production Build Verification" 
                                checked={activeRelease.qaChecklist?.preProd || false} 
                                onChange={() => handleUpdateChecklist('preProd')}
                                requiredFor="PRODUCTION"
                           />
                           <ChecklistItem 
                                label="Production Build Verification" 
                                checked={activeRelease.qaChecklist?.production || false} 
                                onChange={() => handleUpdateChecklist('production')}
                                requiredFor="POST"
                           />
                           <ChecklistItem 
                                label="Post-release Verification" 
                                checked={activeRelease.qaChecklist?.postRelease || false} 
                                onChange={() => handleUpdateChecklist('postRelease')}
                                requiredFor="POST"
                           />
                       </div>

                       <div className="mt-8 pt-4 border-t border-slate-100">
                           <h4 className="font-bold text-slate-700 text-sm mb-3">Linked Documentation</h4>
                           <div className="flex flex-wrap gap-2">
                               {activeRelease.linkedDocIds.map(docId => {
                                   const doc = docs.find(d => d.id === docId);
                                   return doc ? (
                                       <div key={docId} className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded text-xs text-slate-700 flex items-center gap-2">
                                           <LinkIcon size={12} /> {doc.title}
                                       </div>
                                   ) : null;
                               })}
                               {activeRelease.linkedDocIds.length === 0 && <span className="text-xs text-slate-400 italic">No linked documents</span>}
                           </div>
                       </div>
                   </div>
               ) : (
                   <div className="h-full flex flex-col items-center justify-center text-slate-400">
                       <ShieldCheck size={48} className="mb-4 opacity-20" />
                       <p className="font-medium">Select a release to view QA Checklist</p>
                   </div>
               )}
           </div>
       </div>

       {/* Add Modal */}
      {isAdding && (
         <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl animate-fade-in-up max-h-[90vh] overflow-y-auto">
               <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                  <h3 className="text-xl font-bold text-slate-900">Plan New Release</h3>
                  <button onClick={() => setIsAdding(false)}><Plus size={24} className="rotate-45 text-slate-400" /></button>
               </div>
               <div className="p-6 space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                      <div>
                          <label className={labelClass}>Version Identifier</label>
                          <input className={inputClass} value={version} onChange={e => setVersion(e.target.value)} placeholder="e.g. v1.2.0 or Sprint 24" />
                      </div>
                      <div>
                          <label className={labelClass}>Status</label>
                          <select className={inputClass} value={status} onChange={e => setStatus(e.target.value as any)}>
                              <option value="PLANNED">Planned</option>
                              {/* Direct to staging/prod prevented on creation usually, but keeping for flexibility if user is admin */}
                              <option value="STAGING">Staging / QA</option> 
                          </select>
                      </div>
                  </div>
                  <div>
                      <label className={labelClass}>Release Title</label>
                      <input className={inputClass} value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Q3 Performance Update" />
                  </div>
                  <div>
                      <label className={labelClass}>Description</label>
                      <textarea className={inputClass} rows={3} value={desc} onChange={e => setDesc(e.target.value)} placeholder="What is changing in this release?" />
                  </div>
                  <div>
                      <label className={labelClass}>Target Component</label>
                      <select className={inputClass} value={compId} onChange={e => setCompId(e.target.value)}>
                          <option value="">-- Select Component --</option>
                          {components.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                      </select>
                  </div>
                  <div>
                      <label className={labelClass}>Related Documentation</label>
                      <div className="p-3 border border-slate-200 rounded-lg max-h-40 overflow-y-auto bg-slate-50 space-y-2">
                          {docs.map(doc => (
                              <label key={doc.id} className="flex items-center gap-3 p-2 bg-white rounded border border-slate-100 cursor-pointer hover:border-indigo-300">
                                  <input 
                                    type="checkbox" 
                                    checked={selectedDocs.includes(doc.id)}
                                    onChange={(e) => {
                                        if(e.target.checked) setSelectedDocs([...selectedDocs, doc.id]);
                                        else setSelectedDocs(selectedDocs.filter(id => id !== doc.id));
                                    }}
                                    className="accent-indigo-600 w-4 h-4"
                                  />
                                  <span className="text-sm text-slate-700 font-medium truncate">{doc.title}</span>
                                  {doc.linkedComponentId === compId && <span className="text-[10px] bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded">Matches Component</span>}
                              </label>
                          ))}
                      </div>
                  </div>
               </div>
               <div className="p-6 border-t border-slate-100 flex justify-end gap-3 bg-slate-50 rounded-b-2xl">
                   <button onClick={() => setIsAdding(false)} className="px-6 py-2.5 bg-white text-slate-600 font-bold rounded-lg border border-slate-300 hover:bg-slate-50 transition-colors">Cancel</button>
                   <button onClick={handleSave} className="px-6 py-2.5 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-700 transition-colors shadow-sm">Create Release Log</button>
               </div>
            </div>
         </div>
      )}
    </div>
  );
};

const ChecklistItem = ({ label, checked, onChange, requiredFor }: { label: string, checked: boolean, onChange: () => void, requiredFor?: string }) => (
    <div 
        onClick={onChange}
        className={`flex items-center justify-between p-4 rounded-xl border transition-all cursor-pointer ${checked ? 'bg-emerald-50 border-emerald-200' : 'bg-white border-slate-200 hover:border-indigo-300'}`}
    >
        <div className="flex items-center gap-3">
            <div className={`w-6 h-6 rounded-full flex items-center justify-center border-2 transition-colors ${checked ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-300 bg-white'}`}>
                {checked && <CheckCircle2 size={14} />}
            </div>
            <span className={`font-bold text-sm ${checked ? 'text-emerald-900' : 'text-slate-700'}`}>{label}</span>
        </div>
        {requiredFor && !checked && (
            <span className="text-[10px] font-bold text-amber-600 bg-amber-50 px-2 py-1 rounded uppercase tracking-wider flex items-center gap-1">
                <Lock size={10} /> Required for {requiredFor}
            </span>
        )}
    </div>
);

export default ReleaseLog;