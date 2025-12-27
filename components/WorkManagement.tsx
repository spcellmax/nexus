import React, { useState, useMemo, useEffect } from 'react';
import { 
  Calendar as CalendarIcon, 
  List, 
  Layout, 
  Plus, 
  ChevronDown, 
  ChevronRight, 
  MoreHorizontal,
  Clock,
  CheckCircle2,
  Circle,
  AlertCircle,
  Flag,
  ArrowRightCircle,
  Users,
  Bug,
  BookOpen,
  CheckSquare,
  Layers,
  X,
  MessageSquare,
  Send,
  Trash,
  Search,
  Filter,
  Link as LinkIcon,
  ArrowUpRight,
  Rocket
} from 'lucide-react';
import { 
  Epic, Sprint, Ticket, SubTask, Team, WorkStatus, WorkPriority, Member, TicketType, BusinessComponent, Comment, EpicCategory, EpicPlatform, AppContext, ProductProposal, ImpactItem
} from '../types';
import { ALL_TEAMS, EPIC_CATEGORIES, EPIC_PLATFORMS, APP_CONTEXTS } from '../constants';

interface WorkManagementProps {
  epics: Epic[];
  sprints: Sprint[];
  tickets: Ticket[];
  subTasks: SubTask[];
  members: Member[];
  components: BusinessComponent[];
  proposals?: ProductProposal[];
  impacts?: ImpactItem[];
  onUpdateEpic: (epic: Epic) => void;
  onAddEpic: (epic: Epic) => void;
  onUpdateSprint: (sprint: Sprint) => void;
  onAddSprint: (sprint: Sprint) => void;
  onUpdateTicket: (ticket: Ticket) => void;
  onAddTicket: (ticket: Ticket) => void;
  onUpdateSubTask: (task: SubTask) => void;
  onAddSubTask: (task: SubTask) => void;
  currentUserTeam: Team;
}

// --- Helpers ---
const getStatusColor = (status: WorkStatus | string) => {
  switch(status) {
    case WorkStatus.BLOCKED: return 'bg-red-100 text-red-700';
    case WorkStatus.TODO: 
    case 'TO DO': return 'bg-slate-100 text-slate-700';
    case WorkStatus.IN_DEVELOPMENT: 
    case 'IN PROGRESS': return 'bg-blue-100 text-blue-700';
    case WorkStatus.CODE_REVIEW: return 'bg-indigo-100 text-indigo-700';
    case WorkStatus.QA_READY: return 'bg-cyan-100 text-cyan-700';
    case WorkStatus.QA_TESTING: return 'bg-orange-100 text-orange-700';
    case WorkStatus.STAG_QA_DONE: return 'bg-teal-100 text-teal-700';
    case WorkStatus.PROD_RELEASED: return 'bg-emerald-100 text-emerald-700';
    case WorkStatus.PROD_QA_DONE: 
    case 'DONE': return 'bg-green-100 text-green-800 border-green-200';
    default: return 'bg-slate-100 text-slate-600';
  }
};

const getPriorityIcon = (priority?: WorkPriority) => {
  switch(priority) {
    case WorkPriority.CRITICAL: return <Flag size={14} className="text-red-600 fill-red-600" />;
    case WorkPriority.HIGH: return <Flag size={14} className="text-orange-500 fill-orange-500" />;
    case WorkPriority.MEDIUM: return <Flag size={14} className="text-yellow-500" />;
    default: return <Flag size={14} className="text-slate-400" />;
  }
};

const getTypeIcon = (type: TicketType) => {
    switch(type) {
        case 'BUG': return <Bug size={14} className="text-red-500" />;
        case 'STORY': return <BookOpen size={14} className="text-emerald-500" />;
        case 'TASK': return <CheckSquare size={14} className="text-blue-500" />;
        case 'SUBTASK': return <List size={14} className="text-slate-500" />;
        default: return <Circle size={14} className="text-slate-500" />;
    }
}

// Updated Financial Years to exclude past years
const FINANCIAL_YEARS = ['24-25', '25-26', '26-27', '27-28'];
const QUARTERS = [
    { id: 1, label: 'Q1 (Apr - Jun)' },
    { id: 2, label: 'Q2 (Jul - Sep)' },
    { id: 3, label: 'Q3 (Oct - Dec)' },
    { id: 4, label: 'Q4 (Jan - Mar)' }
];

const MONTHS = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
];

// --- Extracted Components ---

interface TicketRowProps {
  ticket: Ticket;
  epics: Epic[];
  members: Member[];
  sprints: Sprint[];
  components: BusinessComponent[];
  onUpdateTicket: (ticket: Ticket) => void;
  onOpenDetail: (ticket: Ticket) => void;
}

const TicketRow: React.FC<TicketRowProps> = ({ ticket, epics, members, sprints, components, onUpdateTicket, onOpenDetail }) => {
    const epic = epics.find(e => e.id === ticket.epicId);
    const assignee = members.find(m => m.id === ticket.assignee);
    const component = components.find(c => c.id === ticket.componentId);
    
    const handleMoveSprint = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const newSprintId = e.target.value === 'backlog' ? undefined : e.target.value;
        let newStatus = ticket.status;
        if (newSprintId && ticket.status === WorkStatus.BACKLOG) {
            newStatus = WorkStatus.TODO;
        } else if (!newSprintId) {
            newStatus = WorkStatus.BACKLOG;
        }

        onUpdateTicket({ 
            ...ticket, 
            sprintId: newSprintId,
            status: newStatus 
        });
    };

    return (
        <div 
          onClick={() => onOpenDetail(ticket)}
          className="p-3 hover:bg-slate-50 flex items-center justify-between group transition-colors border-b border-transparent hover:border-slate-100 cursor-pointer"
        >
            <div className="flex items-center gap-3 overflow-hidden">
                <div title={ticket.type}>{getTypeIcon(ticket.type)}</div>
                <span className="font-mono text-xs font-bold text-slate-500 w-16">{ticket.id}</span>
                <span className="font-medium text-sm text-slate-700 truncate max-w-[250px]">{ticket.title}</span>
                {component && (
                    <span className="text-[10px] px-1.5 py-0.5 bg-slate-100 text-slate-600 rounded border border-slate-200 flex items-center gap-1 truncate max-w-[120px]">
                        <Layers size={10} /> {component.name}
                    </span>
                )}
                {epic && (
                    <div className="flex flex-col">
                        <span className="text-[9px] text-slate-400 uppercase leading-none">Parent Epic</span>
                        <span className="text-[10px] px-1.5 py-0.5 bg-indigo-50 text-indigo-600 rounded uppercase font-bold tracking-wider" title={epic.title}>
                            {epic.id}
                        </span>
                    </div>
                )}
                 {getPriorityIcon(ticket.priority)}
            </div>
            <div className="flex items-center gap-4 shrink-0" onClick={e => e.stopPropagation()}>
                <div className="flex items-center gap-1">
                     <span className={`px-2 py-0.5 text-[10px] font-bold rounded uppercase whitespace-nowrap ${getStatusColor(ticket.status)}`}>{ticket.status}</span>
                </div>
                {ticket.points !== undefined && (
                    <span className="w-6 h-6 flex items-center justify-center bg-slate-100 rounded-full text-xs font-bold text-slate-500">
                        {ticket.points}
                    </span>
                )}
                <div className="flex -space-x-1">
                    {assignee ? (
                        <div className="w-6 h-6 rounded-full bg-indigo-100 flex items-center justify-center text-[10px] font-bold text-indigo-700 border border-white shadow-sm" title={`Assignee: ${assignee.name}`}>
                            {assignee.name.charAt(0)}
                        </div>
                    ) : (
                         <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-[10px] text-slate-400 border border-slate-200 border-dashed">?</div>
                    )}
                </div>
                
                {/* Move Action (Simulation of DnD) */}
                <div className="relative group/move">
                    <button className="p-1 hover:bg-slate-200 rounded text-slate-400 group-hover/group:text-indigo-600 transition-colors">
                        <ArrowRightCircle size={16} />
                    </button>
                    <select 
                        className="absolute inset-0 opacity-0 cursor-pointer"
                        value={ticket.sprintId || 'backlog'}
                        onChange={handleMoveSprint}
                        title="Move to Sprint"
                    >
                        <option value="backlog">Backlog</option>
                        {sprints.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                </div>
            </div>
        </div>
    );
};

