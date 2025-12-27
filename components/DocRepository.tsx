import React, { useState, useMemo } from 'react';
import { 
  FileText, 
  FolderOpen, 
  Plus, 
  Search, 
  Tag, 
  Clock, 
  Save, 
  Edit3, 
  X, 
  HelpCircle, 
  Link as LinkIcon, 
  ChevronRight, 
  ChevronDown, 
  Layers, 
  FolderTree, 
  LayoutGrid,
  Figma,
  ExternalLink
} from 'lucide-react';
import { Document, DocCategory, Team, BusinessComponent } from '../types';

interface DocRepositoryProps {
  docs: Document[];
  components: BusinessComponent[];
  onAddDoc: (doc: Document) => void;
  onUpdateDoc: (doc: Document) => void;
  currentUserTeam: Team;
}

const DocRepository: React.FC<DocRepositoryProps> = ({ docs, components, onAddDoc, onUpdateDoc, currentUserTeam }) => {
  // Navigation State
  const [activeComponentId, setActiveComponentId] = useState<string | 'ALL'>('ALL');
  const [expandedNodes, setExpandedNodes] = useState<string[]>([]);

  // Selection & Editor State
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  
  // Editor Fields
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [editCategory, setEditCategory] = useState<DocCategory>(DocCategory.OTHER);
  const [editTags, setEditTags] = useState('');
  const [editLinkedCompId, setEditLinkedCompId] = useState('');
  const [editFigmaUrl, setEditFigmaUrl] = useState('');

  // --- Helpers ---

  const toggleExpand = (id: string) => {
    setExpandedNodes(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  const getAllDescendantIds = (parentId: string): string[] => {
    const children = components.filter(c => c.parentId === parentId);
    return [parentId, ...children.flatMap(c => getAllDescendantIds(c.id))];
  };

  const filteredDocs = useMemo(() => {
    // Component Hierarchy Mode
    if (activeComponentId === 'ALL') return docs;
    
    // Include docs for the selected component AND all its children
    const relevantIds = getAllDescendantIds(activeComponentId);
    return docs.filter(d => d.linkedComponentId && relevantIds.includes(d.linkedComponentId));
  }, [docs, activeComponentId, components]);

  const selectedDoc = useMemo(() => docs.find(d => d.id === selectedDocId), [docs, selectedDocId]);

  const handleCreateNew = () => {
    setSelectedDocId(null);
    setIsEditing(true);
    setEditTitle('');
    setEditContent('');
    setEditCategory(DocCategory.OTHER);
    setEditTags('');
    setEditFigmaUrl('');
    // If a component is currently selected in the tree, default to it
    setEditLinkedCompId(activeComponentId !== 'ALL' ? activeComponentId : '');
  };

  const handleEditExisting = (doc: Document) => {
    setEditTitle(doc.title);
    setEditContent(doc.content);
    setEditCategory(doc.category);
    setEditTags(doc.tags.join(', '));
    setEditLinkedCompId(doc.linkedComponentId || '');
    setEditFigmaUrl(doc.figmaUrl || '');
    setIsEditing(true);
  };

  const handleSave = () => {
    if (!editTitle || !editContent) {
        alert("Title and Content are required.");
        return;
    }
    
    // Strict enforcement of ID mapping
    if (!editLinkedCompId) {
        alert("You must link this document to a System Component to ensure proper mapping.");
        return;
    }

    const tagsArray = editTags.split(',').map(t => t.trim()).filter(Boolean);
    
    if (selectedDocId && selectedDoc) {
      // Update
      onUpdateDoc({
        ...selectedDoc,
        title: editTitle,
        content: editContent,
        category: editCategory,
        tags: tagsArray,
        linkedComponentId: editLinkedCompId,
        figmaUrl: editFigmaUrl,
        lastUpdated: Date.now()
      });
    } else {
      // Create
      const newDoc: Document = {
        id: Math.random().toString(36).substr(2, 9),
        title: editTitle,
        content: editContent,
        category: editCategory,
        tags: tagsArray,
        linkedComponentId: editLinkedCompId,
        figmaUrl: editFigmaUrl,
        lastUpdated: Date.now(),
        authorTeam: currentUserTeam
      };
      onAddDoc(newDoc);
      setSelectedDocId(newDoc.id);
    }
    setIsEditing(false);
  };

  const getCategoryColor = (cat: DocCategory) => {
      switch(cat) {
          case DocCategory.API_DOC: return 'bg-blue-100 text-blue-700 border-blue-200';
          case DocCategory.PRD: return 'bg-purple-100 text-purple-700 border-purple-200';
          case DocCategory.FIGMA: return 'bg-pink-100 text-pink-700 border-pink-200';
          case DocCategory.QA_TEST: return 'bg-orange-100 text-orange-700 border-orange-200';
          default: return 'bg-slate-100 text-slate-700 border-slate-200';
      }
  };

  // --- Tree Renderer ---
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
      {/* Left Sidebar: Navigation */}
      <div className="w-72 bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
        {/* Sidebar Header */}
        <div className="p-4 border-b border-slate-100 bg-slate-50/50">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wide flex items-center gap-2">
                <FolderTree size={14} /> System Hierarchy
            </h3>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar p-2">
            <div className="space-y-1">
                 <button 
                    onClick={() => setActiveComponentId('ALL')}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs font-bold uppercase transition-colors flex items-center gap-2 ${activeComponentId === 'ALL' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-500 hover:bg-slate-50'}`}
                 >
                    <LayoutGrid size={14} /> All Components
                 </button>
                 <div className="mt-2 space-y-0.5">
                    {rootComponents.map(c => renderNode(c, 0))}
                 </div>
            </div>
        </div>
      </div>

      {/* Middle: Document List */}
      <div className="w-80 bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
            <div>
                <h3 className="font-bold text-slate-800 text-sm">Documents</h3>
                <div className="text-[10px] text-slate-500 font-medium uppercase mt-0.5">
                    {activeComponentId === 'ALL' ? 'Entire System' : components.find(c => c.id === activeComponentId)?.name}
                </div>
            </div>
            <button onClick={handleCreateNew} className="p-1.5 bg-slate-900 text-white rounded hover:bg-slate-700 transition-colors shadow-sm" title="New Document">
                <Plus size={16} />
            </button>
        </div>
        <div className="flex-1 overflow-y-auto custom-scrollbar">
           {filteredDocs.length === 0 ? (
               <div className="p-8 text-center text-slate-400 text-sm italic">
                   No documents found for this selection.
               </div>
           ) : (
               filteredDocs.map(doc => (
                   <div 
                      key={doc.id}
                      onClick={() => { setSelectedDocId(doc.id); setIsEditing(false); }}
                      className={`p-4 border-b border-slate-50 cursor-pointer hover:bg-slate-50 transition-colors group ${selectedDocId === doc.id ? 'bg-indigo-50/50 border-l-4 border-l-indigo-500' : ''}`}
                   >
                      <h4 className={`font-semibold text-sm mb-1 leading-snug ${selectedDocId === doc.id ? 'text-indigo-900' : 'text-slate-800'}`}>{doc.title}</h4>
                      <div className="flex items-center gap-2 mt-2">
                          <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase border ${getCategoryColor(doc.category)}`}>{doc.category}</span>
                          {doc.figmaUrl && <Figma size={12} className="text-pink-500" />}
                      </div>
                   </div>
               ))
           )}
        </div>
      </div>

      {/* Right: Content Viewer / Editor */}
      <div className="flex-1 bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col overflow-hidden relative">
          {isEditing ? (
              <div className="flex-1 flex flex-col h-full animate-fade-in-up">
                  <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                      <h3 className="font-bold text-slate-800">Editor</h3>
                      <div className="flex gap-2">
                          <button onClick={() => setIsEditing(false)} className="px-3 py-1.5 text-slate-600 text-sm font-medium hover:bg-slate-200 rounded">Cancel</button>
                          <button onClick={handleSave} className="px-3 py-1.5 bg-indigo-600 text-white text-sm font-bold rounded hover:bg-indigo-700 flex items-center gap-2 shadow-sm">
                             <Save size={14} /> Save
                          </button>
                      </div>
                  </div>
                  <div className="p-6 flex-1 overflow-y-auto space-y-4">
                      <input 
                         className="w-full text-2xl font-bold text-slate-800 placeholder:text-slate-300 outline-none border-b border-transparent focus:border-slate-200 pb-2 transition-colors bg-transparent"
                         placeholder="Document Title"
                         value={editTitle}
                         onChange={e => setEditTitle(e.target.value)}
                         autoFocus
                      />
                      <div className="grid grid-cols-2 gap-4">
                          <div>
                              <label className="text-xs font-bold text-slate-400 uppercase mb-1 block">Document Type</label>
                              <select 
                                 className="w-full p-2 bg-slate-50 rounded border border-slate-200 text-sm outline-none text-slate-900"
                                 value={editCategory}
                                 onChange={e => setEditCategory(e.target.value as DocCategory)}
                              >
                                  {Object.values(DocCategory).map(c => <option key={c} value={c}>{c}</option>)}
                              </select>
                          </div>
                          <div>
                              <label className="text-xs font-bold text-indigo-600 uppercase mb-1 block flex items-center gap-1">
                                <LinkIcon size={10} /> Linked Component (Required)
                              </label>
                              <select 
                                 className="w-full p-2 bg-indigo-50/30 rounded border border-indigo-200 text-sm outline-none text-slate-900 focus:border-indigo-500"
                                 value={editLinkedCompId}
                                 onChange={e => setEditLinkedCompId(e.target.value)}
                              >
                                  <option value="">-- Select Component --</option>
                                  {components.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                              </select>
                          </div>
                      </div>
                      <div>
                          <label className="text-xs font-bold text-slate-400 uppercase mb-1 block flex items-center gap-1">
                              <Figma size={10} className="text-pink-500" /> Figma / Design URL
                          </label>
                          <input 
                             className="w-full p-2 bg-slate-50 rounded border border-slate-200 text-sm outline-none text-slate-900"
                             value={editFigmaUrl}
                             onChange={e => setEditFigmaUrl(e.target.value)}
                             placeholder="https://www.figma.com/file/..."
                          />
                      </div>
                      <div>
                          <label className="text-xs font-bold text-slate-400 uppercase mb-1 block">Tags (comma separated)</label>
                          <input 
                             className="w-full p-2 bg-slate-50 rounded border border-slate-200 text-sm outline-none text-slate-900"
                             value={editTags}
                             onChange={e => setEditTags(e.target.value)}
                             placeholder="e.g. guide, api, setup"
                          />
                      </div>
                      <textarea 
                         className="w-full h-[calc(100%-200px)] resize-none outline-none text-slate-600 leading-relaxed font-mono text-sm bg-slate-50/30 p-4 rounded-lg"
                         placeholder="Write your documentation here..."
                         value={editContent}
                         onChange={e => setEditContent(e.target.value)}
                      />
                  </div>
              </div>
          ) : selectedDoc ? (
              <div className="flex-1 flex flex-col h-full animate-fade-in">
                  <div className="p-6 border-b border-slate-100 flex justify-between items-start">
                      <div>
                          <div className="flex items-center gap-2 mb-2">
                             <span className={`px-2 py-1 text-[10px] font-bold uppercase rounded tracking-wide border ${getCategoryColor(selectedDoc.category)}`}>{selectedDoc.category}</span>
                             <span className="text-slate-400 text-xs flex items-center gap-1"><Clock size={12}/> Updated {new Date(selectedDoc.lastUpdated).toLocaleDateString()}</span>
                          </div>
                          <h1 className="text-3xl font-bold text-slate-900">{selectedDoc.title}</h1>
                          
                          <div className="flex flex-wrap gap-3 mt-4">
                                {selectedDoc.linkedComponentId && (
                                    <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-slate-100 rounded-lg border border-slate-200">
                                        <Layers size={14} className="text-slate-500" />
                                        <span className="text-xs font-medium text-slate-700">Linked to: {components.find(c => c.id === selectedDoc.linkedComponentId)?.name || 'Unknown Component'}</span>
                                    </div>
                                )}
                                
                                {selectedDoc.figmaUrl && (
                                    <a 
                                        href={selectedDoc.figmaUrl} 
                                        target="_blank" 
                                        rel="noreferrer"
                                        className="inline-flex items-center gap-2 px-3 py-1.5 bg-pink-50 text-pink-700 rounded-lg border border-pink-200 hover:bg-pink-100 transition-colors"
                                    >
                                        <Figma size={14} />
                                        <span className="text-xs font-bold">Open in Figma</span>
                                        <ExternalLink size={10} />
                                    </a>
                                )}
                          </div>

                          <div className="mt-3 flex gap-2">
                              {selectedDoc.tags.map(t => (
                                  <span key={t} className="flex items-center gap-1 text-[10px] text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                                      <Tag size={10} /> {t}
                                  </span>
                              ))}
                          </div>
                      </div>
                      <button 
                         onClick={() => handleEditExisting(selectedDoc)} 
                         className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded transition-colors"
                         title="Edit Document"
                      >
                          <Edit3 size={18} />
                      </button>
                  </div>
                  <div className="p-8 overflow-y-auto flex-1 prose prose-slate max-w-none">
                      <div className="whitespace-pre-wrap text-slate-700 leading-7 font-light">
                          {selectedDoc.content}
                      </div>
                  </div>
              </div>
          ) : (
              <div className="h-full flex flex-col items-center justify-center text-slate-400">
                  <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                      <FileText size={32} className="opacity-50" />
                  </div>
                  <p className="font-medium">Select a document to view</p>
                  <button onClick={handleCreateNew} className="mt-4 text-indigo-600 text-sm font-bold hover:underline">Or create a new one</button>
              </div>
          )}
      </div>
    </div>
  );
};

export default DocRepository;
