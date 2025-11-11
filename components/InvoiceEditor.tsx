"use client";

import { useState, useEffect } from "react";

type Project = {
  id: string;
  clientName: string;
  projectName: string;
  amount: number;
  status: string;
};

type Props = {
  project: Project | null;
  isOpen: boolean;
  onClose: () => void;
  onSend: (invoiceData: {
    customerEmail: string;
    amount: number;
    description: string;
  }) => Promise<void>;
};

export default function InvoiceEditor({ project, isOpen, onClose, onSend }: Props) {
  const [customerEmail, setCustomerEmail] = useState("");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  // Initialize form when project changes
  useEffect(() => {
    if (project) {
      const defaultEmail = `${project.clientName
        .toLowerCase()
        .replace(/\s+/g, ".")}@example.com`;
      setCustomerEmail(defaultEmail);
      setAmount(project.amount.toString());
      setDescription(`${project.projectName} - Freelance services`);
      setError("");
    }
  }, [project]);

  if (!isOpen || !project) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!customerEmail || !amount) {
      setError("Customer email and amount are required");
      return;
    }

    setSending(true);
    try {
      await onSend({
        customerEmail,
        amount: Number(amount),
        description,
      });
      // Close modal on success
      onClose();
    } catch (err: any) {
      setError(err.message || "Failed to send invoice");
    } finally {
      setSending(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="bg-slate-900 border border-slate-800 rounded-none sm:rounded-2xl p-4 sm:p-6 w-full h-full sm:h-auto sm:max-w-md sm:mx-4 shadow-2xl overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-white">
            Edit Invoice
          </h2>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white transition-colors"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <div className="mb-4 p-3 bg-slate-950/50 rounded-lg border border-slate-800">
          <p className="text-xs text-slate-400 mb-1">Project</p>
          <p className="text-sm text-white font-medium">{project.projectName}</p>
          <p className="text-xs text-slate-400 mt-1">Client: {project.clientName}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm sm:text-xs text-slate-400 mb-2">
              Customer Email *
            </label>
            <input
              type="email"
              required
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
              className="w-full px-4 py-3 sm:px-3 sm:py-2 bg-slate-950 border border-slate-700 rounded-lg text-base sm:text-sm text-white placeholder-slate-500 outline-none focus:ring-1 focus:ring-sky-500 min-h-[44px] sm:min-h-0"
              placeholder="customer@example.com"
            />
          </div>

          <div>
            <label className="block text-sm sm:text-xs text-slate-400 mb-2">
              Amount (€) *
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full px-4 py-3 sm:px-3 sm:py-2 bg-slate-950 border border-slate-700 rounded-lg text-base sm:text-sm text-white placeholder-slate-500 outline-none focus:ring-1 focus:ring-sky-500 min-h-[44px] sm:min-h-0"
              placeholder="0.00"
            />
          </div>

          <div>
            <label className="block text-sm sm:text-xs text-slate-400 mb-2">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              className="w-full px-4 py-3 sm:px-3 sm:py-2 bg-slate-950 border border-slate-700 rounded-lg text-base sm:text-sm text-white placeholder-slate-500 outline-none focus:ring-1 focus:ring-sky-500 resize-none"
              placeholder="Invoice description..."
            />
          </div>

          {error && (
            <div className="text-xs text-red-400 bg-red-400/10 px-3 py-2 rounded-lg border border-red-400/20">
              {error}
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-3 sm:py-2 text-base sm:text-sm border border-slate-700 rounded-lg hover:bg-slate-800 active:bg-slate-700 transition-colors text-slate-300 min-h-[44px] sm:min-h-0"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={sending}
              className="flex-1 px-4 py-3 sm:py-2 text-base sm:text-sm bg-sky-500 hover:bg-sky-400 active:bg-sky-600 rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-white min-h-[44px] sm:min-h-0"
            >
              {sending ? "Sending..." : "Send Invoice"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

