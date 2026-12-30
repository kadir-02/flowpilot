"use client";

import { useMemo, useState } from "react";
import {
  Users,
  UserRound,
  ShieldCheck,
  Mail,
  CreditCard,
  Activity,
  Search,
  CalendarDays,
} from "lucide-react";
import { adminApi } from "@/api/admin";
import type { AdminJob, Paginated } from "@/api/admin";
import { Alert, Button, useAction, useLoad } from "@/components/ui";

type Tab = "users" | "subscriptions" | "jobs";

const planStyles: Record<string, string> = {
  free: "bg-slate-100 text-slate-600",
  pro: "bg-[#009286]/10 text-[#009286]",
  business: "bg-purple-100 text-purple-700",
};

const statusStyles: Record<string, string> = {
  active: "bg-green-100 text-green-700",
  pending: "bg-amber-100 text-amber-700",
  processing: "bg-blue-100 text-blue-700",
  completed: "bg-green-100 text-green-700",
  failed: "bg-red-100 text-red-600",
  cancelled: "bg-red-100 text-red-600",
};

const formatDate = (value?: string) =>
  value ? new Date(value).toLocaleDateString("en-IN") : "—";

export default function Admin() {
  const [tab, setTab] = useState<Tab>("users");
  const [search, setSearch] = useState("");
  const [jobs, setJobs] = useState<Paginated<AdminJob>>();
  const [jobsError, setJobsError] = useState("");
  const [jobsLoading, setJobsLoading] = useState(false);

  const users = useLoad(adminApi.users);
  const subscriptions = useLoad(adminApi.subscriptions);
  const action = useAction();

  const loadJobs = async (page = 1) => {
    if (jobsLoading) return;

    setJobsLoading(true);
    setJobsError("");

    try {
      const data = await adminApi.jobs(page);
      setJobs(data);
    } catch (err) {
      setJobsError(err instanceof Error ? err.message : "Failed to load jobs");
    } finally {
      setJobsLoading(false);
    }
  };

  const selectTab = (id: Tab) => {
    setTab(id);

    if (id === "jobs" && !jobs) {
      void loadJobs(1);
    }
  };


  const activeUsers = users.data?.filter((u) => u.isActive).length ?? 0;
  const disabledUsers = users.data?.filter((u) => !u.isActive).length ?? 0;

  const filteredUsers = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return users.data ?? [];

    return (users.data ?? []).filter(
      (u) =>
        u.name.toLowerCase().includes(term) ||
        u.email.toLowerCase().includes(term),
    );
  }, [users.data, search]);

  const tabs: { id: Tab; label: string; icon: typeof Users; count?: number }[] =
    [
      { id: "users", label: "Users", icon: Users, count: users.data?.length },
      {
        id: "subscriptions",
        label: "Subscriptions",
        icon: CreditCard,
        count: subscriptions.data?.length,
      },
      { id: "jobs", label: "Jobs", icon: Activity },
    ];

  return (
    <div className="space-y-7">
      <div>
        <h1 className="text-3xl font-bold text-slate-800">Admin Dashboard</h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage accounts, review subscriptions, and monitor audit jobs.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#009286]/10 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Total Users</p>
            <Users className="text-[#009286]" size={22} />
          </div>
          <h2 className="mt-3 text-3xl font-bold text-slate-800">
            {users.data?.length ?? 0}
          </h2>
        </div>

        <div className="rounded-2xl border border-[#009286]/10 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Active Users</p>
            <UserRound className="text-green-600" size={22} />
          </div>
          <h2 className="mt-3 text-3xl font-bold text-green-600">
            {activeUsers}
          </h2>
        </div>

        <div className="rounded-2xl border border-[#009286]/10 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Disabled Users</p>
            <ShieldCheck className="text-red-500" size={22} />
          </div>
          <h2 className="mt-3 text-3xl font-bold text-red-500">
            {disabledUsers}
          </h2>
        </div>
      </div>

      <Alert>{action.error || users.error || subscriptions.error}</Alert>

      <div className="rounded-2xl border border-[#009286]/10 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-6 py-5">
          <div className="flex flex-wrap gap-2">
            {tabs.map(({ id, label, icon: Icon, count }) => (
              <button
                key={id}
                onClick={() => selectTab(id)}
                className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                  tab === id
                    ? "bg-[#009286] text-white"
                    : "bg-[#f2f9f9] text-slate-600 hover:bg-[#009286]/10 hover:text-[#009286]"
                }`}
              >
                <Icon size={17} />
                {label}
                {typeof count === "number" && (
                  <span
                    className={`rounded-md px-1.5 py-0.5 text-xs ${
                      tab === id ? "bg-white/20" : "bg-white"
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            ))}
          </div>

          {tab === "users" && (
            <div className="relative w-full sm:w-64">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name or email"
                className="w-full rounded-xl border border-gray-200 py-2.5 pl-9 pr-3 text-sm outline-none transition focus:border-[#009286] focus:ring-2 focus:ring-[#009286]/20"
              />
            </div>
          )}
        </div>

        {tab === "users" && (
          <>
            {!users.data && !users.error && (
              <p className="p-6 text-sm text-slate-500">Loading users...</p>
            )}

            {filteredUsers.length === 0 && users.data && (
              <p className="p-8 text-center text-sm text-slate-500">
                {search
                  ? "No users match your search."
                  : "No users registered yet."}
              </p>
            )}

            {filteredUsers.length > 0 && (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#f2f9f9] text-slate-600">
                    <tr>
                      <th className="px-6 py-4 font-semibold">#</th>
                      <th className="px-6 py-4 font-semibold">User</th>
                      <th className="px-6 py-4 font-semibold">Email</th>
                      <th className="px-6 py-4 font-semibold">Plan</th>
                      <th className="px-6 py-4 font-semibold">Role</th>
                      <th className="px-6 py-4 font-semibold">Status</th>
                      <th className="px-6 py-4 text-center font-semibold">
                        Action
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100">
                    {filteredUsers.map((u, index) => (
                      <tr key={u._id} className="transition hover:bg-[#f2f9f9]">
                        <td className="px-6 py-4 text-slate-500">
                          {index + 1}
                        </td>

                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#009286]/10 text-[#009286]">
                              <UserRound size={19} />
                            </div>
                            <span className="font-semibold text-slate-800">
                              {u.name}
                            </span>
                          </div>
                        </td>

                        <td className="px-6 py-4 text-slate-500">
                          <div className="flex items-center gap-2">
                            <Mail size={15} className="text-[#009286]" />
                            {u.email}
                          </div>
                        </td>

                        <td className="px-6 py-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                              planStyles[u.plan] ?? planStyles.free
                            }`}
                          >
                            {u.plan}
                          </span>
                        </td>

                        <td className="px-6 py-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                              u.role === "admin"
                                ? "bg-purple-100 text-purple-700"
                                : "bg-[#009286]/10 text-[#009286]"
                            }`}
                          >
                            {u.role}
                          </span>
                        </td>

                        <td className="px-6 py-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                              u.isActive
                                ? "bg-green-100 text-green-700"
                                : "bg-red-100 text-red-600"
                            }`}
                          >
                            {u.isActive ? "Active" : "Disabled"}
                          </span>
                        </td>

                        <td className="px-6 py-4 text-center">
                          <Button
                            disabled={action.busy || u.role === "admin"}
                            onClick={() =>
                              action.run(async () => {
                                await adminApi.setActive(u._id, !u.isActive);
                                await users.reload();
                              })
                            }
                            className={`!rounded-lg !text-white ${
                              u.isActive
                                ? "!bg-red-500 hover:!bg-red-600"
                                : "!bg-[#009286] hover:!bg-[#007d73]"
                            }`}
                          >
                            {u.isActive ? "Disable" : "Enable"}
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}

        {tab === "subscriptions" && (
          <>
            {!subscriptions.data && !subscriptions.error && (
              <p className="p-6 text-sm text-slate-500">
                Loading subscriptions...
              </p>
            )}

            {subscriptions.data?.length === 0 && (
              <p className="p-8 text-center text-sm text-slate-500">
                No subscriptions yet.
              </p>
            )}

            {subscriptions.data && subscriptions.data.length > 0 && (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#f2f9f9] text-slate-600">
                    <tr>
                      <th className="px-6 py-4 font-semibold">User</th>
                      <th className="px-6 py-4 font-semibold">Email</th>
                      <th className="px-6 py-4 font-semibold">Plan</th>
                      <th className="px-6 py-4 font-semibold">Status</th>
                      <th className="px-6 py-4 font-semibold">Renews</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100">
                    {subscriptions.data.map((s) => (
                      <tr key={s._id} className="transition hover:bg-[#f2f9f9]">
                        <td className="px-6 py-4 font-semibold text-slate-800">
                          {s.user?.name ?? "Deleted user"}
                        </td>
                        <td className="px-6 py-4 text-slate-500">
                          {s.user?.email ?? "—"}
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                              planStyles[s.plan] ?? planStyles.free
                            }`}
                          >
                            {s.plan}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                              statusStyles[s.status] ??
                              "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {s.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-slate-500">
                          <div className="flex items-center gap-2">
                            <CalendarDays
                              size={15}
                              className="text-[#009286]"
                            />
                            {s.cancelAtPeriodEnd
                              ? `Ends ${formatDate(s.currentPeriodEnd)}`
                              : formatDate(s.currentPeriodEnd)}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}

        {tab === "jobs" && (
  <>
    {jobsLoading && (
      <p className="p-6 text-sm text-slate-500">Loading jobs...</p>
    )}

    {jobsError && (
      <p className="p-6 text-sm text-red-500">{jobsError}</p>
    )}

    {jobs && jobs.items.length === 0 && (
      <p className="p-8 text-center text-sm text-slate-500">
        No audit jobs yet.
      </p>
    )}

    {jobs && jobs.items.length > 0 && (
      <>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#f2f9f9] text-slate-600">
              <tr>
                <th className="px-6 py-4 font-semibold">Website</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 font-semibold">Started</th>
                <th className="px-6 py-4 font-semibold">Duration</th>
                <th className="px-6 py-4 font-semibold">Failure</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {jobs.items.map((job) => (
                <tr
                  key={job._id}
                  className="transition hover:bg-[#f2f9f9]"
                >
                  <td className="px-6 py-4">
                    <p className="font-semibold text-slate-800">
                      {job.website?.name ?? "Unknown"}
                    </p>
                    <p className="truncate text-xs text-slate-400">
                      {job.website?.url}
                    </p>
                  </td>

                  <td className="px-6 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                        statusStyles[job.status] ??
                        "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {job.status}
                    </span>
                  </td>

                  <td className="px-6 py-4 text-slate-500">
                    {formatDate(job.createdAt)}
                  </td>

                  <td className="px-6 py-4 text-slate-500">
                    {job.durationMs
                      ? `${(job.durationMs / 1000).toFixed(1)}s`
                      : "—"}
                  </td>

                  <td className="max-w-xs truncate px-6 py-4 text-slate-500">
                    {job.failureReason ?? "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 px-6 py-4">
          <p className="text-sm text-slate-500">
            Page {jobs.page} of {jobs.pages} · {jobs.total} jobs
          </p>

          <div className="flex gap-2">
            <Button
              disabled={jobs.page <= 1 || jobsLoading}
              onClick={() => void loadJobs(jobs.page - 1)}
              className="!rounded-lg !bg-[#f2f9f9] !px-4 !text-[#009286] hover:!bg-[#009286]/10"
            >
              Previous
            </Button>

            <Button
              disabled={jobs.page >= jobs.pages || jobsLoading}
              onClick={() => void loadJobs(jobs.page + 1)}
              className="!rounded-lg !bg-[#009286] !px-4 !text-white hover:!bg-[#007d73]"
            >
              Next
            </Button>
          </div>
        </div>
      </>
    )}
  </>
)}
      </div>
    </div>
  );
}
