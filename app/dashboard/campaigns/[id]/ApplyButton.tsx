"use client";

import { useState, useRef } from "react";
import { Send, AlertTriangle, X } from "lucide-react";
import { applyToCampaign } from "@/app/actions";

export function ApplyButton({ campaignId }: { campaignId: string }) {
  const [open, setOpen] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  return (
    <>
      {/* Trigger button */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="app-button w-full flex items-center justify-center gap-2 text-base py-3.5"
      >
        <Send className="w-5 h-5" /> Apply for Campaign
      </button>

      {/* Confirmation modal */}
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />

          {/* Dialog */}
          <div className="relative bg-white rounded-3xl shadow-2xl border border-slate-200 max-w-md w-full p-8 animate-fade-in">
            {/* Close */}
            <button
              onClick={() => setOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Icon */}
            <div className="flex items-center justify-center w-14 h-14 rounded-2xl bg-blue-50 border border-blue-100 mx-auto mb-5">
              <AlertTriangle className="w-7 h-7 text-blue-600" />
            </div>

            <h2 className="text-xl font-bold text-slate-900 text-center mb-2">
              Confirm Application
            </h2>
            <p className="text-slate-500 text-center text-sm leading-relaxed mb-6">
              Are you sure you want to apply for this campaign? Once submitted,
              your application will be sent to the admin for review.
            </p>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-semibold hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>

              {/* Hidden form — submitted programmatically */}
              <form ref={formRef} action={applyToCampaign} className="flex-1">
                <input type="hidden" name="campaign_id" value={campaignId} />
                <button
                  type="submit"
                  className="app-button w-full flex items-center justify-center gap-2 py-2.5"
                >
                  <Send className="w-4 h-4" /> Yes, Apply
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
