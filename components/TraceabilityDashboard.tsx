import React from 'react';
import { Iteration, BusinessComponent, JiraBug, ImpactItem } from '../types';
import { ArrowRight, AlertTriangle, Layers, GitCommit } from 'lucide-react';

interface TraceabilityDashboardProps {
  iterations: Iteration[];
  components: BusinessComponent[];
  bugs: JiraBug[];
}

const TraceabilityDashboard: React.FC<TraceabilityDashboardProps> = ({ iterations, components, bugs }) => {
  // Flatten all impacts
  const allImpacts = iterations.flatMap(i => i.impacts);

  // Filter components that have activity
  const activeComponents = components.filter(comp => {
      const hasImpacts = allImpacts.some(i => i.affectedComponentIds.includes(comp.id));
      const hasBugs = bugs.some(b => b.affectedComponentId === comp.id);
      return hasImpacts || hasBugs;
  });

  return (
    <div className="space-y-6 animate-fade-in">
        <div className="mb-6">
            <h2 className="text-xl font-bold text-slate-800">Traceability Matrix</h2>
            <p className="text-sm text-slate-500">Visualize the ripple effect: Impact → Component → Bugs</p>
        </div>

        <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
                <thead>
                    <tr className="border-b-2 border-slate-200">
                        <th className="py-4 px-4 text-xs font-bold text-slate-500 uppercase w-1/3">Business Component</th>
                        <th className="py-4 px-4 text-xs font-bold text-slate-500 uppercase w-1/3">Recent Impacts</th>
                        <th className="py-4 px-4 text-xs font-bold text-slate-500 uppercase w-1/3">Known Bugs</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                    {activeComponents.map(comp => {
                        const compImpacts = allImpacts.filter(i => i.affectedComponentIds.includes(comp.id));
                        const compBugs = bugs.filter(b => b.affectedComponentId === comp.id);

                        return (
                            <tr key={comp.id} className="hover:bg-slate-50 transition-colors">
                                <td className="p-4 align-top border-r border-slate-100">
                                    <div className="flex items-start gap-3">
                                        <div className="mt-1 p-2 bg-indigo-50 text-indigo-600 rounded">
                                            <Layers size={20} />
                                        </div>
                                        <div>
                                            <div className="font-bold text-slate-800">{comp.name}</div>
                                            <div className="text-xs text-slate-500 mt-1">{comp.description}</div>
                                            <div className="text-[10px] uppercase font-bold text-slate-400 mt-2">Owner: {comp.owner}</div>
                                        </div>
                                    </div>
                                </td>
                                <td className="p-4 align-top border-r border-slate-100">
                                    {compImpacts.length === 0 ? (
                                        <span className="text-xs text-slate-400 italic">No recent impacts</span>
                                    ) : (
                                        <div className="space-y-2">
                                            {compImpacts.map(imp => (
                                                <div key={imp.id} className="p-2 bg-slate-50 rounded border border-slate-100 flex items-start gap-2">
                                                    <GitCommit size={14} className="mt-0.5 text-slate-400" />
                                                    <div>
                                                        <div className="text-xs font-medium text-slate-700">{imp.title}</div>
                                                        <div className={`text-[10px] mt-1 inline-block px-1 rounded ${imp.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                                                            {imp.status}
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </td>
                                <td className="p-4 align-top">
                                     {compBugs.length === 0 ? (
                                        <span className="text-xs text-slate-400 italic">No linked bugs</span>
                                    ) : (
                                        <div className="space-y-2">
                                            {compBugs.map(bug => (
                                                <div key={bug.id} className="p-2 bg-red-50 rounded border border-red-100 flex items-start gap-2">
                                                    <AlertTriangle size={14} className="mt-0.5 text-red-500" />
                                                    <div>
                                                        <div className="text-xs font-bold text-red-900">{bug.jiraKey}</div>
                                                        <div className="text-xs text-red-700">{bug.title}</div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    </div>
  );
};

export default TraceabilityDashboard;
