
"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { auditsApi } from "@/api/audits";
import { websitesApi } from "@/api/websites";
import {
  Alert,
  Button,
  Field,
  Score,
  useAction,
  useLoad,
} from "@/components/ui";
import {
  Globe,
  Pencil,
  Trash2,
  Play,
  History,
  Sparkles,
} from "lucide-react";

export default function WebsiteDetail() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const load = useCallback(async () => {
    const [site, { audits }] = await Promise.all([
      websitesApi.get(id),
      auditsApi.list(),
    ]);

    return {
      site,
      audits: audits.filter((a) => a.website?._id === id),
    };
  }, [id]);

  const { data, error, reload } = useLoad(load);
  const action = useAction();
  const [selected, setSelected] = useState("");

  const running = data?.audits.some(
    (a) => a.status === "pending" || a.status === "processing"
  );

  useEffect(() => {
    if (!running) return;

    const t = setInterval(reload, 4000);
    return () => clearInterval(t);
  }, [running, reload]);

  if (!data) {
    return error ? (
      <Alert>{error}</Alert>
    ) : (
      <p className="text-slate-500">Loading...</p>
    );
  }

  const { site, audits } = data;

  const audit =
    audits.find((a) => a._id === selected) ?? audits[0];

  const act = (fn: () => Promise<unknown>) =>
    action.run(async () => {
      await fn();
      await reload();
    });

  const save = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const v = Object.fromEntries(
      new FormData(e.currentTarget)
    ) as {
      name: string;
      url: string;
    };

    act(() => websitesApi.update(id, v));
  };

  return (
    <div className="space-y-7">

      {/* Header */}
      <header className="flex flex-wrap items-center gap-4">

        <div className="flex flex-1 items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#009286]/10 text-[#009286]">
            <Globe size={25} />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-slate-800 sm:text-3xl">
              {site.name}
            </h1>
            <p className="text-sm text-slate-500">
              Website Audit Details
            </p>
          </div>
        </div>

        <Button
          disabled={action.busy || running}
          onClick={() => act(() => auditsApi.run(id))}
          className="!rounded-xl !bg-[#009286] !text-white hover:!bg-[#007d73]"
        >
          <Play size={16} className="mr-2 inline" />
          {running ? "Audit running..." : "Run Audit"}
        </Button>

      </header>

      {/* Website Edit */}
      <details className="group rounded-2xl border border-[#009286]/10 bg-white shadow-sm">

        <summary className="flex cursor-pointer list-none items-center gap-3 p-5 font-semibold text-slate-800">
          <Pencil size={19} className="text-[#009286]" />
          Edit Website
          <span className="ml-auto text-sm text-[#009286]">
            Edit details
          </span>
        </summary>

        <div className="border-t border-gray-100 p-5">

          <form onSubmit={save} className="space-y-4">

            <Field
              label="Website Name"
              name="name"
              defaultValue={site.name}
            />

            <Field
              label="Website Address"
              name="url"
              type="url"
              defaultValue={site.url}
            />

            <div className="flex flex-wrap gap-3">

              <Button
                disabled={action.busy}
                className="!rounded-xl !bg-[#009286] !text-white"
              >
                Save Changes
              </Button>

              <Button
                type="button"
                className="!rounded-xl !bg-red-600 !text-white hover:!bg-red-700"
                onClick={() =>
                  confirm("Delete this website?") &&
                  action.run(async () => {
                    await websitesApi.remove(id);
                    router.replace("/dashboard");
                  })
                }
              >
                <Trash2 size={16} className="mr-2 inline" />
                Delete Website
              </Button>

            </div>

          </form>
        </div>
      </details>

      <Alert>{action.error || error}</Alert>

      {/* Audit History */}
      <section className="rounded-2xl border border-[#009286]/10 bg-white p-5 shadow-sm">

        <div className="mb-4 flex items-center gap-3">
          <History size={21} className="text-[#009286]" />

          <h2 className="text-lg font-bold text-slate-800">
            Audit History
          </h2>
        </div>

        {!audit ? (
          <p className="py-5 text-sm text-slate-500">
            No audits yet. Run one now or wait for the schedule.
          </p>
        ) : (
          <label className="block text-sm font-medium text-slate-700">
            Select Audit

            <select
              className="mt-2 w-full rounded-xl border border-gray-200 bg-white px-4 py-3 outline-none focus:border-[#009286]"
              value={audit._id}
              onChange={(e) => setSelected(e.target.value)}
            >
              {audits.map((a) => (
                <option key={a._id} value={a._id}>
                  {new Date(a.createdAt).toLocaleString()} ({a.status})
                </option>
              ))}
            </select>
          </label>
        )}

      </section>

      {audit?.status === "failed" && (
        <Alert>{audit.errorMessage ?? "This audit failed."}</Alert>
      )}

      {/* Audit Report */}
      {audit?.report && (
        <section className="rounded-2xl border border-[#009286]/10 bg-white p-6 shadow-sm">

          <h2 className="mb-6 text-xl font-bold text-slate-800">
            Audit Report
          </h2>

          <div className="flex flex-wrap items-center gap-8">

            <Score value={audit.report.overallScore} />

            <div className="grid flex-1 grid-cols-2 gap-5 sm:grid-cols-3">

              {Object.entries(audit.report.categories).map(([k, c]) => (
                <div key={k} className="rounded-xl bg-[#f2f9f9] p-4">
                  <p className="text-sm capitalize text-slate-500">
                    {k}
                  </p>

                  <p className="mt-1 text-2xl font-bold text-[#009286]">
                    {c.score}
                  </p>
                </div>
              ))}

            </div>

          </div>

          {/* Issues */}
          <div className="mt-7 border-t border-gray-100 pt-5">

            <h3 className="mb-4 font-bold text-slate-800">
              Issues & Recommendations
            </h3>

            <div className="divide-y divide-gray-100">

              {Object.values(audit.report.categories)
                .flatMap((c) => c.issues)
                .map((i, n) => (
                  <div key={n} className="py-4">

                    <div className="flex flex-wrap items-center gap-2">
                      <b className="text-slate-800">
                        {i.title}
                      </b>

                      <span className="rounded-full bg-[#009286]/10 px-3 py-1 text-xs font-semibold capitalize text-[#009286]">
                        {i.severity}
                      </span>
                    </div>

                    <p className="mt-2 text-sm leading-6 text-slate-500">
                      {i.recommendation}
                    </p>

                  </div>
                ))}

            </div>
          </div>

        </section>
      )}

      {/* AI Suggestions */}
      {audit?.report && (
        <section className="rounded-2xl border border-[#009286]/10 bg-white p-6 shadow-sm">

          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#009286]/10 text-[#009286]">
              <Sparkles size={21} />
            </div>

            <h2 className="text-xl font-bold text-slate-800">
              AI Suggestions
            </h2>
          </div>

          {audit.aiAnalysis ? (
            <>
              <p className="mb-5 text-sm leading-6 text-slate-600">
                {audit.aiAnalysis.summary}
              </p>

              <div className="space-y-4">

                {audit.aiAnalysis.suggestions.map((s, n) => (
                  <div
                    key={n}
                    className="rounded-xl bg-[#f2f9f9] p-4"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <b className="text-slate-800">
                        {s.title}
                      </b>

                      <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold capitalize text-[#009286]">
                        {s.priority}
                      </span>
                    </div>

                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      {s.recommendation}
                    </p>
                  </div>
                ))}

              </div>
            </>
          ) : (
            <p className="mb-5 text-sm text-slate-500">
              No suggestions for this run. They need a Pro or Business plan.
            </p>
          )}

          <Button
            disabled={action.busy}
            onClick={() => act(() => auditsApi.regenerateAi(audit._id))}
            className="mt-5 !rounded-xl !bg-[#009286] !text-white hover:!bg-[#007d73]"
          >
            <Sparkles size={16} className="mr-2 inline" />
            Generate Suggestions
          </Button>

        </section>
      )}

    </div>
  );
}
