"use client";

import { useState } from "react";
import { db, isFirebaseEnabled } from "@/lib/firebase";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import type { User } from "firebase/auth";
import { storage, type MockUser } from "@/lib/storage";

export default function ProjectForm({ user }: { user: User | MockUser }) {
  const [clientName, setClientName] = useState("");
  const [projectName, setProjectName] = useState("");
  const [amount, setAmount] = useState("");
  const [status, setStatus] = useState<"active" | "completed" | "pending">(
    "active"
  );
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName || !projectName || !amount) return;
    setSaving(true);
    
    if (isFirebaseEnabled && db) {
      await addDoc(collection(db, "projects"), {
        uid: user.uid,
        clientName,
        projectName,
        amount: Number(amount),
        status,
        createdAt: serverTimestamp(),
      });
    } else {
      // Use localStorage
      storage.addProject({
        uid: user.uid,
        clientName,
        projectName,
        amount: Number(amount),
        status,
      });
    }
    
    setClientName("");
    setProjectName("");
    setAmount("");
    setStatus("active");
    setSaving(false);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-slate-900/70 border border-slate-800 rounded-2xl p-4 sm:p-4 flex flex-col gap-3 sm:gap-3"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-3">
        <h2 className="text-sm sm:text-sm font-semibold text-white">Add New Project</h2>
        <span className="hidden sm:inline text-[10px] text-slate-500">
          Track client work, revenue & invoices.
        </span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
        <input
          value={clientName}
          onChange={(e) => setClientName(e.target.value)}
          placeholder="Client name"
          className="px-4 py-3 sm:px-3 sm:py-2 bg-slate-950 border border-slate-700 rounded-lg text-sm sm:text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-sky-500 min-h-[44px] sm:min-h-0"
          required
        />
        <input
          value={projectName}
          onChange={(e) => setProjectName(e.target.value)}
          placeholder="Project title"
          className="px-4 py-3 sm:px-3 sm:py-2 bg-slate-950 border border-slate-700 rounded-lg text-sm sm:text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-sky-500 min-h-[44px] sm:min-h-0"
          required
        />
        <input
          type="number"
          min={0}
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="Total (€ / $)"
          className="px-4 py-3 sm:px-3 sm:py-2 bg-slate-950 border border-slate-700 rounded-lg text-sm sm:text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-sky-500 min-h-[44px] sm:min-h-0"
          required
        />
        <select
          value={status}
          onChange={(e) =>
            setStatus(e.target.value as "active" | "completed" | "pending")
          }
          className="px-4 py-3 sm:px-3 sm:py-2 bg-slate-950 border border-slate-700 rounded-lg text-sm sm:text-xs text-white focus:outline-none focus:ring-1 focus:ring-sky-500 min-h-[44px] sm:min-h-0"
        >
          <option value="active">Active</option>
          <option value="pending">Pending</option>
          <option value="completed">Completed</option>
        </select>
      </div>
      <button
        type="submit"
        disabled={saving}
        className="w-full sm:w-auto sm:self-end px-6 py-3 sm:px-4 sm:py-2 text-sm sm:text-xs bg-sky-500 hover:bg-sky-400 active:bg-sky-600 rounded-lg font-medium disabled:opacity-50 transition-colors min-h-[44px] sm:min-h-0"
      >
        {saving ? "Saving..." : "Add project"}
      </button>
    </form>
  );
}

