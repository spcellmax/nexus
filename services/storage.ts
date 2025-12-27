import { Iteration, Member, BusinessComponent, JiraBug, Notification, Document, Release, Epic, Sprint, Ticket, SubTask, BusinessCall } from '../types';
import { 
  MOCK_ITERATION, INITIAL_MEMBERS, INITIAL_COMPONENTS, INITIAL_BUGS, 
  INITIAL_DOCS, INITIAL_RELEASES, INITIAL_EPICS, INITIAL_SPRINTS, INITIAL_TICKETS, INITIAL_SUBTASKS, INITIAL_BUSINESS_CALLS
} from '../constants';

const KEYS = {
  ITERATIONS: 'impact_map_iterations',
  MEMBERS: 'impact_map_members',
  COMPONENTS: 'impact_map_components',
  BUGS: 'impact_map_bugs',
  NOTIFICATIONS: 'impact_map_notifications',
  DOCS: 'impact_map_docs',
  RELEASES: 'impact_map_releases',
  EPICS: 'impact_map_epics',
  SPRINTS: 'impact_map_sprints',
  TICKETS: 'impact_map_tickets', 
  SUBTASKS: 'impact_map_subtasks',
  BUSINESS_CALLS: 'impact_map_business_calls'
};

export const storageService = {
  // Loaders
  getIterations: (): Iteration[] => {
    const data = localStorage.getItem(KEYS.ITERATIONS);
    return data ? JSON.parse(data) : [MOCK_ITERATION];
  },
  getMembers: (): Member[] => {
    const data = localStorage.getItem(KEYS.MEMBERS);
    return data ? JSON.parse(data) : INITIAL_MEMBERS;
  },
  getComponents: (): BusinessComponent[] => {
    const data = localStorage.getItem(KEYS.COMPONENTS);
    return data ? JSON.parse(data) : INITIAL_COMPONENTS;
  },
  getBugs: (): JiraBug[] => {
    const data = localStorage.getItem(KEYS.BUGS);
    return data ? JSON.parse(data) : INITIAL_BUGS;
  },
  getNotifications: (): Notification[] => {
    const data = localStorage.getItem(KEYS.NOTIFICATIONS);
    return data ? JSON.parse(data) : [];
  },
  getDocs: (): Document[] => {
    const data = localStorage.getItem(KEYS.DOCS);
    return data ? JSON.parse(data) : INITIAL_DOCS;
  },
  getReleases: (): Release[] => {
    const data = localStorage.getItem(KEYS.RELEASES);
    return data ? JSON.parse(data) : INITIAL_RELEASES;
  },
  // Work Management Loaders
  getEpics: (): Epic[] => {
    const data = localStorage.getItem(KEYS.EPICS);
    return data ? JSON.parse(data) : INITIAL_EPICS;
  },
  getSprints: (): Sprint[] => {
    const data = localStorage.getItem(KEYS.SPRINTS);
    return data ? JSON.parse(data) : INITIAL_SPRINTS;
  },
  getTickets: (): Ticket[] => {
    const data = localStorage.getItem(KEYS.TICKETS);
    return data ? JSON.parse(data) : INITIAL_TICKETS;
  },
  getSubTasks: (): SubTask[] => {
    const data = localStorage.getItem(KEYS.SUBTASKS);
    return data ? JSON.parse(data) : INITIAL_SUBTASKS;
  },
  getBusinessCalls: (): BusinessCall[] => {
    const data = localStorage.getItem(KEYS.BUSINESS_CALLS);
    return data ? JSON.parse(data) : INITIAL_BUSINESS_CALLS;
  },

  // Savers
  saveIterations: (data: Iteration[]) => localStorage.setItem(KEYS.ITERATIONS, JSON.stringify(data)),
  saveMembers: (data: Member[]) => localStorage.setItem(KEYS.MEMBERS, JSON.stringify(data)),
  saveComponents: (data: BusinessComponent[]) => localStorage.setItem(KEYS.COMPONENTS, JSON.stringify(data)),
  saveBugs: (data: JiraBug[]) => localStorage.setItem(KEYS.BUGS, JSON.stringify(data)),
  saveNotifications: (data: Notification[]) => localStorage.setItem(KEYS.NOTIFICATIONS, JSON.stringify(data)),
  saveDocs: (data: Document[]) => localStorage.setItem(KEYS.DOCS, JSON.stringify(data)),
  saveReleases: (data: Release[]) => localStorage.setItem(KEYS.RELEASES, JSON.stringify(data)),
  
  // Work Management Savers
  saveEpics: (data: Epic[]) => localStorage.setItem(KEYS.EPICS, JSON.stringify(data)),
  saveSprints: (data: Sprint[]) => localStorage.setItem(KEYS.SPRINTS, JSON.stringify(data)),
  saveTickets: (data: Ticket[]) => localStorage.setItem(KEYS.TICKETS, JSON.stringify(data)),
  saveSubTasks: (data: SubTask[]) => localStorage.setItem(KEYS.SUBTASKS, JSON.stringify(data)),
  saveBusinessCalls: (data: BusinessCall[]) => localStorage.setItem(KEYS.BUSINESS_CALLS, JSON.stringify(data)),

  // Reset
  reset: () => {
    localStorage.clear();
    window.location.reload();
  }
};