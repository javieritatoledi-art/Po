import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from "react";
import {
  collection,
  doc,
  getDocs,
  setDoc,
  deleteDoc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "./AuthContext";

export interface Profile {
  id: string;
  name: string;
  avatar: string; // emoji or color seed
}

const MAX_PROFILES = 5;
const ACTIVE_KEY = "xplay:activeProfile";

interface ProfileCtx {
  profiles: Profile[];
  activeProfile: Profile | null;
  loading: boolean;
  maxProfiles: number;
  createProfile: (name: string, avatar: string) => Promise<void>;
  deleteProfile: (id: string) => Promise<void>;
  selectProfile: (id: string | null) => void;
  refresh: () => Promise<void>;
}

const Ctx = createContext<ProfileCtx | undefined>(undefined);

export const ProfileProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth();
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [activeProfile, setActiveProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (!user) {
      setProfiles([]);
      setActiveProfile(null);
      return;
    }
    setLoading(true);
    try {
      const snap = await getDocs(collection(db, "users", user.uid, "profiles"));
      const list: Profile[] = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Profile, "id">) }));
      setProfiles(list);

      const activeId = localStorage.getItem(`${ACTIVE_KEY}:${user.uid}`);
      const found = list.find((p) => p.id === activeId) || null;
      setActiveProfile(found);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const createProfile = async (name: string, avatar: string) => {
    if (!user) throw new Error("No autenticado");
    if (profiles.length >= MAX_PROFILES) throw new Error("Máximo 5 perfiles");
    const id = crypto.randomUUID();
    await setDoc(doc(db, "users", user.uid, "profiles", id), {
      name: name.trim().slice(0, 30),
      avatar,
      createdAt: serverTimestamp(),
    });
    await refresh();
  };

  const deleteProfile = async (id: string) => {
    if (!user) return;
    await deleteDoc(doc(db, "users", user.uid, "profiles", id));
    if (activeProfile?.id === id) {
      localStorage.removeItem(`${ACTIVE_KEY}:${user.uid}`);
      setActiveProfile(null);
    }
    await refresh();
  };

  const selectProfile = (id: string | null) => {
    if (!user) return;
    if (!id) {
      localStorage.removeItem(`${ACTIVE_KEY}:${user.uid}`);
      setActiveProfile(null);
      return;
    }
    const p = profiles.find((x) => x.id === id) || null;
    if (p) {
      localStorage.setItem(`${ACTIVE_KEY}:${user.uid}`, id);
      setActiveProfile(p);
    }
  };

  return (
    <Ctx.Provider
      value={{ profiles, activeProfile, loading, maxProfiles: MAX_PROFILES, createProfile, deleteProfile, selectProfile, refresh }}
    >
      {children}
    </Ctx.Provider>
  );
};

export const useProfiles = () => {
  const v = useContext(Ctx);
  if (!v) throw new Error("useProfiles must be used within ProfileProvider");
  return v;
};
