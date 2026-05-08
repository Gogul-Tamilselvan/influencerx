"use client";

import { useState } from "react";
import { submitTask, resubmitTask } from "@/app/actions";
import {
  Link2, Plus, X, Send, AlertCircle, CheckCircle2,
  Clock, IndianRupee, Image as ImageIcon, FileText
} from "lucide-react";

interface TaskSubmissionFormProps {
  applicationId: string;
  status: "active" | "rejected";
  reviewFeedback: string | null;
}

export function TaskSubmissionForm({ applicationId, status, reviewFeedback }: TaskSubmissionFormProps) {
  const [imageUrls, setImageUrls] = useState<string[]>([""]);
  const action = status === "rejected" ? resubmitTask : submitTask;

  const addImageUrl = () => setImageUrls([...imageUrls, ""]);
  const removeImageUrl = (i: number) => setImageUrls(imageUrls.filter((_, idx) => idx !== i));
  const updateImageUrl = (i: number, val: string) => {
    const updated = [...imageUrls];
    updated[i] = val;
    setImageUrls(updated);
  };

  return (
    <div className="mt-4 ml-11 pl-4 border-l-2 border-blue-100">
      {reviewFeedback && (
        <div className="flex items-start gap-2 p-3 mb-4 rounded-xl bg-red-50 border border-red-100 text-sm font-medium text-red-700">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-red-500" />
          <span><strong>Admin feedback:</strong> {reviewFeedback}</span>
        </div>
      )}

      <form action={action} className="space-y-3">
        <input type="hidden" name="application_id" value={applicationId} />

        {/* Post Link */}
        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">
            Instagram Post / Reel URL *
          </label>
          <div className="relative">
            <Link2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              name="post_link"
              required
              placeholder="https://instagram.com/p/..."
              className="app-input !pl-10 !py-2.5 text-sm w-full"
            />
          </div>
        </div>

        {/* Caption */}
        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">
            Caption / Description
          </label>
          <div className="relative">
            <FileText className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
            <textarea
              name="caption"
              rows={2}
              placeholder="Write the caption used in the post..."
              className="app-input !pl-10 !py-2.5 text-sm w-full resize-none"
            />
          </div>
        </div>

        {/* Screenshot URLs */}
        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">
            Screenshot / Proof URLs
          </label>
          <div className="space-y-2">
            {imageUrls.map((url, i) => (
              <div key={i} className="flex items-center gap-2">
                <div className="relative flex-1">
                  <ImageIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    name="submission_images"
                    value={url}
                    onChange={e => updateImageUrl(i, e.target.value)}
                    placeholder="Image or screenshot URL..."
                    className="app-input !pl-10 !py-2 text-sm w-full"
                  />
                </div>
                {imageUrls.length > 1 && (
                  <button type="button" onClick={() => removeImageUrl(i)} className="p-1.5 text-slate-400 hover:text-red-500 transition-colors">
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
            <button
              type="button"
              onClick={addImageUrl}
              className="flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-700 mt-1"
            >
              <Plus className="w-3.5 h-3.5" /> Add another image URL
            </button>
          </div>
        </div>

        <button type="submit" className="app-button w-full !py-2.5 gap-2">
          <Send className="w-4 h-4" />
          {status === "rejected" ? "Resubmit Deliverable" : "Submit Deliverable"}
        </button>
      </form>
    </div>
  );
}

interface PaymentStatusBadgeProps {
  status: string;
}

export function PaymentStatusBadge({ status }: PaymentStatusBadgeProps) {
  if (status === "approved") {
    return (
      <div className="mt-3 ml-11 pl-4 border-l-2 border-emerald-100">
        <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-50 border border-emerald-100">
          <Clock className="w-4 h-4 text-emerald-600 shrink-0" />
          <div>
            <p className="text-xs font-bold text-emerald-700">Submission Approved!</p>
            <p className="text-xs text-emerald-600 mt-0.5">Payment will be processed within <strong>7 business days</strong>.</p>
          </div>
        </div>
      </div>
    );
  }
  if (status === "paid") {
    return (
      <div className="mt-3 ml-11 pl-4 border-l-2 border-blue-100">
        <div className="flex items-center gap-2 p-3 rounded-xl bg-blue-50 border border-blue-100">
          <IndianRupee className="w-4 h-4 text-blue-600 shrink-0" />
          <div>
            <p className="text-xs font-bold text-blue-700">Payment Processed!</p>
            <p className="text-xs text-blue-600 mt-0.5">Payment has been sent to your registered account.</p>
          </div>
        </div>
      </div>
    );
  }
  if (status === "completed") {
    return (
      <div className="mt-3 ml-11 pl-4 border-l-2 border-slate-100">
        <div className="flex items-center gap-2 p-3 rounded-xl bg-slate-50 border border-slate-100">
          <CheckCircle2 className="w-4 h-4 text-slate-500 shrink-0" />
          <p className="text-xs font-bold text-slate-600">Campaign Completed</p>
        </div>
      </div>
    );
  }
  return null;
}
