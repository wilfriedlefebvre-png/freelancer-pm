// LocalStorage utilities for when Firebase is not configured

export type MockUser = {
  uid: string;
  email: string | null;
};

export type Project = {
  id: string;
  uid: string;
  clientName: string;
  projectName: string;
  amount: number;
  status: "active" | "completed" | "pending";
  createdAt: number;
};

const STORAGE_KEY_USER = "freelancer_pm_user";
const STORAGE_KEY_PROJECTS = "freelancer_pm_projects";

export const storage = {
  // User management
  getCurrentUser: (): MockUser | null => {
    if (typeof window === "undefined") return null;
    const stored = localStorage.getItem(STORAGE_KEY_USER);
    return stored ? JSON.parse(stored) : null;
  },

  setCurrentUser: (user: MockUser | null) => {
    if (typeof window === "undefined") return;
    if (user) {
      localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_KEY_USER);
    }
  },

  // Projects management
  getProjects: (uid: string): Project[] => {
    if (typeof window === "undefined") return [];
    const stored = localStorage.getItem(STORAGE_KEY_PROJECTS);
    const allProjects: Project[] = stored ? JSON.parse(stored) : [];
    return allProjects.filter((p) => p.uid === uid);
  },

  addProject: (project: Omit<Project, "id" | "createdAt">) => {
    if (typeof window === "undefined") return;
    const stored = localStorage.getItem(STORAGE_KEY_PROJECTS);
    const allProjects: Project[] = stored ? JSON.parse(stored) : [];
    const newProject: Project = {
      ...project,
      id: `local_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      createdAt: Date.now(),
    };
    allProjects.push(newProject);
    localStorage.setItem(STORAGE_KEY_PROJECTS, JSON.stringify(allProjects));
    return newProject;
  },

  updateProject: (projectId: string, updates: Partial<Project>) => {
    if (typeof window === "undefined") return;
    const stored = localStorage.getItem(STORAGE_KEY_PROJECTS);
    const allProjects: Project[] = stored ? JSON.parse(stored) : [];
    const updatedProjects = allProjects.map((p) =>
      p.id === projectId ? { ...p, ...updates } : p
    );
    localStorage.setItem(STORAGE_KEY_PROJECTS, JSON.stringify(updatedProjects));
  },

  // Listen for changes (simulate Firestore onSnapshot)
  subscribe: (uid: string, callback: (projects: Project[]) => void) => {
    if (typeof window === "undefined") return () => {};
    
    const update = () => {
      callback(storage.getProjects(uid));
    };
    
    // Initial call
    update();
    
    // Listen for storage changes (from other tabs/windows)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY_PROJECTS) {
        update();
      }
    };
    
    window.addEventListener("storage", handleStorageChange);
    
    // Also check periodically for same-tab changes
    const interval = setInterval(update, 500);
    
    return () => {
      window.removeEventListener("storage", handleStorageChange);
      clearInterval(interval);
    };
  },
};

