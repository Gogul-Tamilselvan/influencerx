"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronRight, Briefcase, Search } from "lucide-react";

export function ActiveCampaignsClient({ tasks }: { tasks: any[] }) {
  const [search, setSearch] = useState("");

  const filteredTasks = tasks.filter(task => 
    task.campaignTitle?.toLowerCase().includes(search.toLowerCase()) || 
    task.creatorName?.toLowerCase().includes(search.toLowerCase())
  );

  if (tasks.length === 0) return null;

  return (
    <section>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
        <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <Briefcase className="w-4 h-4 text-amber-500" />
          Active Campaigns
          <span className="ml-1 text-xs font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full">{tasks.length}</span>
        </h2>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="Filter by campaign or creator..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all w-full sm:w-64 shadow-sm"
          />
        </div>
      </div>
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm overflow-x-auto">
        <div className="min-w-[600px]">
          <div className="grid grid-cols-12 px-6 py-4 border-b border-slate-100 bg-slate-50 text-xs font-bold text-slate-500 uppercase tracking-wider">
            <div className="col-span-5">Campaign Details</div>
            <div className="col-span-4">Creator</div>
            <div className="col-span-3 text-right">Budget</div>
          </div>
          <div className="divide-y divide-slate-100">
            {filteredTasks.length > 0 ? filteredTasks.map(task => (
              <Link 
                key={task.id} 
                href={`/admin/campaigns/${task.campaignId}`}
                className="grid grid-cols-12 px-6 py-4 items-center hover:bg-amber-50/50 transition group border-l-2 border-transparent hover:border-amber-500 bg-white"
              >
                <div className="col-span-5">
                  <p className="font-bold text-slate-900 text-sm group-hover:text-amber-700 transition-colors">{task.campaignTitle}</p>
                  {task.brandName && <p className="text-xs text-slate-500 mt-0.5">{task.brandName}</p>}
                </div>
                <div className="col-span-4">
                  <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-100 text-sm text-slate-600 font-medium group-hover:bg-white group-hover:border-amber-200 group-hover:text-amber-800 transition-colors">
                    {task.creatorName}
                  </span>
                </div>
                <div className="col-span-3 flex items-center justify-end gap-3 text-right">
                  <span className="font-bold text-slate-800 text-sm bg-slate-50 px-3 py-1 rounded-lg group-hover:bg-amber-100 group-hover:text-amber-900 transition-colors">
                    ₹{Number(task.budget ?? 0).toLocaleString()}
                  </span>
                  <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-amber-500 transition-colors" />
                </div>
              </Link>
            )) : (
              <div className="px-6 py-8 text-center text-slate-500 text-sm">
                No campaigns found matching "{search}"
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
