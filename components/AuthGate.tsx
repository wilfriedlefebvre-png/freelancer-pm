"use client";

import { useEffect, useState, type ReactElement } from "react";
import { auth, isFirebaseEnabled } from "@/lib/firebase";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  User,
} from "firebase/auth";
import { storage, type MockUser } from "@/lib/storage";

type Props = {
  children: (user: User | MockUser) => ReactElement;
};

export default function AuthGate({ children }: Props) {
  const [user, setUser] = useState<User | MockUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (isFirebaseEnabled && auth) {
      const unsub = onAuthStateChanged(auth, (u) => {
        setUser(u);
        setLoading(false);
      });
      return () => unsub();
    } else {
      // Use localStorage auth
      const storedUser = storage.getCurrentUser();
      setUser(storedUser);
      setLoading(false);
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    
    if (isFirebaseEnabled && auth) {
      try {
        if (mode === "login") {
          await signInWithEmailAndPassword(auth, email, password);
        } else {
          await createUserWithEmailAndPassword(auth, email, password);
        }
      } catch (err: any) {
        setError(err.message || "Authentication error");
      }
    } else {
      // Mock auth with localStorage
      if (mode === "login") {
        const storedUser = storage.getCurrentUser();
        if (storedUser && storedUser.email === email) {
          setUser(storedUser);
        } else {
          setError("Invalid email or password");
        }
      } else {
        // Sign up - create new user
        const newUser: MockUser = {
          uid: `local_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          email,
        };
        storage.setCurrentUser(newUser);
        setUser(newUser);
      }
    }
  };

  if (loading) {
    return <div className="text-slate-400 text-sm">Loading...</div>;
  }

  if (!user) {
    return (
      <div className="max-w-md mx-auto mt-10 bg-slate-900/70 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <h1 className="text-xl font-semibold mb-1 text-white">
          Sign in to your Freelancer Dashboard
        </h1>
        <p className="text-xs text-slate-400 mb-4">
          Use a test email/password. This is for portfolio/demo.
        </p>
        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            type="email"
            required
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-3 sm:px-3 sm:py-2 bg-slate-950 border border-slate-700 rounded-lg text-base sm:text-sm text-white placeholder-slate-500 outline-none focus:ring-1 focus:ring-sky-500 min-h-[44px] sm:min-h-0"
          />
          <input
            type="password"
            required
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-3 sm:px-3 sm:py-2 bg-slate-950 border border-slate-700 rounded-lg text-base sm:text-sm text-white placeholder-slate-500 outline-none focus:ring-1 focus:ring-sky-500 min-h-[44px] sm:min-h-0"
          />
          {error && (
            <div className="text-xs text-red-400">
              {error}
            </div>
          )}
          <button
            type="submit"
            className="w-full py-3 sm:py-2 rounded-lg text-base sm:text-sm font-medium bg-sky-500 hover:bg-sky-400 active:bg-sky-600 transition-colors min-h-[44px] sm:min-h-0"
          >
            {mode === "login" ? "Sign In" : "Create Account"}
          </button>
        </form>
        <button
          onClick={() => setMode(mode === "login" ? "signup" : "login")}
          className="mt-3 text-xs text-sky-400 hover:underline"
        >
          {mode === "login"
            ? "No account? Create one"
            : "Already have an account? Sign in"}
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <p className="text-xs text-slate-400">
          Signed in as <span className="text-sky-400">{user.email}</span>
        </p>
        <button
          onClick={() => {
            if (isFirebaseEnabled && auth) {
              signOut(auth);
            } else {
              storage.setCurrentUser(null);
              setUser(null);
            }
          }}
          className="text-xs sm:text-[10px] px-3 py-2 sm:px-2 sm:py-1 border border-slate-700 rounded-lg hover:bg-slate-800 active:bg-slate-700 transition-colors min-h-[36px] sm:min-h-0"
        >
          Logout
        </button>
      </div>
      {children(user)}
    </div>
  );
}

