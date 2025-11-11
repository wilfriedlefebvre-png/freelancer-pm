"use client";

import AuthGate from "@/components/AuthGate";
import ProjectForm from "@/components/ProjectForm";
import ProjectList from "@/components/ProjectList";
import RevenueChart from "@/components/RevenueChart";
import { useEffect, useState } from "react";
import { db, isFirebaseEnabled } from "@/lib/firebase";
import {
  collection,
  onSnapshot,
  query,
  where,
  orderBy,
} from "firebase/firestore";
import type { User } from "firebase/auth";
import { storage, type MockUser, type Project as StorageProject } from "@/lib/storage";

type Project = {
  id: string;
  clientName: string;
  projectName: string;
  amount: number;
  status: string;
};

function Dashboard({ user }: { user: User | MockUser }) {
  const [projects, setProjects] = useState<Project[]>([]);

  useEffect(() => {
    if (isFirebaseEnabled && db) {
      const q = query(
        collection(db, "projects"),
        where("uid", "==", user.uid),
        orderBy("createdAt", "desc")
      );
      const unsub = onSnapshot(q, (snap) => {
        const list: Project[] = [];
        snap.forEach((doc) =>
          list.push({ id: doc.id, ...(doc.data() as any) })
        );
        setProjects(list);
      });
      return () => unsub();
    } else {
      // Use localStorage
      const unsub = storage.subscribe(user.uid, (storageProjects: StorageProject[]) => {
        const list: Project[] = storageProjects
          .sort((a, b) => b.createdAt - a.createdAt)
          .map((p) => ({
            id: p.id,
            clientName: p.clientName,
            projectName: p.projectName,
            amount: p.amount,
            status: p.status,
          }));
        setProjects(list);
      });
      return () => unsub();
    }
  }, [user.uid]);

  const total = projects.reduce((sum, p) => sum + (p.amount || 0), 0);
  const active = projects.filter((p) => p.status === "active").length;
  const completed = projects.filter((p) => p.status === "completed").length;

  return (
    <div className="space-y-4 sm:space-y-4">
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-slate-900/70 border border-slate-800 rounded-xl sm:rounded-2xl p-4 sm:p-3">
          <p className="text-xs sm:text-[10px] text-slate-500 mb-1">Total booked</p>
          <p className="text-xl sm:text-lg font-semibold text-sky-400">
            {total.toLocaleString()}€
          </p>
        </div>
        <div className="bg-slate-900/70 border border-slate-800 rounded-xl sm:rounded-2xl p-4 sm:p-3">
          <p className="text-xs sm:text-[10px] text-slate-500 mb-1">Active projects</p>
          <p className="text-xl sm:text-lg font-semibold text-emerald-400">
            {active}
          </p>
        </div>
        <div className="bg-slate-900/70 border border-slate-800 rounded-xl sm:rounded-2xl p-4 sm:p-3">
          <p className="text-xs sm:text-[10px] text-slate-500 mb-1">Completed</p>
          <p className="text-xl sm:text-lg font-semibold text-slate-100">
            {completed}
          </p>
        </div>
      </section>

      <ProjectForm user={user} />

      <ProjectList user={user} />

      <RevenueChart projects={projects} />
    </div>
  );
}

export default function Page() {
  return (
    <AuthGate>
      {(user) => <Dashboard user={user} />}
    </AuthGate>
  );
}
