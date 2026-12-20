import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { clearPhotos, removePhoto } from './photo';
import Storage from '@react-native-async-storage/async-storage';
import { type Attempt, type Page, type RecordItem } from './services';

type Account = { owner: string; client: import('@supabase/supabase-js').SupabaseClient; anonymous: boolean };
type Service = import('./services').AnalysisService;
function useSession(service: Service, account?: Account) {
  const [profileError, setProfileError] = useState('');
  const owner = account?.owner;
  const client = account?.client;
  const [ready, setReady] = useState(false);
  const [grade, setGrade] = useState(6);
  const [alias, setAlias] = useState('');
  const [returning, setReturning] = useState(false);
  const [photo, setPhoto] = useState<string>();
  const [page, setPage] = useState<Page>();
  const [selected, setSelected] = useState<string[]>([]);
  const [attempts, setAttempts] = useState<Record<string, Attempt>>({});
  const [results, setResults] = useState<RecordItem[]>([]);
  const [history, setHistory] = useState<RecordItem[]>([]);
  const [checks, setChecks] = useState<Record<string, { outcome: number; assisted: boolean }>>({});
  const [failed, setFailed] = useState<string[]>([]);
  useEffect(() => {
    clearPhotos();
    return clearPhotos;
  }, []);
  function releasePhotos() {
    removePhoto(photo);
    for (const attempt of Object.values(attempts)) removePhoto(attempt.photo);
    setPhoto(undefined);
    setAttempts({});
    setPage(undefined);
  }
  useEffect(() => {
    if (client && owner) {
      void client.from('profiles').select('alias,grade').eq('owner_id', owner).maybeSingle().then(({ data, error }) => {
        if (error) setProfileError('Profil yüklenemedi. Bağlantıyı kontrol edin.');
        if (data) { setGrade(data.grade); setAlias(data.alias ?? ''); setReturning(true); }
        setReady(true);
      });
      return;
    }
    Storage.getItem('askora.grade').then(value => {
      const saved = Number(value);
      if ([4, 5, 6, 7, 8].includes(saved)) { setGrade(saved); setReturning(true); }
    }).catch(() => {}).finally(() => setReady(true));
  }, [client, owner]);
  async function saveProfile() {
    if (client && owner) {
      const { error } = await client.from('profiles').upsert({ owner_id: owner, grade, alias: alias.trim() || null }, { onConflict: 'owner_id' });
      if (error) { setProfileError('Profil kaydedilemedi. Tekrar deneyin.'); return false; }
      setProfileError('');
      setReturning(true);
      return true;
    }
    setReturning(true);
    void Storage.setItem('askora.grade', String(grade)).catch(() => {});
    return true;
  }
  function start(page: Page, photo?: string) {
    releasePhotos();
    setPage(page); setPhoto(photo); setAttempts({}); setResults([]); setFailed([]);
    setSelected(page.regions.length === 1 && page.regions[0].readable ? [page.regions[0].id] : []);
  }
  function store(items: RecordItem[]) {
    setHistory(previous => [...new Map([...items, ...previous].map(item => [item.key, item])).values()]);
  }
  return { service, account, releasePhotos, setPage, profileError, ready, grade, setGrade, alias, setAlias, returning, saveProfile, page, photo, selected, setSelected, attempts,
    setAttempts, results, setResults, history, store, checks, setChecks, start, failed, setFailed };
}
const State = createContext<ReturnType<typeof useSession> | null>(null);
export function Session({ children, service, account }: { children: ReactNode; service: Service; account?: Account }) {
  return <State.Provider value={useSession(service, account)}>{children}</State.Provider>;
}
export function useAskora() {
  const state = useContext(State);
  if (!state) throw new Error('Oturum başlatılmadı.');
  return state;
}
