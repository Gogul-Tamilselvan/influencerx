import { requireAdmin } from "@/lib/auth";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { assignCreatorToStaff, assignStaffWork, createStaff, deleteStaff, updateStaffAssignmentStatus } from "@/app/actions";
import { TopBar } from "@/app/components";
import {
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Mail,
  Phone,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
} from "lucide-react";

export const dynamic = "force-dynamic";

const workTypes = [
  { value: "creator_review", label: "Creator Review" },
  { value: "task_review", label: "Task Review" },
  { value: "campaign_ops", label: "Campaign Ops" },
  { value: "payment_followup", label: "Payment Follow-up" },
];

const priorityTone: Record<string, string> = {
  low: "bg-slate-100 text-slate-600",
  medium: "bg-blue-100 text-blue-700",
  high: "bg-amber-100 text-amber-700",
  urgent: "bg-red-100 text-red-700",
};

export default async function AdminStaffPage() {
  await requireAdmin();
  const supabase = await createAdminSupabase();

  const [{ data: staffList }, { data: assignments, error: assignmentsError }] = await Promise.all([
    supabase
      .from("users")
      .select("id, name, email, phone, created_at, status")
      .eq("role", "staff")
      .order("created_at", { ascending: false }),
    supabase
      .from("staff_assignments")
      .select("id, title, work_type, priority, status, due_date, notes, created_at, staff:users!staff_assignments_staff_id_fkey(id, name, email)")
      .order("created_at", { ascending: false })
      .limit(50),
  ]);

  const { data: creators } = await supabase
    .from("users")
    .select("id, name, email, status, niche, followers_count, assigned_staff_id")
    .eq("role", "creator")
    .order("created_at", { ascending: false })
    .limit(100);

  const safeStaff = staffList ?? [];
  const safeCreators = creators ?? [];
  const safeAssignments = assignments ?? [];
  const openAssignments = safeAssignments.filter((assignment) => assignment.status !== "completed").length;
  const assignedCreators = safeCreators.filter((creator) => creator.assigned_staff_id).length;

  return (
    <>
      <TopBar title="Staff Management" subtitle="Create staff accounts and assign operational work" />
      <main className="p-6 md:p-10 space-y-6 bg-[#f8fafc] min-h-screen">
        <section className="bg-white border border-slate-200 rounded-3xl p-6 md:p-7 shadow-sm">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
            <div>
              <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">Team Workbench</h2>
              <p className="text-slate-500 mt-1">Create staff, assign daily work, and keep creator/task operations moving.</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-sky-700">
                <p className="text-[11px] uppercase tracking-wider font-semibold">Active Staff</p>
                <p className="mt-1 text-2xl font-extrabold">{safeStaff.length}</p>
              </div>
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-emerald-700">
                <p className="text-[11px] uppercase tracking-wider font-semibold">Open Work</p>
                <p className="mt-1 text-2xl font-extrabold">{openAssignments}</p>
              </div>
              <div className="col-span-2 rounded-xl border border-violet-200 bg-violet-50 px-4 py-3 text-violet-700">
                <p className="text-[11px] uppercase tracking-wider font-semibold">Assigned Creators</p>
                <p className="mt-1 text-2xl font-extrabold">{assignedCreators}/{safeCreators.length}</p>
              </div>
            </div>
          </div>
        </section>

        <section className="grid gap-6 xl:grid-cols-[1fr_1fr]">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center">
                <UserPlus className="w-4.5 h-4.5 text-blue-600" />
              </div>
              <div>
                <h2 className="text-base font-bold text-gray-900">Create Staff</h2>
                <p className="text-xs text-gray-500">Staff can verify creators and review task submissions</p>
              </div>
            </div>

            <form action={createStaff} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5 block">Full Name</label>
                  <input name="name" className="app-input" placeholder="Ravi Kumar" required />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5 block">Phone</label>
                  <input name="phone" className="app-input" placeholder="+91 98765 43210" />
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5 block">Email Address</label>
                <input name="email" type="email" className="app-input" placeholder="staff@influencex.in" required />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5 block">Temporary Password</label>
                <input name="password" type="password" className="app-input" placeholder="Set a secure password" required minLength={8} />
              </div>

              <div className="rounded-xl bg-blue-50 border border-blue-100 px-4 py-3 text-xs text-blue-700 font-medium">
                <ShieldCheck className="w-3.5 h-3.5 inline mr-1.5" />
                Payment actions remain admin-only.
              </div>

              <button className="app-button w-full">
                <UserPlus className="w-4 h-4" /> Create Staff Account
              </button>
            </form>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 flex items-center justify-center">
                <BriefcaseBusiness className="w-4.5 h-4.5 text-emerald-600" />
              </div>
              <div>
                <h2 className="text-base font-bold text-gray-900">Assign Work</h2>
                <p className="text-xs text-gray-500">Create a clear staff task with priority and due date</p>
              </div>
            </div>

            <form action={assignStaffWork} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5 block">Staff Member</label>
                  <select name="staff_id" className="app-input" required>
                    <option value="">Select staff</option>
                    {safeStaff.map((staff) => (
                      <option key={staff.id} value={staff.id}>{staff.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5 block">Work Type</label>
                  <select name="work_type" className="app-input" required>
                    {workTypes.map((type) => (
                      <option key={type.value} value={type.value}>{type.label}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5 block">Work Title</label>
                <input name="title" className="app-input" placeholder="Review pending creator profiles" required />
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5 block">Priority</label>
                  <select name="priority" className="app-input" defaultValue="medium">
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5 block">Due Date</label>
                  <input name="due_date" type="date" className="app-input" />
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5 block">Notes</label>
                <textarea name="notes" rows={3} className="app-input resize-none" placeholder="Add context, filters, or expected outcome" />
              </div>
              <button className="app-button w-full" disabled={safeStaff.length === 0}>
                <ClipboardList className="w-4 h-4" /> Assign Work
              </button>
            </form>
          </div>
        </section>

        <section className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center">
                <Users className="w-4.5 h-4.5 text-slate-600" />
              </div>
              <div>
                <h2 className="text-base font-bold text-gray-900">Current Staff</h2>
                <p className="text-xs text-gray-500">{safeStaff.length} members</p>
              </div>
            </div>

            <div className="space-y-3">
              {safeStaff.length === 0 ? (
                <div className="text-center py-10 text-gray-400">
                  <Users className="w-8 h-8 mx-auto mb-2 opacity-30" />
                  <p className="text-sm italic">No staff members yet.</p>
                </div>
              ) : safeStaff.map((staff) => (
                <div key={staff.id} className="flex items-center gap-3 p-4 rounded-xl bg-gray-50 hover:bg-blue-50/40 border border-transparent hover:border-blue-100 transition-all">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-indigo-600 flex items-center justify-center text-white font-bold text-sm shrink-0">
                    {staff.name?.charAt(0)?.toUpperCase() ?? "S"}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-gray-900">{staff.name}</p>
                    <p className="text-xs text-gray-500 flex items-center gap-1 truncate">
                      <Mail className="w-3 h-3 shrink-0" /> {staff.email}
                    </p>
                    {staff.phone && staff.phone !== "0000000000" && (
                      <p className="text-xs text-gray-400 flex items-center gap-1 mt-0.5">
                        <Phone className="w-3 h-3" /> {staff.phone}
                      </p>
                    )}
                  </div>
                  <form action={deleteStaff}>
                    <input type="hidden" name="staff_id" value={staff.id} />
                    <button type="submit" className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all" title="Remove staff">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </form>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-9 h-9 rounded-xl bg-violet-50 flex items-center justify-center">
                <ClipboardList className="w-4.5 h-4.5 text-violet-600" />
              </div>
              <div>
                <h2 className="text-base font-bold text-gray-900">Assigned Work</h2>
                <p className="text-xs text-gray-500">Latest assignments across the staff team</p>
              </div>
            </div>

            {assignmentsError ? (
              <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                Run the staff assignments SQL migration before using this section.
              </div>
            ) : safeAssignments.length === 0 ? (
              <div className="text-center py-12 text-gray-400">
                <ClipboardList className="w-9 h-9 mx-auto mb-2 opacity-30" />
                <p className="text-sm italic">No work assigned yet.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {safeAssignments.map((assignment) => {
                  const staff = Array.isArray(assignment.staff) ? assignment.staff[0] : assignment.staff;
                  const typeLabel = workTypes.find((type) => type.value === assignment.work_type)?.label ?? assignment.work_type;
                  return (
                    <div key={assignment.id} className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-bold text-slate-900">{assignment.title}</h3>
                            <span className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full ${priorityTone[assignment.priority] ?? priorityTone.medium}`}>
                              {assignment.priority}
                            </span>
                            <span className={`badge badge-${assignment.status}`}>{assignment.status}</span>
                          </div>
                          <p className="text-xs text-slate-500 mt-1">
                            {typeLabel} assigned to <span className="font-semibold text-slate-700">{staff?.name ?? "Staff"}</span>
                          </p>
                          {assignment.due_date && (
                            <p className="text-xs text-slate-500 mt-2 flex items-center gap-1">
                              <CalendarDays className="w-3.5 h-3.5" /> Due {new Date(`${assignment.due_date}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                            </p>
                          )}
                          {assignment.notes && (
                            <p className="text-xs text-slate-600 bg-white border border-slate-100 rounded-lg px-3 py-2 mt-3">{assignment.notes}</p>
                          )}
                        </div>
                        <div className="flex gap-2 shrink-0">
                          {assignment.status !== "completed" && (
                            <form action={updateStaffAssignmentStatus}>
                              <input type="hidden" name="assignment_id" value={assignment.id} />
                              <input type="hidden" name="status" value="completed" />
                              <button className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white flex items-center justify-center transition-all" title="Mark completed">
                                <CheckCircle2 className="w-4 h-4" />
                              </button>
                            </form>
                          )}
                          {assignment.status !== "cancelled" && (
                            <form action={updateStaffAssignmentStatus}>
                              <input type="hidden" name="assignment_id" value={assignment.id} />
                              <input type="hidden" name="status" value="cancelled" />
                              <button className="w-9 h-9 rounded-lg bg-red-50 text-red-600 hover:bg-red-600 hover:text-white flex items-center justify-center transition-all" title="Cancel assignment">
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </form>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-9 h-9 rounded-xl bg-amber-50 flex items-center justify-center">
              <Users className="w-4.5 h-4.5 text-amber-600" />
            </div>
            <div>
              <h2 className="text-base font-bold text-gray-900">Assign Creators to Staff</h2>
              <p className="text-xs text-gray-500">Staff dashboards and review queues will show only their assigned creators.</p>
            </div>
          </div>

          {safeCreators.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <Users className="w-9 h-9 mx-auto mb-2 opacity-30" />
              <p className="text-sm italic">No creators found.</p>
            </div>
          ) : (
            <div className="overflow-hidden rounded-xl border border-slate-200">
              <div className="hidden md:grid grid-cols-[minmax(0,1.5fr)_120px_150px_minmax(220px,280px)_76px] gap-4 bg-slate-50 px-4 py-3 text-[11px] font-black uppercase tracking-wider text-slate-400">
                <span>Creator</span>
                <span>Status</span>
                <span>Current Staff</span>
                <span>Assign To</span>
                <span className="text-right">Action</span>
              </div>

              <div className="divide-y divide-slate-100 bg-white">
                {safeCreators.map((creator) => {
                  const assignedStaff = safeStaff.find((staff) => staff.id === creator.assigned_staff_id);
                  return (
                    <form
                      key={creator.id}
                      action={assignCreatorToStaff}
                      className="grid gap-3 px-4 py-4 md:grid-cols-[minmax(0,1.5fr)_120px_150px_minmax(220px,280px)_76px] md:items-center md:gap-4 hover:bg-slate-50/70 transition-colors"
                    >
                      <input type="hidden" name="creator_id" value={creator.id} />

                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 text-white flex items-center justify-center font-black text-sm shrink-0">
                          {creator.name?.charAt(0)?.toUpperCase() ?? "C"}
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-bold text-slate-900 truncate">{creator.name || "Unnamed creator"}</h3>
                          <p className="text-xs text-slate-500 truncate">{creator.email}</p>
                          <p className="text-[11px] text-slate-400 truncate">
                            {creator.niche || "No niche"} · {Number(creator.followers_count ?? 0).toLocaleString()} followers
                          </p>
                        </div>
                      </div>

                      <div className="flex md:block">
                        <span className={`badge badge-${creator.status}`}>{creator.status}</span>
                      </div>

                      <p className={`text-sm font-semibold truncate ${assignedStaff ? "text-slate-700" : "text-amber-700"}`}>
                        {assignedStaff?.name ?? "Unassigned"}
                      </p>

                      <select name="staff_id" className="app-input !py-2.5 text-sm bg-white" defaultValue={creator.assigned_staff_id ?? ""}>
                        <option value="">Unassigned</option>
                        {safeStaff.map((staff) => (
                          <option key={staff.id} value={staff.id}>{staff.name}</option>
                        ))}
                      </select>

                      <button className="rounded-xl bg-slate-900 text-white px-4 py-2.5 text-sm font-bold hover:bg-black transition-all md:justify-self-end">
                        Save
                      </button>
                    </form>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      </main>
    </>
  );
}
