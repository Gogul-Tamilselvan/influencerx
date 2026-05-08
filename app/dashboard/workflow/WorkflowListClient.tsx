"use client";

import { useState } from "react";
import { Briefcase, AlertCircle, ChevronDown, ChevronUp } from "lucide-react";
import { TaskSubmissionForm, PaymentStatusBadge } from "@/app/dashboard/TaskSubmissionForm";

export function WorkflowListClient({
  safeApplications,
  statusMeta,
}: {
  safeApplications: any[];
  statusMeta: any;
}) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const toggleExpand = (id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="divide-y divide-slate-100">
      {safeApplications.length === 0 ? (
        <div className="py-16 text-center">
          <Briefcase className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <p className="text-base font-medium text-slate-500">No active tasks found.</p>
          <p className="text-sm text-slate-400 mt-1">Apply to campaigns to see them here.</p>
        </div>
      ) : (
        safeApplications.map((app) => {
          const isExpanded = expandedId === app.id;
          return (
            <div key={app.id} className="hover:bg-slate-50/50 transition-colors">
              <div 
                className="p-4 md:p-6 grid grid-cols-12 gap-4 items-center cursor-pointer"
                onClick={() => toggleExpand(app.id)}
              >
                <div className="col-span-6 flex items-center gap-4">
                  <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-gradient-to-br from-blue-50 to-indigo-50 text-blue-600 shrink-0 flex items-center justify-center border border-blue-100">
                    <Briefcase className="w-4 h-4 md:w-5 md:h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-slate-900 text-sm md:text-base truncate">{app.campaignTitle}</p>
                    <p className="text-xs text-slate-500 mt-1">{statusMeta[app.status]?.note ?? "Campaign workflow update available"}</p>
                  </div>
                </div>
                <div className="col-span-3">
                  <span className={`inline-flex items-center px-3 py-1.5 rounded-full border text-[10px] font-black uppercase tracking-wider ${statusMeta[app.status]?.tone ?? "bg-slate-100 text-slate-700 border-slate-200"}`}>
                    {statusMeta[app.status]?.label ?? app.status}
                  </span>
                </div>
                <div className="col-span-3 flex justify-end items-center gap-4">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600 bg-slate-100 border border-slate-200 px-3 py-1.5 rounded-lg">
                    {app.status === "active" || app.status === "rejected" ? "Action Needed" : "Tracking"}
                  </span>
                  {isExpanded ? (
                    <ChevronUp className="w-5 h-5 text-slate-400" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-slate-400" />
                  )}
                </div>
              </div>

              {isExpanded && (
                <div className="px-4 md:px-6 pb-6 pt-2 border-t border-slate-50 bg-slate-50/30">
                  {(app.status === "active" || app.status === "rejected") && (
                    <div className="mt-4 ml-0 md:ml-[4.5rem]">
                      <TaskSubmissionForm
                        applicationId={app.id}
                        status={app.status as "active" | "rejected"}
                        reviewFeedback={app.review_feedback}
                      />
                    </div>
                  )}

                  {app.status === "submitted" && (
                    <div className="mt-4 ml-0 md:ml-[4.5rem] pl-4 border-l-2 border-amber-200">
                      <div className="flex items-center gap-2 p-3.5 rounded-xl bg-amber-50 border border-amber-100">
                        <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                        <p className="text-sm font-bold text-amber-800">Submission under review by admin.</p>
                      </div>
                    </div>
                  )}
                  {app.status === "resubmitted" && (
                    <div className="mt-4 ml-0 md:ml-[4.5rem] pl-4 border-l-2 border-blue-200">
                      <div className="flex items-center gap-2 p-3.5 rounded-xl bg-blue-50 border border-blue-100">
                        <AlertCircle className="w-4 h-4 text-blue-600 shrink-0" />
                        <p className="text-sm font-bold text-blue-800">Resubmission under review.</p>
                      </div>
                    </div>
                  )}
                  
                  <div className="mt-4 ml-0 md:ml-[4.5rem]">
                    <PaymentStatusBadge status={app.status} />
                  </div>
                </div>
              )}
            </div>
          );
        })
      )}
    </div>
  );
}
