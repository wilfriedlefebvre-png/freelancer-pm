"use client";

import { useMemo } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

type Props = {
  projects: { projectName: string; amount: number; status: string }[];
};

export default function RevenueChart({ projects }: Props) {
  const data = useMemo(
    () =>
      projects.map((p) => ({
        name: p.projectName.length > 10
          ? p.projectName.slice(0, 10) + "…"
          : p.projectName,
        value: p.amount,
      })),
    [projects]
  );

  if (!projects.length) return null;

  return (
    <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-4 mt-4">
      <div className="flex justify-between items-center mb-2">
        <h2 className="text-sm font-semibold text-white">Revenue by Project</h2>
        <span className="text-[10px] text-slate-500">
          Demo chart powered by Recharts
        </span>
      </div>
      <div className="h-40">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <XAxis dataKey="name" tick={{ fontSize: 9 }} />
            <YAxis tick={{ fontSize: 9 }} />
            <Tooltip wrapperStyle={{ fontSize: 10 }} />
            <Bar dataKey="value" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

