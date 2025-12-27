import React, { useState } from 'react';
import { Bug, Link as LinkIcon, ExternalLink, Plus, AlertCircle } from 'lucide-react';
import { JiraBug, BusinessComponent } from '../types';

interface BugTrackerProps {
  bugs: JiraBug[];
  components: BusinessComponent[];
  onAddBug: (bug: JiraBug) => void;
}

const BugTracker: React.FC<BugTrackerProps> = ({ bugs, components, onAddBug }) => {
  const [isAdding, setIsAdding] = useState(false);
  
  // Form State
  const [jiraKey, setJiraKey] = useState('');
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [priority, setPriority] = useState<'LOW'|'MEDIUM'|'HIGH'|'CRITICAL'>('MEDIUM');
  const [compId, setCompId] = useState('');

  const handleAdd = () => {
    if(!jiraKey || !title || !compId) return;
    onAddBug({
        id: Math.random().toString(36).substr(2,9),
        jiraKey,
        title,
        url: url || '#',
        status: 'OPEN',
        priority,
        affectedComponentId: compId
    });
    setIsAdding(false);
    setJiraKey(''); setTitle(''); setUrl(''); setCompId('');
  };

  const getPriorityStyle = (p: string) => {
    switch (p) {
      case 'CRITICAL': return 'text-red-700 bg-red-100 border-red-200';
      case 'HIGH': return 'text-orange-700 bg-orange-100 border-orange-200';
      case 'MEDIUM': return 'text-yellow-700 bg-yellow-100 border-yellow-200';
      default: return 'text-blue-700 bg-blue-100 border-blue-200';
    }
  };

  const inputClass = "w-full bg-white text-slate-900 border border-slate-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500 outline-none";
  const labelClass = "block text-xs font-bold text-slate-500 uppercase mb-1.5";

  return (
    <div className="space-y-6 animate-fade-in">
       <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-3">
            <Bug className="text-indigo-600" /> Issue Tracking
          </h2>
          <p className="text-slate-500 mt-1">Link external Jira tickets to business components for traceability.</p>
        </div>
        <button 
            onClick={() => setIsAdding(true)}
            className="flex items-center gap-2 px-5 py-2.5 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors shadow-lg shadow-slate-200"
        >
            <Plus size={18} /> Link Jira Ticket
        </button>
      </div>

      <div className="grid gap-4">
        {bugs.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-xl border border-dashed border-slate-300">
                <div className="mx-auto w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                    <LinkIcon className="text-slate-400" size={32} />
                </div>
                <h3 className="text-lg font-medium text-slate-700">No linked issues</h3>
                <p className="text-slate-500 max-w-md mx-auto mt-2">Link a Jira ticket to a component to track known issues.</p>
            </div>
        ) : (
            bugs.map(bug => {
                const component = components.find(c => c.id === bug.affectedComponentId);
                return (
                    <div key={bug.id} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-4 justify-between items-start md:items-center hover:shadow-md transition-all group">
                        <div className="flex items-start gap-4">
                            <div className={`mt-1 p-2 rounded-lg ${bug.status === 'RESOLVED' ? 'bg-emerald-100 text-emerald-600' : 'bg-red-50 text-red-500'}`}>
                                <AlertCircle size={24} />
                            </div>
                            <div>
                                <div className="flex items-center gap-3 mb-1">
                                    <span className="font-mono text-xs font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">{bug.jiraKey}</span>
                                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded border uppercase tracking-wider ${getPriorityStyle(bug.priority)}`}>
                                        {bug.priority}
                                    </span>
                                    <span className="text-[10px] font-bold px-2 py-0.5 rounded border bg-slate-50 text-slate-600 border-slate-200 uppercase tracking-wider">
                                        {bug.status}
                                    </span>
                                </div>
                                <h4 className="font-bold text-slate-800 text-lg group-hover:text-indigo-600 transition-colors">{bug.title}</h4>
                                {component && (
                                    <div className="flex items-center gap-1.5 mt-2 text-sm text-slate-500">
                                        <LinkIcon size={14} />
                                        <span>Affects: <span className="font-medium text-slate-700">{component.name}</span></span>
                                    </div>
                                )}
                            </div>
                        </div>
                        <a 
                            href={bug.url} 
                            target="_blank" 
                            rel="noreferrer"
                            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-600 bg-slate-50 border border-slate-200 rounded-lg hover:bg-indigo-50 hover:text-indigo-600 hover:border-indigo-200 transition-all"
                        >
                            Open in Jira <ExternalLink size={14} />
                        </a>
                    </div>
                )
            })
        )}
      </div>

      {/* Add Modal */}
      {isAdding && (
         <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg animate-fade-in-up">
               <div className="p-6 border-b border-slate-100">
                  <h3 className="text-xl font-bold text-slate-900">Link Jira Ticket</h3>
               </div>
               <div className="p-6 space-y-4">
                  <div>
                      <label className={labelClass}>Jira Key</label>
                      <input className={inputClass} value={jiraKey} onChange={e => setJiraKey(e.target.value)} placeholder="PROJ-123" />
                  </div>
                  <div>
                      <label className={labelClass}>Summary / Title</label>
                      <input className={inputClass} value={title} onChange={e => setTitle(e.target.value)} placeholder="Bug description..." />
                  </div>
                   <div>
                      <label className={labelClass}>Jira URL</label>
                      <input className={inputClass} value={url} onChange={e => setUrl(e.target.value)} placeholder="https://jira..." />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                       <div>
                          <label className={labelClass}>Priority</label>
                          <select className={inputClass} value={priority} onChange={e => setPriority(e.target.value as any)}>
                              <option value="LOW">Low</option>
                              <option value="MEDIUM">Medium</option>
                              <option value="HIGH">High</option>
                              <option value="CRITICAL">Critical</option>
                          </select>
                      </div>
                      <div>
                          <label className={labelClass}>Affected Component</label>
                          <select className={inputClass} value={compId} onChange={e => setCompId(e.target.value)}>
                              <option value="">Select...</option>
                              {components.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                          </select>
                      </div>
                  </div>
               </div>
               <div className="p-6 border-t border-slate-100 flex justify-end gap-3 bg-slate-50 rounded-b-2xl">
                   <button onClick={() => setIsAdding(false)} className="px-6 py-2.5 bg-white text-slate-600 font-bold rounded-lg border border-slate-300 hover:bg-slate-50 transition-colors">Cancel</button>
                   <button onClick={handleAdd} className="px-6 py-2.5 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-700 transition-colors shadow-sm">Link Ticket</button>
               </div>
            </div>
         </div>
      )}
    </div>
  );
};

export default BugTracker;