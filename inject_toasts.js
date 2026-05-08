const fs = require('fs');
let code = fs.readFileSync('app/actions.ts', 'utf8');

if (!code.includes('import { setServerToast }')) {
  code = code.replace('import { notifyUser } from "@/lib/notifications";', 'import { notifyUser } from "@/lib/notifications";\nimport { setServerToast } from "@/lib/toast";');
}

const replacements = [
  { search: 'redirect("/signup-success");', replace: 'await setServerToast("Account created successfully.");\n  redirect("/signup-success");' },
  { search: 'revalidatePath("/admin/staff");\n  revalidatePath("/admin/creators");', replace: 'await setServerToast("Creator approved successfully.");\n  revalidatePath("/admin/staff");\n  revalidatePath("/admin/creators");' },
  { search: 'revalidatePath("/admin/campaigns");\n  revalidatePath("/dashboard");\n}', replace: 'await setServerToast("Campaign created successfully.");\n  revalidatePath("/admin/campaigns");\n  revalidatePath("/dashboard");\n}' },
  { search: 'revalidatePath("/dashboard");\n  revalidatePath("/dashboard/campaigns");', replace: 'await setServerToast("Applied to campaign successfully!");\n  revalidatePath("/dashboard");\n  revalidatePath("/dashboard/campaigns");' },
  { search: 'revalidatePath("/dashboard");\n  revalidatePath("/dashboard/settings");', replace: 'await setServerToast("Profile settings updated.");\n  revalidatePath("/dashboard");\n  revalidatePath("/dashboard/settings");' },
  { search: 'revalidatePath("/admin");\n  revalidatePath("/admin/tasks");\n  revalidatePath("/admin/campaigns");', replace: 'await setServerToast("Task updated successfully.");\n  revalidatePath("/admin");\n  revalidatePath("/admin/tasks");\n  revalidatePath("/admin/campaigns");' },
  { search: 'revalidatePath("/admin/campaigns");\n  revalidatePath(`/admin/campaigns/${id}`);\n  revalidatePath("/dashboard");', replace: 'await setServerToast("Campaign updated.");\n  revalidatePath("/admin/campaigns");\n  revalidatePath(`/admin/campaigns/${id}`);\n  revalidatePath("/dashboard");' },
  { search: 'revalidatePath("/dashboard");\n  revalidatePath("/admin/tasks");\n  revalidatePath("/staff/tasks");', replace: 'await setServerToast("Task submission updated.");\n  revalidatePath("/dashboard");\n  revalidatePath("/admin/tasks");\n  revalidatePath("/staff/tasks");' }
];

replacements.forEach(r => {
  code = code.split(r.search).join(r.replace);
});

fs.writeFileSync('app/actions.ts', code);
console.log('Injected toasts!');
