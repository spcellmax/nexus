import React, { useState } from 'react';
import { FolderTree, Plus, BookOpen, Layers, Link as LinkIcon, ChevronRight, ChevronDown, List, GitBranch } from 'lucide-react';
import { BusinessComponent, Team, Release, Document } from '../types';
import { ALL_TEAMS } from '../constants';
import ReleaseLog from './ReleaseLog';

interface ComponentsRegistryProps {
  components: BusinessComponent[];
  onAddComponent: (c: BusinessComponent) => void;
  // Release Props
  releases: Release[];
  docs: Document[];
  onAddRelease: (r: Release) => void;
}

const ComponentsRegistry: React.FC<ComponentsRegistryProps> = ({ components, onAddComponent, releases, docs, onAddRelease }) => {
  const [activeTab, setActiveTab] = useState<'HIERARCHY' | 'RELEASES'>('HIERARCHY');
  
  // Existing Tree State
  const [isAdding, setIsAdding] = useState(false);
  const [expandedNodes, setExpandedNodes] = useState<string[]>([]);
  const [selectedComponent, setSelectedComponent] = useState<BusinessComponent | null>(null);

  // Form State
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newParentId, setNewParentId] = useState<string>('');
  const [newTechStack, setNewTechStack] = useState('');
  const [newDocUrl, setNewDocUrl] = useState('');

  const toggleExpand = (id: string) => {
    setExpandedNodes(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  const handleSave = () => {
    if (!newName) return;
    const newComp: BusinessComponent = {
      id: Math.random().toString(36).substr(2, 9),
      name: newName,
      description: newDesc,
      // owner is now optional and removed from form
      parentId: newParentId || undefined,
      techStack: newTechStack,
      docUrl: newDocUrl,
      dependencies: []
    };
    onAddComponent(newComp);
    setIsAdding(false);
    resetForm();
  };

  const resetForm = () => {
    setNewName(''); setNewDesc(''); setNewParentId(''); setNewTechStack(''); setNewDocUrl('');
  };

  const inputClass = "w-full bg-white text-slate-900 border border-slate-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500 outline-none";
  const labelClass = "block text-xs font-bold text-slate-500 uppercase mb-1.5";

  // Render Component Tree Node
  const renderNode = (comp: BusinessComponent, level: number) => {
    const children = components.filter(c => c.parentId === comp.id);
    const hasChildren = children.length > 0;
    const isExpanded = expandedNodes.includes(comp.id);
    const isSelected = selectedComponent?.id === comp.id;

    return (
      <div key={comp.id} className="select-none">
        <div 
          className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors border border-transparent ${isSelected ? 'bg-indigo-50 border-indigo-200' : 'hover:bg-slate-50'}`}
          style={{ marginLeft: `${level * 24}px` }}
          onClick={() => setSelectedComponent(comp)}
        >
          <button 
            onClick={(e) => { e.stopPropagation(); toggleExpand(comp.id); }}
            className={`p-1 rounded hover:bg-slate-200 text-slate-400 ${hasChildren ? 'visible' : 'invisible'}`}
          >
            {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
          </button>
          
          <div className={`p-1.5 rounded text-indigo-600 bg-indigo-50`}>
            {hasChildren ? <FolderTree size={18} /> : <Layers size={18} />}
          </div>
          
          <div className="flex-1 min-w-0">
            <div className="font-semibold text-slate-800 text-sm truncate">{comp.name}</div>
            <div className="text-[10px] text-slate-500 truncate">{comp.owner || 'No Owner'}</div>
          </div>
        </div>

        {isExpanded && children.map(child => renderNode(child, level + 1))}
      </div>
    );
  };

  const rootComponents = components.filter(c => !c.parentId);

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] animate-fade-in">
      
      {/* Sub-Navigation */}
      <div className="flex gap-4 mb-6 border-b border-slate-200 pb-2">
         <button 
           onClick={() => setActiveTab('HIERARCHY')}
           className={`pb-2 px-1 text-sm font-bold transition-all ${activeTab === 'HIERARCHY' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-500 hover:text-indigo-500'}`}
         >
           Component Map
         </button>
         <button 
           onClick={() => setActiveTab('RELEASES')}
           className={`pb-2 px-1 text-sm font-bold transition-all ${activeTab === 'RELEASES' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-500 hover:text-indigo-500'}`}
         >
           Release Log
         </button>
      </div>

      {activeTab === 'RELEASES' ? (
        <ReleaseLog 
          releases={releases} 
          components={components} 
          docs={docs} 
          onAddRelease={onAddRelease}
          onUpdateRelease={() => {}} 
        />
      ) : (
        <div className="flex flex-col lg:flex-row gap-6 h-full overflow-hidden">
          {/* Tree View Sidebar */}
          <div className="w-full lg:w-1/3 bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h3 className="font-bold text-slate-800">Component Hierarchy</h3>
              <button 
                onClick={() => setIsAdding(true)} 
                className="p-2 bg-slate-900 text-white rounded-lg hover:bg-slate-700 transition-colors"
                title="Add Component"
              >
                <Plus size={16} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-2 space-y-1">
              {rootComponents.map(c => renderNode(c, 0))}
              {rootComponents.length === 0 && (
                <div className="text-center p-8 text-slate-400 text-sm">
                  No components registered.
                </div>
              )}
            </div>
          </div>

          {/* Detail View */}
          <div className="flex-1 bg-white rounded-xl border border-slate-200 shadow-sm p-8 overflow-y-auto">
            {selectedComponent ? (
              <div className="space-y-8 animate-fade-in">
                <div className="flex justify-between items-start">
                  <div>
                    <div className="flex items-center gap-3 mb-2">
                        <h2 className="text-3xl font-bold text-slate-900">{selectedComponent.name}</h2>
                        {selectedComponent.owner && (
                            <span className="px-2.5 py-1 bg-slate-100 text-slate-600 text-xs font-bold rounded-full border border-slate-200 uppercase tracking-wide">
                            {selectedComponent.owner}
                            </span>
                        )}
                    </div>
                    <p className="text-lg text-slate-600 leading-relaxed max-w-2xl">{selectedComponent.description}</p>
                  </div>
                  {selectedComponent.docUrl && (
                    <a 
                      href={selectedComponent.docUrl} 
                      target="_blank" 
                      rel="noreferrer"
                      className="flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-700 font-medium rounded-lg hover:bg-indigo-100 transition-colors"
                    >
                      <BookOpen size={18} />
                      Documentation
                    </a>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="bg-slate-50 p-6 rounded-xl border border-slate-100">
                      <h4 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                        <Layers size={18} className="text-indigo-500" /> Technical Details
                      </h4>
                      <div className="space-y-4">
                        <div>
                            <span className="text-xs font-bold text-slate-400 uppercase block mb-1">Tech Stack</span>
                            <div className="text-sm font-medium text-slate-700">{selectedComponent.techStack || 'Not specified'}</div>
                        </div>
                        <div>
                            <span className="text-xs font-bold text-slate-400 uppercase block mb-1">Dependencies</span>
                            {selectedComponent.dependencies && selectedComponent.dependencies.length > 0 ? (
                              <div className="flex flex-wrap gap-2">
                                {selectedComponent.dependencies.map((dep, idx) => (
                                  <span key={idx} className="px-2 py-1 bg-white border border-slate-200 rounded text-xs text-slate-600">{dep}</span>
                                ))}
                              </div>
                            ) : <span className="text-sm text-slate-400 italic">No external dependencies</span>}
                        </div>
                      </div>
                  </div>

                  <div className="bg-slate-50 p-6 rounded-xl border border-slate-100">
                      <h4 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                        <LinkIcon size={18} className="text-indigo-500" /> Relationships
                      </h4>
                      <div className="space-y-2">
                        <div className="text-sm text-slate-600">
                            <span className="font-semibold">Parent: </span>
                            {selectedComponent.parentId ? 
                              components.find(c => c.id === selectedComponent.parentId)?.name 
                              : <span className="italic text-slate-400">Root Component</span>
                            }
                        </div>
                        <div className="text-sm text-slate-600">
                            <span className="font-semibold">Children: </span>
                            {components.filter(c => c.parentId === selectedComponent.id).length > 0 ? (
                              <ul className="list-disc list-inside mt-1 ml-1 text-slate-600">
                                  {components.filter(c => c.parentId === selectedComponent.id).map(c => <li key={c.id}>{c.name}</li>)}
                              </ul>
                            ) : <span className="italic text-slate-400">None</span>}
                        </div>
                      </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-slate-400">
                <Layers size={64} className="mb-4 opacity-20" />
                <p className="text-lg font-medium">Select a component to view details</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Add Modal */}
      {isAdding && (
         <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl animate-fade-in-up">
               <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                  <h3 className="text-xl font-bold text-slate-900">Register Business Component</h3>
                  <button onClick={() => setIsAdding(false)}><Plus size={24} className="rotate-45 text-slate-400" /></button>
               </div>
               <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="md:col-span-2">
                      <label className={labelClass}>Component Name</label>
                      <input className={inputClass} value={newName} onChange={e => setNewName(e.target.value)} placeholder="e.g. User Auth Service" />
                  </div>
                  <div className="md:col-span-2">
                      <label className={labelClass}>Description</label>
                      <textarea className={inputClass} rows={3} value={newDesc} onChange={e => setNewDesc(e.target.value)} placeholder="Explain the responsibility..." />
                  </div>
                  <div>
                      <label className={labelClass}>Parent Component</label>
                      <select className={inputClass} value={newParentId} onChange={e => setNewParentId(e.target.value)}>
                          <option value="">(None - Root Level)</option>
                          {components.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                      </select>
                  </div>
                  {/* Owner field removed as per requirement 5 */}
                  <div className="md:col-span-2">
                      <label className={labelClass}>Tech Stack</label>
                      <input className={inputClass} value={newTechStack} onChange={e => setNewTechStack(e.target.value)} placeholder="e.g. Node, React" />
                  </div>
                  <div className="md:col-span-2">
                      <label className={labelClass}>Documentation URL</label>
                      <input className={inputClass} value={newDocUrl} onChange={e => setNewDocUrl(e.target.value)} placeholder="https://..." />
                  </div>
               </div>
               <div className="p-6 border-t border-slate-100 flex justify-end gap-3 bg-slate-50 rounded-b-2xl">
                   <button onClick={() => setIsAdding(false)} className="px-6 py-2.5 bg-white text-slate-600 font-bold rounded-lg border border-slate-300 hover:bg-slate-50 transition-colors">Cancel</button>
                   <button onClick={handleSave} className="px-6 py-2.5 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-700 transition-colors shadow-sm">Register Component</button>
               </div>
            </div>
         </div>
      )}
    </div>
  );
};

export default ComponentsRegistry;