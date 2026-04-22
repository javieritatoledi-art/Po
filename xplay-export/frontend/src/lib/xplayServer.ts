// Cliente del backend XPlay (películas subidas al servidor propio)
const STORAGE_KEY = "xplay:serverUrl";

export const getServerUrl = (): string => {
  return localStorage.getItem(STORAGE_KEY) || "";
};

export const setServerUrl = (url: string) => {
  const clean = url.trim().replace(/\/+$/, "");
  if (clean) localStorage.setItem(STORAGE_KEY, clean);
  else localStorage.removeItem(STORAGE_KEY);
  window.dispatchEvent(new Event("xplay:server-changed"));
};

export interface ServerMovie {
  _id: string;
  title: string;
  description: string;
  category: string;
  videoUrl: string;
  posterUrl: string;
  createdAt?: string;
}

export const fetchServerMovies = async (): Promise<ServerMovie[]> => {
  const base = getServerUrl();
  if (!base) return [];
  const res = await fetch(`${base}/api/movies`, { headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error(`Servidor XPlay → ${res.status}`);
  return res.json();
};