interface SprintGroupProps {
  sprint: Sprint;
  items: Ticket[];
  epics: Epic[];
  members: Member[];
  sprints: Sprint[];
  components: BusinessComponent[];
  onUpdateTicket: (ticket: Ticket) => void;
  onUpdateSprint: (sprint: Sprint) => void;
  onOpenDetail: (ticket: Ticket) => void;
}

const SprintGroup: React.FC<SprintGroupProps> = ({ sprint, items, epics, members, sprints, components, onUpdateTicket, onUpdateSprint, onOpenDetail }) => {
    const [isExpanded, setIsExpanded] = useState(true);
    const totalPoints = items.reduce((acc, curr) => acc + (curr.points || 0), 0);
    
    return (
        <div className="bg-white border border-slate-200 rounded-xl mb-4 overflow-hidden shadow-sm">
            <div 
                className="p-3 bg-slate-50 border-b border-slate-100 flex justify-between items-center cursor-pointer hover:bg-slate-100 transition-colors"
                onClick={() => setIsExpanded(!isExpanded)}
            >
                <div className="flex items-center gap-2">
                    {isExpanded ? <ChevronDown size={16} className="text-slate-400" /> : <ChevronRight size={16} className="text-slate-400" />}
                    <span className="font-bold text-sm text-slate-800">{sprint.name}</span>
                    <span className="text-xs text-slate-500 font-medium px-2 py-0.5 bg-white border border-slate-200 rounded-full">{items.length} issues</span>
                    <span className="text-xs text-slate-400">{totalPoints} pts</span>
                    <span className="text-xs text-slate-400 ml-2">
                        {new Date(sprint.startDate).toLocaleDateString()} - {new Date(sprint.endDate).toLocaleDateString()}
                    </span>
                </div>
                <div className="flex items-center gap-3">
                     <span className="text-xs font-medium text-slate-500 uppercase tracking-wide">{sprint.status}</span>
                     {sprint.status === 'ACTIVE' && (
                         <button 
                            onClick={(e) => {
                                e.stopPropagation();
                                onUpdateSprint({...sprint, status: 'COMPLETED'});
                            }}
                            className="px-3 py-1 bg-emerald-100 text-emerald-700 text-xs font-bold rounded hover:bg-emerald-200 border border-emerald-200"
                        >
                            Complete Sprint
                        </button>
                     )}
                     {sprint.status === 'PLANNED' && (
                         <button 
                            onClick={(e) => {
                                e.stopPropagation();
                                onUpdateSprint({...sprint, status: 'ACTIVE'});
                            }}
                            className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 text-white text-xs font-bold rounded-lg hover:bg-indigo-700 shadow-sm"
                         >
                            <Rocket size={12} /> Start Sprint
                         </button>
                     )}
                </div>
            </div>
            {isExpanded && (
                <div className="divide-y divide-slate-50">
                    {items.length === 0 ? (
                        <div className="p-8 text-center text-xs text-slate-400 italic border-dashed border-2 border-slate-100 m-4 rounded-lg">
                            Drag tickets here to plan sprint (Simulation)
                        </div>
                    ) : items.map(ticket => (
                        <TicketRow 
                            key={ticket.id} 
                            ticket={ticket}
                            epics={epics}
                            members={members}
                            sprints={sprints}
                            components={components}
                            onUpdateTicket={onUpdateTicket}
                            onOpenDetail={onOpenDetail}
                        />
                    ))}
                </div>
            )}
        </div>
    );
};

const BoardCard: React.FC<{ ticket: Ticket; epics: Epic[]; members: Member[]; subTasks: SubTask[]; onUpdateTicket: (ticket: Ticket) => void; onOpenDetail: (ticket: Ticket) => void }> = ({ ticket, epics, members, subTasks, onUpdateTicket, onOpenDetail }) => {
    const epic = epics.find(e => e.id === ticket.epicId);
    const assignee = members.find(m => m.id === ticket.assignee);
    const ticketSubTasks = subTasks.filter(t => t.ticketId === ticket.id);
    const doneTasks = ticketSubTasks.filter(t => t.status === 'DONE').length;

    return (
        <div 
          onClick={() => onOpenDetail(ticket)}
          className={`bg-white p-3 rounded-lg shadow-sm border hover:shadow-md transition-shadow cursor-pointer active:cursor-grabbing ${ticket.type === 'BUG' ? 'border-red-100' : 'border-slate-200'}`}
        >
            <div className="flex justify-between items-start mb-2">
                 <div className="flex gap-2 items-start">
                    <div className="mt-0.5">{getTypeIcon(ticket.type)}</div>
                    <span className="text-xs font-bold text-slate-800 line-clamp-2 leading-snug">{ticket.title}</span>
                 </div>
                 {getPriorityIcon(ticket.priority)}
            </div>
            
            <div className="flex items-center gap-2 mb-2">
                 <span className="font-mono text-[10px] text-slate-400 font-bold">{ticket.id}</span>
                 {epic && (
                    <span className="text-[10px] text-indigo-600 font-bold uppercase tracking-wide truncate max-w-[80px]" title={epic.title}>
                        {epic.id}
                    </span>
                 )}
            </div>

            {/* Quick Tasks View */}
            {ticketSubTasks.length > 0 && (
                <div className="mb-3">
                    <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-emerald-400 h-full" style={{ width: `${(doneTasks/ticketSubTasks.length)*100}%` }} />
                    </div>
                    <div className="text-[10px] text-slate-400 mt-1 text-right">{doneTasks}/{ticketSubTasks.length} subtasks</div>
                </div>
            )}

            <div className="flex justify-between items-center pt-2 border-t border-slate-50" onClick={e => e.stopPropagation()}>
                <div className="flex items-center gap-1">
                    {assignee ? (
                        <div className="w-5 h-5 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-[10px] font-bold" title={assignee.name}>
                            {assignee.name.charAt(0)}
                        </div>
                    ) : <div className="w-5 h-5 rounded-full bg-slate-100 border border-dashed border-slate-300 flex items-center justify-center text-[10px] text-slate-400">?</div>}
                </div>
                
                <div className="flex gap-2 items-center">
                     <div className="relative">
                        <select 
                                className="appearance-none bg-slate-100 text-slate-600 px-2 py-0.5 rounded text-[10px] font-bold cursor-pointer hover:bg-slate-200 border border-slate-200 outline-none pr-4 max-w-[80px]"
                                value={ticket.status}
                                onChange={(e) => onUpdateTicket({...ticket, status: e.target.value as WorkStatus})}
                        >
                            <option value={WorkStatus.TODO}>TO DO</option>
                            <option value={WorkStatus.IN_DEVELOPMENT}>DEV</option>
                            <option value={WorkStatus.CODE_REVIEW}>REVIEW</option>
                            <option value={WorkStatus.QA_READY}>QA READY</option>
                            <option value={WorkStatus.QA_TESTING}>TESTING</option>
                            <option value={WorkStatus.STAG_QA_DONE}>STAG DONE</option>
                            <option value={WorkStatus.PROD_RELEASED}>RELEASED</option>
                            <option value={WorkStatus.PROD_QA_DONE}>PROD DONE</option>
                            <option value={WorkStatus.BLOCKED}>BLOCKED</option>
                        </select>
                        <ChevronDown size={8} className="absolute right-1 top-1.5 text-slate-500 pointer-events-none" />
                     </div>
                     {ticket.points && <span className="bg-slate-100 text-slate-600 px-1.5 rounded text-[10px] font-bold">{ticket.points}</span>}
                </div>
            </div>
        </div>
    );
};

