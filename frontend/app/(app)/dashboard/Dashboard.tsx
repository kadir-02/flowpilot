
"use client";

import Link from "next/link";
import { websitesApi } from "@/api/websites";
import { Alert, Button, Field, useAction, useLoad } from "@/components/ui";
import { ExternalLink, Globe } from "lucide-react";


export default function Dashboard() {
  const { data, error, reload } = useLoad(websitesApi.list);
  const action = useAction();

  const add = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const form = e.currentTarget;

    const v = Object.fromEntries(
      new FormData(form)
    ) as {
      name: string;
      url: string;
    };

    action.run(async () => {
      await websitesApi.create(v);
      form.reset();
      await reload();
    });
  };

  return (
    <div className="space-y-7">

      {/* Heading */}
      <div>
        <h1 className="text-3xl font-bold text-slate-800">
          Websites
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage all your websites from one place.
        </p>
      </div>

      {/* Add Website Form */}
      <div className="rounded-2xl border border-[#009286]/10 bg-white p-6 shadow-sm">

        <h2 className="mb-5 text-lg font-bold text-slate-800">
          Add New Website
        </h2>

        <form
          onSubmit={add}
          className="grid items-end gap-4 sm:grid-cols-[1fr_2fr_auto]"
        >
          <Field
            label="Name"
            name="name"
            minLength={2}
          />

          <Field
            label="Address"
            name="url"
            type="url"
            placeholder="https://yourbusiness.com"
          />

          <Button
            disabled={action.busy}
            className="!rounded-xl !bg-[#009286] !text-white hover:!bg-[#007d73]"
          >
            {action.busy ? "Checking site..." : "Add Website"}
          </Button>
        </form>

        <div className="mt-4">
          <Alert>{action.error || error}</Alert>
        </div>
      </div>

      {/* Website Table */}
      <div className="overflow-hidden rounded-2xl border border-[#009286]/10 bg-white shadow-sm">

        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">
          <h2 className="text-lg font-bold text-slate-800">
            My Websites
          </h2>

          <span className="rounded-lg bg-[#009286]/10 px-3 py-1 text-sm font-semibold text-[#009286]">
            {data?.length ?? 0} Websites
          </span>
        </div>

        {!data && !error && (
          <p className="p-6 text-sm text-gray-500">
            Loading websites...
          </p>
        )}

        {data?.length === 0 && (
          <p className="p-8 text-center text-sm text-gray-500">
            No websites yet. Add one above to get started.
          </p>
        )}

        {data && data.length > 0 && (
          <div className="overflow-x-auto">

            <table className="w-full text-left text-sm">

              <thead className="bg-[#f2f9f9] text-slate-600">
                <tr>
                  <th className="px-6 py-4 font-semibold">#</th>
                  <th className="px-6 py-4 font-semibold">Website Name</th>
                  <th className="px-6 py-4 font-semibold">Website Address</th>
                  <th className="px-6 py-4 text-center font-semibold">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">

                {data.map((w, index) => (
                  <tr
                    key={w._id}
                    className="transition hover:bg-[#f2f9f9]"
                  >
                    <td className="px-6 py-4 text-gray-500">
                      {index + 1}
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#009286]/10 text-[#009286]">
                          <Globe size={18} />
                        </div>

                        <span className="font-semibold text-slate-800">
                          {w.name}
                        </span>
                      </div>
                    </td>

                    <td className="max-w-xs truncate px-6 py-4 text-slate-500">
                      {w.url}
                    </td>

                    <td className="px-6 py-4 text-center">
                      <Link
                        href={`/websites/${w._id}`}
                        className="inline-flex items-center gap-2 rounded-lg bg-[#009286]/10 px-4 py-2 font-semibold text-[#009286] transition hover:bg-[#009286] hover:text-white"
                      >
                        View
                        <ExternalLink size={15} />
                      </Link>
                    </td>
                  </tr>
                ))}

              </tbody>
            </table>

          </div>
        )}
      </div>

    </div>
  );
}
