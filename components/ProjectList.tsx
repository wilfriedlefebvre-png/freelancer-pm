"use client";

import { useEffect, useState } from "react";
import { db, isFirebaseEnabled } from "@/lib/firebase";
import {
  collection,
  onSnapshot,
  query,
  where,
  orderBy,
  doc,
  updateDoc,
} from "firebase/firestore";
import type { User } from "firebase/auth";
import { storage, type MockUser, type Project as StorageProject } from "@/lib/storage";
import InvoiceEditor from "./InvoiceEditor";

type Project = {
  id: string;
  clientName: string;
  projectName: string;
  amount: number;
  status: string;
};

export default function ProjectList({ user }: { user: User | MockUser }) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [editingInvoice, setEditingInvoice] = useState<Project | null>(null);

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

  const updateStatus = async (projectId: string, newStatus: "active" | "completed" | "pending") => {
    try {
      if (isFirebaseEnabled && db) {
        const projectRef = doc(db, "projects", projectId);
        await updateDoc(projectRef, { status: newStatus });
      } else {
        storage.updateProject(projectId, { status: newStatus });
      }
    } catch (err: any) {
      setMessage(err.message || "Unable to update status");
    }
  };

  const handleSendInvoice = async (invoiceData: {
    customerEmail: string;
    amount: number;
    description: string;
  }) => {
    if (!editingInvoice) return;
    
    setMessage("");
    setLoadingId(editingInvoice.id);
    try {
      const res = await fetch("/api/invoices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(invoiceData),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Invoice error");
      const invoiceMsg = data.message 
        ? `Mock invoice created: #${data.invoiceNumber} (${data.message})`
        : `Invoice sent via Stripe: #${data.invoiceNumber}`;
      setMessage(invoiceMsg);
    } catch (err: any) {
      throw err; // Re-throw to let InvoiceEditor handle it
    } finally {
      setLoadingId(null);
    }
  };

  if (!projects.length) {
    return (
      <p className="mt-4 text-xs text-slate-500">
        No projects yet. Add one above to start tracking.
      </p>
    );
  }

  return (
    <>
      <InvoiceEditor
        project={editingInvoice}
        isOpen={!!editingInvoice}
        onClose={() => setEditingInvoice(null)}
        onSend={handleSendInvoice}
      />
      <div className="mt-4 space-y-3">
        {message && (
          <div className="text-xs sm:text-[10px] text-sky-400 bg-slate-900/60 px-3 py-2 rounded-lg">
            {message}
          </div>
        )}
        {/* Desktop table header - hidden on mobile */}
        <div className="hidden sm:grid grid-cols-5 gap-2 text-[10px] text-slate-500 px-2">
          <div>Client</div>
          <div>Project</div>
          <div className="text-right">Amount</div>
          <div>Status</div>
          <div className="text-right">Actions</div>
        </div>
        {/* Mobile card layout */}
        <div className="sm:hidden space-y-3">
          {projects.map((p) => (
            <div
              key={p.id}
              className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 space-y-3"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="text-sm font-semibold text-white mb-1">{p.projectName}</h3>
                  <p className="text-xs text-slate-400">Client: {p.clientName}</p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-semibold text-sky-400">{p.amount.toLocaleString()}€</p>
                </div>
              </div>
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-800">
                <select
                  value={p.status}
                  onChange={(e) => updateStatus(p.id, e.target.value as "active" | "completed" | "pending")}
                  className={`flex-1 text-xs px-3 py-2 rounded-lg border border-slate-700 bg-slate-950 capitalize cursor-pointer transition-colors ${
                    p.status === "completed"
                      ? "text-emerald-400"
                      : p.status === "pending"
                      ? "text-amber-400"
                      : "text-sky-400"
                  } focus:outline-none focus:ring-1 focus:ring-sky-500`}
                >
                  <option value="active" className="bg-slate-900 text-sky-400">Active</option>
                  <option value="pending" className="bg-slate-900 text-amber-400">Pending</option>
                  <option value="completed" className="bg-slate-900 text-emerald-400">Completed</option>
                </select>
                <button
                  onClick={() => setEditingInvoice(p)}
                  className="px-4 py-2 text-xs border border-sky-500/70 rounded-lg hover:bg-sky-500/10 active:bg-sky-500/20 transition-colors min-h-[44px]"
                >
                  Invoice
                </button>
              </div>
            </div>
          ))}
        </div>
        {/* Desktop grid layout */}
        <div className="hidden sm:block space-y-2">
          {projects.map((p) => (
            <div
              key={p.id}
              className="grid grid-cols-5 gap-2 items-center bg-slate-900/60 border border-slate-800 rounded-xl px-2 py-2 text-[10px]"
            >
              <div className="font-medium text-slate-100 truncate">
                {p.clientName}
              </div>
              <div className="text-slate-300 truncate">{p.projectName}</div>
              <div className="text-right text-sky-400 font-semibold">
                {p.amount.toLocaleString()}€
              </div>
              <div>
                <select
                  value={p.status}
                  onChange={(e) => updateStatus(p.id, e.target.value as "active" | "completed" | "pending")}
                  className={`text-[10px] px-2 py-1 rounded-lg border border-slate-700 bg-slate-950 capitalize cursor-pointer transition-colors ${
                    p.status === "completed"
                      ? "text-emerald-400"
                      : p.status === "pending"
                      ? "text-amber-400"
                      : "text-sky-400"
                  } hover:bg-slate-800/50 hover:border-slate-600 focus:outline-none focus:ring-1 focus:ring-sky-500`}
                >
                  <option value="active" className="bg-slate-900 text-sky-400">Active</option>
                  <option value="pending" className="bg-slate-900 text-amber-400">Pending</option>
                  <option value="completed" className="bg-slate-900 text-emerald-400">Completed</option>
                </select>
              </div>
              <div className="flex justify-end gap-1">
                <button
                  onClick={() => setEditingInvoice(p)}
                  className="px-2 py-1 border border-sky-500/70 rounded-lg hover:bg-sky-500/10 text-[10px]"
                >
                  Edit Invoice
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