const WorkManagement: React.FC<WorkManagementProps> = ({
  epics, sprints, tickets, subTasks, members, components, proposals, impacts,
  onUpdateEpic, onAddEpic,
  onUpdateSprint, onAddSprint,
  onUpdateTicket, onAddTicket,
  onUpdateSubTask, onAddSubTask,
  currentUserTeam
}) => {
  const [activeView, setActiveView] = useState<'ROADMAP' | 'BACKLOG' | 'BOARD'>('BACKLOG');
  const [selectedBoardTeam, setSelectedBoardTeam] = useState<Team>(currentUserTeam);
  
  // Search and Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [sprintFilter, setSprintFilter] = useState<'ALL'|'ACTIVE'|'ONGOING'|'UNASSIGNED'>('ALL');

  // Filter Data by Selected Team
  const teamEpics = useMemo(() => epics.filter(e => e.owner === selectedBoardTeam), [epics, selectedBoardTeam]);
  const teamSprints = useMemo(() => sprints.filter(s => s.team === selectedBoardTeam), [sprints, selectedBoardTeam]);
  const teamTickets = useMemo(() => tickets.filter(t => t.team === selectedBoardTeam), [tickets, selectedBoardTeam]);

  // Backlog Filtering Logic
  const filteredBacklogTickets = useMemo(() => {
      let filtered = teamTickets;

      // Text Search
      if (searchQuery) {
          const lower = searchQuery.toLowerCase();
          filtered = filtered.filter(t => 
              t.title.toLowerCase().includes(lower) || 
              t.id.toLowerCase().includes(lower)
          );
      }

      // Sprint Filter
      if (sprintFilter === 'ACTIVE') {
          const activeSprintId = teamSprints.find(s => s.status === 'ACTIVE')?.id;
          // Filter to items IN the active sprint
          filtered = filtered.filter(t => t.sprintId === activeSprintId);
      } else if (sprintFilter === 'ONGOING') {
          const sprintIds = teamSprints.filter(s => s.status === 'ACTIVE' || s.status === 'PLANNED').map(s => s.id);
          filtered = filtered.filter(t => t.sprintId && sprintIds.includes(t.sprintId));
      } else if (sprintFilter === 'UNASSIGNED') {
          filtered = filtered.filter(t => !t.sprintId);
      }

      return filtered;
  }, [teamTickets, searchQuery, sprintFilter, teamSprints]);


  // Ticket Detail View State
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [selectedSubTask, setSelectedSubTask] = useState<SubTask | null>(null);
  const [activeSprintId, setActiveSprintId] = useState<string | null>(null);

  useEffect(() => {
      const active = teamSprints.find(s => s.status === 'ACTIVE');
      setActiveSprintId(active ? active.id : null);
  }, [teamSprints]);

  // --- Modals State ---
  const [isEpicModalOpen, setIsEpicModalOpen] = useState(false);
  const [newEpicTitle, setNewEpicTitle] = useState('');
  const [newEpicDesc, setNewEpicDesc] = useState('');
  const [newEpicCategory, setNewEpicCategory] = useState<EpicCategory>(EpicCategory.FEATURE);
  const [newEpicPlatform, setNewEpicPlatform] = useState<EpicPlatform>(EpicPlatform.WEB);
  const [newEpicAppContext, setNewEpicAppContext] = useState<AppContext>(AppContext.CUSTOMER);
  const [newEpicStart, setNewEpicStart] = useState('');
  const [newEpicEnd, setNewEpicEnd] = useState('');
  const [epicYear, setEpicYear] = useState('24-25');
  const [epicQuarter, setEpicQuarter] = useState(1);

  const [isTicketModalOpen, setIsTicketModalOpen] = useState(false);
  const [newTicketTitle, setNewTicketTitle] = useState('');
  const [newTicketType, setNewTicketType] = useState<TicketType>('STORY');
  const [newTicketEpic, setNewTicketEpic] = useState('');
  const [newTicketComponent, setNewTicketComponent] = useState('');
  const [newTicketProposal, setNewTicketProposal] = useState('');
  const [newTicketImpact, setNewTicketImpact] = useState('');

  // Sprint Creation State
  const [isSprintModalOpen, setIsSprintModalOpen] = useState(false);
  const [newSprintName, setNewSprintName] = useState('');
  const [newSprintGoal, setNewSprintGoal] = useState('');
  const [sprintYear, setSprintYear] = useState(new Date().getFullYear());
  const [sprintMonth, setSprintMonth] = useState(new Date().getMonth());
  const [sprintCycle, setSprintCycle] = useState<1 | 2>(1);
  const [sprintPlatform, setSprintPlatform] = useState<EpicPlatform>(EpicPlatform.WEB);
  const [sprintAppContext, setSprintAppContext] = useState<AppContext>(AppContext.CUSTOMER);

  // --- Actions ---

  // Auto-generate Title and Dates based on Year/Quarter
  useEffect(() => {
      setNewEpicTitle(`${epicYear} Q${epicQuarter} ${newEpicAppContext} - ${newEpicPlatform}`);
  }, [epicYear, epicQuarter, newEpicAppContext, newEpicPlatform]);

  useEffect(() => {
      const startYear = 2000 + parseInt(epicYear.split('-')[0]);
      let s = '', e = '';
      switch(epicQuarter) {
          case 1: s = `${startYear}-04-01`; e = `${startYear}-06-30`; break;
          case 2: s = `${startYear}-07-01`; e = `${startYear}-09-30`; break;
          case 3: s = `${startYear}-10-01`; e = `${startYear}-12-31`; break;
          case 4: s = `${startYear+1}-01-01`; e = `${startYear+1}-03-31`; break;
      }
      setNewEpicStart(s);
      setNewEpicEnd(e);
  }, [epicYear, epicQuarter]);

  // Auto-populate Sprint Name based on selections
  useEffect(() => {
      const startDay = sprintCycle === 1 ? 1 : 16;
      const lastDay = new Date(sprintYear, sprintMonth + 1, 0).getDate();
      const endDay = sprintCycle === 1 ? 15 : lastDay;
      const monthShort = MONTHS[sprintMonth].substring(0, 3);
      
      const generatedName = `Sprint ${sprintPlatform} ${sprintAppContext} ${startDay}-${endDay} ${monthShort} ${sprintYear}`;
      setNewSprintName(generatedName);
  }, [sprintYear, sprintMonth, sprintCycle, sprintPlatform, sprintAppContext]);

  const handleCreateTicket = () => {
    if(!newTicketTitle) return;
    if(!newTicketComponent) {
        alert("Linking a Business Component is mandatory.");
        return;
    }
    if(!newTicketEpic) {
        alert("Linking an Epic is mandatory.");
        return;
    }

    // Story-Specific Validation
    if(newTicketType === 'STORY') {
        if(!newTicketProposal) {
            alert("Stories must be linked to a valid Product Proposal.");
            return;
        }
    }
    
    const prefix = String(selectedBoardTeam).substring(0, 3).toUpperCase().replace(/[^A-Z]/g, 'X'); 
    const randomNum = Math.floor(100 + Math.random() * 900);
    const newId = `${prefix}-${randomNum}`;
    const reporter = members.find(m => m.team === currentUserTeam)?.id || 'unknown';

    onAddTicket({
        id: newId,
        type: newTicketType,
        title: newTicketTitle,
        description: 'No description provided.',
        epicId: newTicketEpic,
        sprintId: undefined, // Backlog
        team: selectedBoardTeam,
        priority: WorkPriority.MEDIUM,
        status: WorkStatus.BACKLOG,
        points: 0,
        reporter: reporter,
        componentId: newTicketComponent,
        linkedProposalId: newTicketProposal || undefined,
        linkedImpactReportId: undefined,
        createdAt: Date.now(),
        comments: []
    });
    setIsTicketModalOpen(false);
    resetTicketForm();
  };

  const resetTicketForm = () => {
      setNewTicketTitle(''); setNewTicketType('STORY'); setNewTicketEpic(''); setNewTicketComponent(''); setNewTicketProposal(''); setNewTicketImpact('');
  };

  const handleCreateEpic = () => {
      // Calculate title directly from current selection to avoid state race conditions
      const titleToCheck = `${epicYear} Q${epicQuarter} ${newEpicAppContext} - ${newEpicPlatform}`;

      // Duplicate Check - Strict Title Match
      const isDuplicate = epics.some(e => e.title.trim().toLowerCase() === titleToCheck.trim().toLowerCase());

      if (isDuplicate) {
          alert(`Duplicate Epic detected!\n\nAn Epic with the title "${titleToCheck}" already exists.`);
          return;
      }

      onAddEpic({
          id: `EPIC-${Math.floor(1000 + Math.random() * 9000)}`, 
          title: titleToCheck,
          description: newEpicDesc,
          status: 'PLANNED',
          startDate: newEpicStart ? new Date(newEpicStart).getTime() : Date.now(),
          endDate: newEpicEnd ? new Date(newEpicEnd).getTime() : Date.now() + 1209600000,
          owner: selectedBoardTeam,
          category: newEpicCategory,
          platform: newEpicPlatform,
          appContext: newEpicAppContext
      });
      setIsEpicModalOpen(false);
      setNewEpicDesc(''); 
  };

  const handleCreateSprint = () => {
      if(!newSprintName) return;

      const startDay = sprintCycle === 1 ? 1 : 16;
      const startDateObj = new Date(sprintYear, sprintMonth, startDay);
      let endDateObj;

      if (sprintCycle === 1) {
          endDateObj = new Date(sprintYear, sprintMonth, 15);
      } else {
          // Last day of month
          endDateObj = new Date(sprintYear, sprintMonth + 1, 0);
      }

      // Set times to start/end of day boundaries
      startDateObj.setHours(0, 0, 0, 0);
      endDateObj.setHours(23, 59, 59, 999);

      onAddSprint({
          id: `sprint-${Math.random().toString(36).substr(2, 6)}`,
          name: newSprintName,
          goal: newSprintGoal,
          team: selectedBoardTeam,
          startDate: startDateObj.getTime(),
          endDate: endDateObj.getTime(),
          status: 'PLANNED'
      });
      setIsSprintModalOpen(false);
      setNewSprintName(''); 
      setNewSprintGoal(''); 
      // Reset dates & selections
      const now = new Date();
      setSprintYear(now.getFullYear());
      setSprintMonth(now.getMonth());
      setSprintCycle(1);
      setSprintPlatform(EpicPlatform.WEB);
      setSprintAppContext(AppContext.CUSTOMER);
  };

  // --- VIEWS ---

  const RoadmapView = () => { 
    const sortedEpics = [...teamEpics].sort((a, b) => a.startDate - b.startDate);
    return (
      <div className="animate-fade-in bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm h-full flex flex-col">
        <div className="p-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center shrink-0">
            <h3 className="font-bold text-slate-800">Quarterly Roadmap</h3>
            <button onClick={() => setIsEpicModalOpen(true)} className="px-3 py-1.5 bg-indigo-600 text-white rounded-lg text-sm font-bold shadow-sm hover:bg-indigo-700 flex items-center gap-2">
                <Plus size={14} /> New Epic
            </button>
        </div>
        <div className="p-6 overflow-x-auto flex-1">
            <div className="min-w-[800px] h-full">
                 {sortedEpics.length === 0 ? (
                    <div className="text-center p-12 text-slate-400 italic">
                        No epics planned for {selectedBoardTeam}. Plan your quarterly goals.
                    </div>
                 ) : (
                     sortedEpics.map(epic => {
                        const epicTickets = teamTickets.filter(s => s.epicId === epic.id);
                        const completed = epicTickets.filter(s => s.status === WorkStatus.PROD_QA_DONE || s.status === WorkStatus.PROD_RELEASED).length;
                        const total = epicTickets.length;
                        const progress = total === 0 ? 0 : Math.round((completed / total) * 100);

                        return (
                            <div key={epic.id} className="mb-6 group border border-slate-100 rounded-xl p-4 hover:shadow-sm transition-shadow">
                                <div className="flex items-center mb-2">
                                    <div className="w-1/4 pr-4">
                                        <h4 className="font-bold text-slate-800 text-sm">
                                            <span className="font-mono text-xs text-slate-500 mr-2 bg-slate-100 px-1 rounded">{epic.id}</span>
                                            {epic.title}
                                        </h4>
                                        <div className="flex gap-2 mt-1">
                                            <span className="text-[10px] px-1 bg-slate-100 rounded border border-slate-200">{epic.platform}</span>
                                            <span className="text-[10px] px-1 bg-slate-100 rounded border border-slate-200">{epic.appContext}</span>
                                        </div>
                                    </div>
                                    <div className="w-3/4 bg-slate-100 rounded-full h-8 relative overflow-hidden flex items-center px-3">
                                        <div 
                                            className="absolute left-0 top-0 bottom-0 bg-indigo-100 border-r-4 border-indigo-500 transition-all duration-500"
                                            style={{ width: `${Math.max(5, progress)}%` }}
                                        ></div>
                                        <span className="relative z-10 text-xs font-bold text-slate-600">{progress}% Complete</span>
                                    </div>
                                </div>
                            </div>
                        );
                    })
                 )}
            </div>
        </div>
      </div>
    );
  };

  const BacklogView = () => {
    // Determine which sprints to show based on filter
    const showActive = sprintFilter === 'ALL' || sprintFilter === 'ACTIVE' || sprintFilter === 'ONGOING';
    const showFuture = sprintFilter === 'ALL' || sprintFilter === 'ONGOING';
    
    // Group active/planned sprints
    const activeSprints = teamSprints.filter(s => s.status === 'ACTIVE');
    const futureSprints = teamSprints.filter(s => s.status === 'PLANNED');

    // Filter unassigned backlog items based on search query
    const backlogTickets = filteredBacklogTickets.filter(s => !s.sprintId);

    return (
        <div className="animate-fade-in space-y-2 h-full flex flex-col">
            <div className="flex gap-3 mb-4 bg-white p-3 rounded-xl border border-slate-200 shadow-sm shrink-0">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                    <input 
                        className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm outline-none focus:border-indigo-500"
                        placeholder="Search items by keyword or ID..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
                <select 
                    className="bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-600 outline-none"
                    value={sprintFilter}
                    onChange={(e) => setSprintFilter(e.target.value as any)}
                >
                    <option value="ALL">All Items</option>
                    <option value="ACTIVE">Active Sprint</option>
                    <option value="ONGOING">Ongoing Sprints</option>
                    <option value="UNASSIGNED">Unassigned Backlog</option>
                </select>
                {/* Create Sprint Button */}
                <button onClick={() => setIsSprintModalOpen(true)} className="px-4 py-2 bg-white text-slate-700 text-sm font-bold rounded-lg border border-slate-300 hover:bg-slate-50 flex items-center gap-2">
                    <CalendarIcon size={16} /> Create Sprint
                </button>
                <button onClick={() => setIsTicketModalOpen(true)} className="px-4 py-2 bg-slate-900 text-white text-sm font-bold rounded-lg hover:bg-slate-700 flex items-center gap-2">
                    <Plus size={16} /> Create Issue
                </button>
            </div>

            <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar space-y-4">
                {/* Sprint Groups */}
                {showActive && activeSprints.map(s => (
                    <SprintGroup 
                        key={s.id} 
                        sprint={s} 
                        // filteredBacklogTickets already contains filtered list if filter is set
                        items={filteredBacklogTickets.filter(st => st.sprintId === s.id)}
                        epics={epics} members={members} sprints={teamSprints} components={components}
                        onUpdateTicket={onUpdateTicket} onUpdateSprint={onUpdateSprint} onOpenDetail={setSelectedTicket}
                    />
                ))}
                {showFuture && futureSprints.map(s => (
                    <SprintGroup 
                        key={s.id} 
                        sprint={s} 
                        items={filteredBacklogTickets.filter(st => st.sprintId === s.id)}
                        epics={epics} members={members} sprints={teamSprints} components={components}
                        onUpdateTicket={onUpdateTicket} onUpdateSprint={onUpdateSprint} onOpenDetail={setSelectedTicket}
                    />
                ))}
                
                {/* Unassigned Backlog */}
                {(sprintFilter === 'ALL' || sprintFilter === 'UNASSIGNED') && (
                    <div className="bg-white border border-slate-200 rounded-xl mb-8 shadow-sm">
                        <div className="p-3 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
                            <span className="font-bold text-sm text-slate-800">Unassigned Backlog</span>
                            <span className="text-xs text-slate-500 font-medium px-2 py-0.5 bg-white border border-slate-200 rounded-full">{backlogTickets.length} issues</span>
                        </div>
                        <div className="divide-y divide-slate-50 min-h-[100px]">
                            {backlogTickets.map(ticket => (
                                <TicketRow 
                                    key={ticket.id} ticket={ticket} epics={epics} members={members} sprints={teamSprints} components={components}
                                    onUpdateTicket={onUpdateTicket} onOpenDetail={setSelectedTicket}
                                />
                            ))}
                            {backlogTickets.length === 0 && (
                                <div className="p-8 text-center text-xs text-slate-400 italic">No tickets found in backlog.</div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
  };

  const BoardView = () => { /* ... existing implementation ... */ 
      const activeSprint = teamSprints.find(s => s.id === activeSprintId);
      const boardTickets = teamTickets.filter(s => s.sprintId === activeSprintId);
      const columns: WorkStatus[] = [
        WorkStatus.BLOCKED, WorkStatus.TODO, WorkStatus.IN_DEVELOPMENT, WorkStatus.CODE_REVIEW,
        WorkStatus.QA_READY, WorkStatus.QA_TESTING, WorkStatus.STAG_QA_DONE, WorkStatus.PROD_RELEASED, WorkStatus.PROD_QA_DONE
      ];

      return (
          <div className="animate-fade-in h-[calc(100vh-220px)] flex flex-col">
              <div className="flex justify-between items-center mb-4">
                  <div className="flex items-center gap-3">
                      <h3 className="text-lg font-bold text-slate-800">
                          {activeSprint ? activeSprint.name : 'No Active Sprint'}
                      </h3>
                      {activeSprint && <span className="text-xs text-slate-500 bg-slate-100 px-2 py-1 rounded">{activeSprint.goal}</span>}
                  </div>
                  <div className="flex items-center gap-2">
                      <select 
                        className="bg-white border border-slate-300 rounded-lg text-xs p-2 outline-none font-medium"
                        value={activeSprintId || ''}
                        onChange={(e) => setActiveSprintId(e.target.value)}
                      >
                          {teamSprints.map(s => <option key={s.id} value={s.id}>{s.name} ({s.status})</option>)}
                      </select>
                  </div>
              </div>

              {activeSprintId ? (
                  <div className="flex-1 overflow-x-auto">
                      <div className="flex gap-4 h-full min-w-[2800px] pb-4">
                          {columns.map(status => (
                              <div key={status} className="flex-1 bg-slate-100 rounded-xl flex flex-col min-w-[280px]">
                                  <div className="p-3 border-b border-slate-200 font-bold text-xs text-slate-500 uppercase flex justify-between">
                                      {status}
                                      <span className="bg-slate-200 px-2 rounded text-slate-600">{boardTickets.filter(s => s.status === status).length}</span>
                                  </div>
                                  <div className="p-2 flex-1 overflow-y-auto space-y-2 custom-scrollbar">
                                      {boardTickets.filter(s => s.status === status).map(ticket => (
                                          <BoardCard 
                                            key={ticket.id} ticket={ticket} epics={epics} members={members} subTasks={subTasks}
                                            onUpdateTicket={onUpdateTicket} onOpenDetail={setSelectedTicket}
                                          />
                                      ))}
                                  </div>
                              </div>
                          ))}
                      </div>
                  </div>
              ) : (
                  <div className="text-center p-12 bg-white border-dashed border-2 border-slate-200 rounded-xl text-slate-400">
                      No active sprint selected. Go to backlog to start a sprint.
                  </div>
              )}
          </div>
      );
  };

  // --- Ticket Detail Modal (Popup) with Type Conversion ---
  const TicketDetailModal = ({ ticket, onClose }: { ticket: Ticket, onClose: () => void }) => {
      const [desc, setDesc] = useState(ticket.description || '');
      const [newSubTaskTitle, setNewSubTaskTitle] = useState('');
      const [newComment, setNewComment] = useState('');
      const [editType, setEditType] = useState<TicketType>(ticket.type);

      const ticketSubTasks = subTasks.filter(st => st.ticketId === ticket.id);
      
      const handleTypeChange = (newType: TicketType) => {
          if (newType !== ticket.type) {
              onUpdateTicket({ ...ticket, type: newType });
              setEditType(newType);
          }
      };

      const handleSaveDesc = () => { onUpdateTicket({ ...ticket, description: desc }); };

      const handleAddSubTaskLocal = () => {
          if (!newSubTaskTitle) return;
          onAddSubTask({
              id: Math.random().toString(36).substr(2, 9),
              ticketId: ticket.id,
              title: newSubTaskTitle,
              status: 'TO DO',
              assignee: ticket.assignee, 
              priority: WorkPriority.MEDIUM,
              createdAt: Date.now(),
              comments: []
          });
          setNewSubTaskTitle('');
      };

      const handlePromoteSubtask = (st: SubTask) => {
          // Remove subtask
          // Note: Real implementation would require a dedicated prop function to REMOVE subtask from App.tsx
          // For now, we are essentially cloning it to a ticket. 
          
          const prefix = String(selectedBoardTeam).substring(0, 3).toUpperCase().replace(/[^A-Z]/g, 'X'); 
          const randomNum = Math.floor(100 + Math.random() * 900);
          const newId = `${prefix}-${randomNum}`;

          onAddTicket({
              id: newId,
              type: 'TASK',
              title: st.title,
              description: st.description || `Promoted from subtask of ${ticket.id}`,
              epicId: ticket.epicId, // Inherit Epic
              sprintId: ticket.sprintId, // Inherit Sprint
              team: selectedBoardTeam,
              priority: st.priority || WorkPriority.MEDIUM,
              status: WorkStatus.TODO,
              assignee: st.assignee,
              reporter: members.find(m => m.team === currentUserTeam)?.id,
              componentId: ticket.componentId, // Inherit Component
              createdAt: Date.now(),
              comments: st.comments || []
          });
          
          // To "delete" the subtask without a delete prop, we mark it DONE and add a note? 
          // Or strictly speaking, we need a deletion callback. 
          // Assuming 'onUpdateSubTask' can set status to 'DONE' to effectively archive it for now.
          onUpdateSubTask({...st, status: 'DONE', title: `[PROMOTED] ${st.title}`});
          alert(`Subtask promoted to new Task: ${newId}`);
      };

      const handleAddComment = () => {
          if (!newComment) return;
          const newCmt: Comment = {
              id: Math.random().toString(36).substr(2, 9),
              authorId: members.find(m => m.team === currentUserTeam)?.id || 'unknown',
              text: newComment,
              createdAt: Date.now()
          };
          onUpdateTicket({ ...ticket, comments: [...(ticket.comments || []), newCmt] });
          setNewComment('');
      };

      return (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
              <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl h-[90vh] flex flex-col animate-fade-in-up">
                  {/* Header */}
                  <div className="p-6 border-b border-slate-100 flex justify-between items-start">
                      <div className="flex-1 mr-4">
                          <div className="flex items-center gap-3 mb-2">
                             <div className="flex items-center gap-1.5">
                                 {getTypeIcon(ticket.type)}
                                 <span className="font-mono text-sm font-bold text-slate-500">{ticket.id}</span>
                             </div>
                             <select 
                                className="text-xs font-bold uppercase bg-slate-100 border-none rounded px-2 py-1 outline-none cursor-pointer hover:bg-slate-200 text-slate-900"
                                value={ticket.status}
                                onChange={(e) => onUpdateTicket({...ticket, status: e.target.value as WorkStatus})}
                             >
                                 {Object.values(WorkStatus).map(s => <option key={s} value={s}>{s}</option>)}
                             </select>
                             {/* Type Conversion */}
                             <div className="flex items-center gap-1 ml-4 bg-slate-50 border border-slate-200 rounded px-2 py-0.5">
                                <span className="text-[10px] text-slate-400 uppercase">Type:</span>
                                <select 
                                    className="bg-transparent text-xs font-bold text-slate-700 outline-none"
                                    value={editType}
                                    onChange={(e) => handleTypeChange(e.target.value as TicketType)}
                                >
                                    <option value="STORY">Story</option>
                                    <option value="BUG">Bug</option>
                                    <option value="TASK">Task</option>
                                </select>
                             </div>
                          </div>
                          <input 
                             className="text-2xl font-bold text-slate-900 outline-none w-full bg-transparent border-b border-transparent focus:border-indigo-300"
                             value={ticket.title}
                             onChange={(e) => onUpdateTicket({...ticket, title: e.target.value})}
                          />
                      </div>
                      <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full text-slate-500 transition-colors"><X size={24} /></button>
                  </div>
                  
                  <div className="flex-1 overflow-hidden flex flex-col md:flex-row">
                      {/* Left: Description & Subtasks */}
                      <div className="flex-1 p-6 overflow-y-auto border-r border-slate-100">
                          <div className="mb-8">
                              <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Description</label>
                              <textarea 
                                  className="w-full h-32 p-3 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 outline-none focus:ring-2 focus:ring-indigo-500 resize-y"
                                  value={desc}
                                  onChange={(e) => setDesc(e.target.value)}
                                  onBlur={handleSaveDesc}
                                  placeholder="Add a description..."
                              />
                          </div>

                          <div className="mb-8">
                              <div className="flex justify-between items-center mb-3">
                                  <label className="block text-xs font-bold text-slate-500 uppercase">Sub-tasks</label>
                                  <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full text-xs font-bold">{ticketSubTasks.length}</span>
                              </div>
                              <div className="space-y-2 mb-3">
                                  {ticketSubTasks.map(st => (
                                      <div key={st.id} className="flex items-center justify-between p-3 bg-white border border-slate-200 rounded-lg hover:border-indigo-300 transition-colors group cursor-pointer hover:shadow-sm"
                                           onClick={() => setSelectedSubTask(st)}
                                      >
                                          <div className="flex items-center gap-3">
                                              <input 
                                                 type="checkbox" 
                                                 checked={st.status === 'DONE'}
                                                 onClick={(e) => e.stopPropagation()}
                                                 onChange={() => onUpdateSubTask({...st, status: st.status === 'DONE' ? 'TO DO' : 'DONE'})}
                                                 className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                                              />
                                              <span className={`text-sm font-medium ${st.status === 'DONE' ? 'text-slate-400 line-through' : 'text-slate-700 hover:text-indigo-600'}`}>{st.title}</span>
                                          </div>
                                          <div className="flex items-center gap-2">
                                               <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-500 border border-slate-200">
                                                   {members.find(m => m.id === st.assignee)?.name.charAt(0) || '?'}
                                               </div>
                                               <button 
                                                  onClick={(e) => { e.stopPropagation(); handlePromoteSubtask(st); }}
                                                  className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-indigo-600"
                                                  title="Promote to Task"
                                               >
                                                   <ArrowUpRight size={14} />
                                               </button>
                                               <ChevronRight size={14} className="text-slate-300" />
                                          </div>
                                      </div>
                                  ))}
                              </div>
                              <div className="flex gap-2">
                                  <input 
                                      className="flex-1 border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 bg-white"
                                      placeholder="What needs to be done?"
                                      value={newSubTaskTitle}
                                      onChange={(e) => setNewSubTaskTitle(e.target.value)}
                                      onKeyDown={(e) => e.key === 'Enter' && handleAddSubTaskLocal()}
                                  />
                                  <button onClick={handleAddSubTaskLocal} className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-bold text-sm">Add</button>
                              </div>
                          </div>
                      </div>

                      {/* Right: Meta & Comments */}
                      <div className="w-full md:w-80 bg-slate-50 p-6 overflow-y-auto">
                          <div className="mb-6 space-y-4">
                              {/* Read-Only Hierarchy Info */}
                              <div className="p-3 bg-white border border-slate-200 rounded-lg">
                                  <div className="text-[10px] text-slate-400 uppercase font-bold mb-1">Hierarchy</div>
                                  <div className="flex items-center gap-2 mb-1">
                                      <span className="text-[10px] bg-indigo-50 text-indigo-700 px-1 rounded">EPIC</span>
                                      <span className="text-xs font-medium text-slate-700 truncate">{epics.find(e => e.id === ticket.epicId)?.title || 'Unlinked'}</span>
                                  </div>
                                  {ticket.linkedProposalId && (
                                       <div className="flex items-center gap-2 mb-1">
                                          <span className="text-[10px] bg-pink-50 text-pink-700 px-1 rounded">PROPOSAL</span>
                                          <span className="text-xs font-medium text-slate-700 truncate">{proposals?.find(p => p.id === ticket.linkedProposalId)?.title || ticket.linkedProposalId}</span>
                                       </div>
                                  )}
                              </div>

                              <div>
                                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Assignee</label>
                                  <select 
                                    className="w-full bg-white border border-slate-300 rounded-lg p-2 text-sm text-slate-900 outline-none"
                                    value={ticket.assignee || ''}
                                    onChange={(e) => onUpdateTicket({...ticket, assignee: e.target.value})}
                                  >
                                      <option value="">Unassigned</option>
                                      {members.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                                  </select>
                              </div>
                              <div>
                                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Component</label>
                                  <div className="text-sm font-medium text-slate-700 truncate">{components.find(c => c.id === ticket.componentId)?.name || 'None'}</div>
                              </div>
                          </div>
                          {/* Comments Section same as before */}
                          <div className="pt-6 border-t border-slate-200">
                              <h4 className="font-bold text-slate-700 mb-4 flex items-center gap-2"><MessageSquare size={16}/> Comments</h4>
                              <div className="space-y-4 mb-4">
                                  {(ticket.comments || []).map(c => {
                                      const author = members.find(m => m.id === c.authorId);
                                      return (
                                          <div key={c.id} className="bg-white p-3 rounded-lg border border-slate-200 shadow-sm">
                                              <div className="flex justify-between items-center mb-1">
                                                  <span className="text-xs font-bold text-slate-800">{author?.name || 'Unknown'}</span>
                                                  <span className="text-[10px] text-slate-400">{new Date(c.createdAt).toLocaleTimeString()}</span>
                                              </div>
                                              <p className="text-sm text-slate-600">{c.text}</p>
                                          </div>
                                      )
                                  })}
                              </div>
                              <div className="relative">
                                  <textarea 
                                      className="w-full p-2 pr-10 border border-slate-300 rounded-lg text-sm text-slate-900 outline-none focus:border-indigo-500 resize-none h-20 bg-white"
                                      placeholder="Write a comment..."
                                      value={newComment}
                                      onChange={(e) => setNewComment(e.target.value)}
                                  />
                                  <button onClick={handleAddComment} className="absolute bottom-2 right-2 p-1.5 bg-indigo-600 text-white rounded hover:bg-indigo-700 transition-colors">
                                      <Send size={14} />
                                  </button>
                              </div>
                          </div>
                      </div>
                  </div>
              </div>
          </div>
      );
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] animate-fade-in">
        {/* Top Bar: Team Board Selector & View Toggles */}
        <div className="flex justify-between items-center mb-6">
            <div className="flex gap-1 bg-slate-200 p-1 rounded-lg w-fit">
                <button onClick={() => setActiveView('ROADMAP')} className={`px-4 py-1.5 rounded-md text-sm font-bold transition-all ${activeView === 'ROADMAP' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>
                    <div className="flex items-center gap-2"><CalendarIcon size={14} /> Roadmap</div>
                </button>
                <button onClick={() => setActiveView('BACKLOG')} className={`px-4 py-1.5 rounded-md text-sm font-bold transition-all ${activeView === 'BACKLOG' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>
                    <div className="flex items-center gap-2"><List size={14} /> Backlog</div>
                </button>
                <button onClick={() => setActiveView('BOARD')} className={`px-4 py-1.5 rounded-md text-sm font-bold transition-all ${activeView === 'BOARD' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>
                    <div className="flex items-center gap-2"><Layout size={14} /> Board</div>
                </button>
            </div>

            <div className="flex items-center gap-3">
                 <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">Current Board:</span>
                 <div className="relative group">
                     <button className="flex items-center gap-2 px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-sm font-bold text-slate-700 hover:bg-slate-50">
                         <Users size={16} /> {selectedBoardTeam} <ChevronDown size={14} />
                     </button>
                     <div className="absolute right-0 top-full mt-1 w-56 bg-white border border-slate-200 rounded-xl shadow-xl z-20 hidden group-hover:block p-1">
                         {ALL_TEAMS.map(team => (
                             <button key={team} onClick={() => setSelectedBoardTeam(team)} className={`w-full text-left px-3 py-2 text-xs font-bold rounded-lg ${selectedBoardTeam === team ? 'bg-indigo-50 text-indigo-600' : 'text-slate-600 hover:bg-slate-50'}`}>
                                 {team} Board
                             </button>
                         ))}
                     </div>
                 </div>
            </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-hidden">
            {activeView === 'ROADMAP' && <RoadmapView />}
            {activeView === 'BACKLOG' && <div className="h-full overflow-y-auto pr-2 custom-scrollbar"><BacklogView /></div>}
            {activeView === 'BOARD' && <BoardView />}
        </div>

        {/* Ticket Detail Popup */}
        {selectedTicket && <TicketDetailModal ticket={selectedTicket} onClose={() => setSelectedTicket(null)} />}
        
        {/* Create Ticket Modal */}
        {isTicketModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
                <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg animate-fade-in-up">
                    <div className="p-6 border-b border-slate-100">
                        <h3 className="text-lg font-bold text-slate-900">Create Issue</h3>
                    </div>
                    <div className="p-6 space-y-4 max-h-[60vh] overflow-y-auto">
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Issue Type</label>
                            <div className="flex gap-2">
                                <button onClick={() => setNewTicketType('STORY')} className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg border text-xs font-bold ${newTicketType === 'STORY' ? 'bg-emerald-50 border-emerald-500 text-emerald-700' : 'border-slate-200 text-slate-600'}`}><BookOpen size={16} /> Story</button>
                                <button onClick={() => setNewTicketType('BUG')} className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg border text-xs font-bold ${newTicketType === 'BUG' ? 'bg-red-50 border-red-500 text-red-700' : 'border-slate-200 text-slate-600'}`}><Bug size={16} /> Bug</button>
                                <button onClick={() => setNewTicketType('TASK')} className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg border text-xs font-bold ${newTicketType === 'TASK' ? 'bg-blue-50 border-blue-500 text-blue-700' : 'border-slate-200 text-slate-600'}`}><CheckSquare size={16} /> Task</button>
                            </div>
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Summary</label>
                            <input className="w-full border border-slate-300 rounded-lg p-2.5 text-sm outline-none bg-white text-slate-900" placeholder="What needs to be done?" value={newTicketTitle} onChange={e => setNewTicketTitle(e.target.value)} autoFocus />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1 text-indigo-600">Link to Epic *</label>
                                <select className="w-full border border-slate-300 rounded-lg p-2.5 text-sm outline-none bg-white text-slate-900" value={newTicketEpic} onChange={e => setNewTicketEpic(e.target.value)}>
                                    <option value="">(Select Epic)</option>
                                    {teamEpics.map(e => <option key={e.id} value={e.id}>{e.title}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1 text-indigo-600">Component *</label>
                                <select className="w-full border border-indigo-200 bg-indigo-50/50 rounded-lg p-2.5 text-sm outline-none text-slate-900" value={newTicketComponent} onChange={e => setNewTicketComponent(e.target.value)}>
                                    <option value="">(Select Component)</option>
                                    {components.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                </select>
                            </div>
                        </div>
                        {/* Story Specific Fields */}
                        {newTicketType === 'STORY' && (
                            <div className="bg-emerald-50 p-3 rounded-lg border border-emerald-100">
                                <div className="space-y-2">
                                    <div>
                                        <label className="block text-[10px] font-bold text-emerald-600 uppercase mb-1">Product Proposal *</label>
                                        <select className="w-full border border-emerald-200 rounded-lg p-2 text-xs outline-none bg-white text-slate-900" value={newTicketProposal} onChange={e => setNewTicketProposal(e.target.value)}>
                                            <option value="">(Select Proposal)</option>
                                            {proposals?.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}
                                        </select>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                    <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-end gap-3 rounded-b-2xl">
                        <button onClick={() => setIsTicketModalOpen(false)} className="px-4 py-2 text-sm font-bold text-slate-600 hover:bg-slate-200 rounded-lg">Cancel</button>
                        <button onClick={handleCreateTicket} className="px-4 py-2 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm">Create Issue</button>
                    </div>
                </div>
            </div>
        )}

        {/* Create Sprint Modal */}
        {isSprintModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
                <div className="bg-white rounded-2xl shadow-xl w-full max-w-md animate-fade-in-up">
                    <div className="p-6 border-b border-slate-100">
                        <h3 className="text-lg font-bold text-slate-900">Plan New Sprint</h3>
                    </div>
                    <div className="p-6 space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Platform</label>
                                <select 
                                    className="w-full border border-slate-300 rounded-lg p-2.5 text-sm outline-none bg-white text-slate-900"
                                    value={sprintPlatform}
                                    onChange={(e) => setSprintPlatform(e.target.value as EpicPlatform)}
                                >
                                    {EPIC_PLATFORMS.map(p => <option key={p} value={p}>{p}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">App Context</label>
                                <select 
                                    className="w-full border border-slate-300 rounded-lg p-2.5 text-sm outline-none bg-white text-slate-900"
                                    value={sprintAppContext}
                                    onChange={(e) => setSprintAppContext(e.target.value as AppContext)}
                                >
                                    {APP_CONTEXTS.map(c => <option key={c} value={c}>{c}</option>)}
                                </select>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Year</label>
                                <select 
                                    className="w-full border border-slate-300 rounded-lg p-2.5 text-sm outline-none bg-white text-slate-900"
                                    value={sprintYear}
                                    onChange={(e) => setSprintYear(Number(e.target.value))}
                                >
                                    {[0, 1, 2, 3, 4].map(offset => {
                                        const y = new Date().getFullYear() + offset;
                                        return <option key={y} value={y}>{y}</option>;
                                    })}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Month</label>
                                <select 
                                    className="w-full border border-slate-300 rounded-lg p-2.5 text-sm outline-none bg-white text-slate-900"
                                    value={sprintMonth}
                                    onChange={(e) => setSprintMonth(Number(e.target.value))}
                                >
                                    {MONTHS.map((m, idx) => (
                                        <option key={idx} value={idx}>{m}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Sprint Cycle</label>
                            <select 
                                className="w-full border border-slate-300 rounded-lg p-2.5 text-sm outline-none bg-white text-slate-900"
                                value={sprintCycle}
                                onChange={(e) => setSprintCycle(Number(e.target.value) as 1 | 2)}
                            >
                                <option value={1}>Cycle 1 (1st - 15th)</option>
                                <option value={2}>
                                    Cycle 2 (16th - {new Date(sprintYear, sprintMonth + 1, 0).getDate()}th)
                                </option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Sprint Name (Auto)</label>
                            <input 
                                className="w-full border border-slate-200 bg-slate-50 text-slate-600 rounded-lg p-2.5 text-sm outline-none font-medium cursor-not-allowed" 
                                value={newSprintName} 
                                readOnly 
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Sprint Goal</label>
                            <textarea className="w-full border border-slate-300 rounded-lg p-2.5 text-sm outline-none bg-white text-slate-900" rows={2} placeholder="What is the main focus?" value={newSprintGoal} onChange={e => setNewSprintGoal(e.target.value)} />
                        </div>
                    </div>
                    <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-end gap-3 rounded-b-2xl">
                        <button onClick={() => setIsSprintModalOpen(false)} className="px-4 py-2 text-sm font-bold text-slate-600 hover:bg-slate-200 rounded-lg">Cancel</button>
                        <button onClick={handleCreateSprint} className="px-4 py-2 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm">Create Sprint</button>
                    </div>
                </div>
            </div>
        )}

        {/* Create Epic Modal - Strict Validation */}
        {isEpicModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
                <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg animate-fade-in-up">
                    <div className="p-6 border-b border-slate-100">
                        <h3 className="text-lg font-bold text-slate-900">Create Quarterly Epic</h3>
                    </div>
                    <div className="p-6 space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Financial Year</label>
                                <select className="w-full border border-slate-300 rounded-lg p-2.5 text-sm outline-none bg-white text-slate-900" value={epicYear} onChange={e => setEpicYear(e.target.value)}>
                                    {FINANCIAL_YEARS.map(y => <option key={y} value={y}>{y}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Quarter</label>
                                <select className="w-full border border-slate-300 rounded-lg p-2.5 text-sm outline-none bg-white text-slate-900" value={epicQuarter} onChange={e => setEpicQuarter(Number(e.target.value))}>
                                    {QUARTERS.map(q => <option key={q.id} value={q.id}>{q.label}</option>)}
                                </select>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Platform</label>
                                <select className="w-full border border-slate-300 rounded-lg p-2.5 text-sm outline-none bg-white text-slate-900" value={newEpicPlatform} onChange={e => setNewEpicPlatform(e.target.value as EpicPlatform)}>
                                    {EPIC_PLATFORMS.map(p => <option key={p} value={p}>{p}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">App Context</label>
                                <select className="w-full border border-slate-300 rounded-lg p-2.5 text-sm outline-none bg-white text-slate-900" value={newEpicAppContext} onChange={e => setNewEpicAppContext(e.target.value as AppContext)}>
                                    {APP_CONTEXTS.map(c => <option key={c} value={c}>{c}</option>)}
                                </select>
                            </div>
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Epic Title (Auto-Generated)</label>
                            <input 
                                className="w-full border border-slate-200 bg-slate-50 text-slate-500 rounded-lg p-2.5 text-sm outline-none cursor-not-allowed font-medium" 
                                value={newEpicTitle} 
                                readOnly 
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Description</label>
                            <textarea className="w-full border border-slate-300 rounded-lg p-2.5 text-sm outline-none bg-white text-slate-900" rows={3} placeholder="What is the high-level goal?" value={newEpicDesc} onChange={e => setNewEpicDesc(e.target.value)} />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Start Date</label>
                                <input 
                                    type="date" 
                                    className="w-full border border-slate-200 bg-slate-50 text-slate-500 rounded-lg p-2.5 text-sm outline-none cursor-not-allowed" 
                                    value={newEpicStart} 
                                    readOnly 
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Target End Date</label>
                                <input 
                                    type="date" 
                                    className="w-full border border-slate-200 bg-slate-50 text-slate-500 rounded-lg p-2.5 text-sm outline-none cursor-not-allowed" 
                                    value={newEpicEnd} 
                                    readOnly 
                                />
                            </div>
                        </div>
                    </div>
                    <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-end gap-3 rounded-b-2xl">
                        <button onClick={() => setIsEpicModalOpen(false)} className="px-4 py-2 text-sm font-bold text-slate-600 hover:bg-slate-200 rounded-lg">Cancel</button>
                        <button onClick={handleCreateEpic} className="px-4 py-2 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm">Create Epic</button>
                    </div>
                </div>
            </div>
        )}
    </div>
  );
};

export default WorkManagement;