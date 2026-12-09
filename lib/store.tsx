"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { buildDemoData } from "@/lib/uae-seed";
import type {
  AuditLog,
  CollectionKey,
  CompanySettings,
  DemoData,
  NotificationItem,
} from "@/lib/uae-data";

const STORAGE_KEY = "nizam-uae-erp-v2";
const COMPANY_KEY = "nizam-uae-erp-company";

type Entity = { id: string; companyId?: string };
type Collection = Entity[];
/** Form inputs arrive as primitives; entity shape is re-established by the caller. */
type MutationValues<T> = Partial<Record<keyof T, unknown>> & Record<string, unknown>;

export type ToastMessage = { id: number; message: string; tone: "success" | "error" | "info" };

export type ErpStore = {
  data: DemoData;
  companyId: string;
  company: DemoData["companies"][number];
  settings: CompanySettings;
  ready: boolean;
  setCompanyId: (id: string) => void;
  items: <K extends CollectionKey>(key: K) => DemoData[K];
  find: <K extends CollectionKey>(key: K, id: string) => DemoData[K][number] | undefined;
  create: <K extends CollectionKey>(
    key: K,
    values: MutationValues<DemoData[K][number]>,
    options?: { idPrefix?: string; silent?: boolean; label?: string },
  ) => string;
  update: <K extends CollectionKey>(
    key: K,
    id: string,
    values: MutationValues<DemoData[K][number]>,
    options?: { silent?: boolean; label?: string },
  ) => void;
  remove: <K extends CollectionKey>(key: K, id: string) => void;
  archive: (workerId: string) => void;
  updateSettings: (values: Partial<CompanySettings>) => void;
  addNotification: (values: Omit<NotificationItem, "id" | "companyId" | "date" | "read">) => void;
  markNotification: (id: string, read: boolean) => void;
  markAllNotifications: (read: boolean) => void;
  logActivity: (module: string, action: string, record: string, details: string) => void;
  resetDemoData: () => void;
  toast: ToastMessage | null;
  notify: (message: string, tone?: ToastMessage["tone"]) => void;
  dismissToast: () => void;
};

const ErpContext = createContext<ErpStore | null>(null);

const makeId = (prefix: string) =>
  `${prefix}-${Date.now().toString(36).toUpperCase()}${Math.random().toString(36).slice(2, 6).toUpperCase()}`;

const isEntityCollection = (value: unknown): value is Collection =>
  Array.isArray(value) && (value.length === 0 || typeof (value[0] as Entity)?.id === "string");

const clone = <T,>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

export function ErpProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<DemoData>(() => buildDemoData());
  const [companyId, setCompanyIdState] = useState<string>("co-01");
  const [ready, setReady] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as DemoData;
        if (parsed?.workers?.length) setData(parsed);
      }
      const storedCompany = localStorage.getItem(COMPANY_KEY);
      if (storedCompany) setCompanyIdState(storedCompany);
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      /* Storage quota or privacy mode — the prototype still works in memory. */
    }
  }, [data, ready]);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(COMPANY_KEY, companyId);
    } catch {
      /* ignored */
    }
  }, [companyId, ready]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3800);
    return () => clearTimeout(timer);
  }, [toast]);

  const notify = useCallback((message: string, tone: ToastMessage["tone"] = "success") => {
    setToast({ id: Date.now(), message, tone });
  }, []);

  const company = useMemo(
    () => data.companies.find((item) => item.id === companyId) ?? data.companies[0],
    [data.companies, companyId],
  );

  const settings = useMemo(
    () => data.settings.find((item) => item.companyId === companyId) ?? data.settings[0],
    [data.settings, companyId],
  );

  const items = useCallback(
    <K extends CollectionKey>(key: K): DemoData[K] => {
      const collection = data[key];
      if (!isEntityCollection(collection)) return collection;
      // Records without a companyId (roles, designations) belong to all companies.
      return collection.filter(
        (row) => !row.companyId || row.companyId === companyId,
      ) as DemoData[K];
    },
    [data, companyId],
  );

  const find = useCallback(
    <K extends CollectionKey>(key: K, id: string) => {
      const collection = data[key] as unknown;
      if (!Array.isArray(collection)) return undefined;
      return (collection as Entity[]).find((row) => row.id === id) as
        | DemoData[K][number]
        | undefined;
    },
    [data],
  );

  const appendLog = useCallback(
    (state: DemoData, module: string, action: string, record: string, details: string) => {
      const entry: AuditLog = {
        id: makeId("log"),
        companyId,
        date: new Date().toISOString(),
        user: "Nadia Al Mansoori",
        action,
        module,
        record,
        ip: "10.14.8.42",
        details,
      };
      return [entry, ...state.auditLogs].slice(0, 400);
    },
    [companyId],
  );

  const create = useCallback<ErpStore["create"]>(
    (key, values, options) => {
      const id = options?.idPrefix
        ? `${options.idPrefix}-${Date.now().toString(36).toUpperCase()}`
        : makeId(String(key).slice(0, 3));
      setData((current) => {
        const collection = current[key] as unknown;
        if (!Array.isArray(collection)) return current;
        const record = {
          companyId,
          ...values,
          id,
        } as DemoData[typeof key][number];
        const nextCollection = [record, ...(collection as Entity[])];
        const labelled = options?.label ?? String((record as Entity).id);
        return {
          ...current,
          [key]: nextCollection as DemoData[typeof key],
          ...(options?.silent
            ? {}
            : { auditLogs: appendLog(current, String(key), "Created", labelled, `${labelled} created`) }),
        } as DemoData;
      });
      return id;
    },
    [appendLog, companyId],
  );

  const update = useCallback<ErpStore["update"]>(
    (key, id, values, options) => {
      setData((current) => {
        const collection = current[key] as unknown;
        if (!Array.isArray(collection)) return current;
        const rows = (collection as Entity[]).map((row) =>
          row.id === id ? { ...row, ...values } : row,
        );
        return {
          ...current,
          [key]: rows as DemoData[typeof key],
          ...(options?.silent
            ? {}
            : {
                auditLogs: appendLog(
                  current,
                  String(key),
                  "Updated",
                  options?.label ?? id,
                  `${options?.label ?? id} updated`,
                ),
              }),
        } as DemoData;
      });
    },
    [appendLog],
  );

  const remove = useCallback<ErpStore["remove"]>(
    (key, id) => {
      setData((current) => {
        const collection = current[key] as unknown;
        if (!Array.isArray(collection)) return current;
        return {
          ...current,
          [key]: (collection as Entity[]).filter((row) => row.id !== id) as DemoData[typeof key],
          auditLogs: appendLog(current, String(key), "Deleted", id, `${id} deleted`),
        } as DemoData;
      });
    },
    [appendLog],
  );

  const archive = useCallback(
    (workerId: string) => {
      setData((current) => ({
        ...current,
        workers: current.workers.map((worker) =>
          worker.id === workerId ? { ...worker, status: "Archived" } : worker,
        ),
        assignments: current.assignments.map((assignment) =>
          assignment.workerId === workerId && assignment.status === "Active"
            ? { ...assignment, status: "Completed" }
            : assignment,
        ),
        auditLogs: appendLog(
          current,
          "Workers",
          "Archived",
          current.workers.find((worker) => worker.id === workerId)?.code ?? workerId,
          "Worker archived and active assignments closed",
        ),
      }));
    },
    [appendLog],
  );

  const updateSettings = useCallback(
    (values: Partial<CompanySettings>) => {
      setData((current) => ({
        ...current,
        settings: current.settings.map((row) =>
          row.companyId === companyId ? { ...row, ...values } : row,
        ),
        companies: current.companies.map((row) =>
          row.id === companyId
            ? {
                ...row,
                legalName: (values.legalName as string) ?? row.legalName,
                tradeName: (values.tradeName as string) ?? row.tradeName,
                shortName: (values.tradeName as string) ?? row.shortName,
                emirate: (values.emirate as string) ?? row.emirate,
                address: (values.address as string) ?? row.address,
                trn: (values.trn as string) ?? row.trn,
                phone: (values.phone as string) ?? row.phone,
                email: (values.email as string) ?? row.email,
                logoInitials: (values.tradeName as string)?.slice(0, 2).toUpperCase() ?? row.logoInitials,
                logoDataUrl: (values as { logoDataUrl?: string }).logoDataUrl ?? row.logoDataUrl,
              }
            : row,
        ),
        auditLogs: appendLog(current, "Company settings", "Updated", company?.tradeName ?? companyId, "Company profile updated"),
      }));
    },
    [appendLog, company?.tradeName, companyId],
  );

  const addNotification = useCallback<ErpStore["addNotification"]>(
    (values) => {
      setData((current) => ({
        ...current,
        notifications: [
          {
            ...values,
            id: makeId("ntf"),
            companyId,
            date: new Date().toISOString(),
            read: false,
          },
          ...current.notifications,
        ],
      }));
    },
    [companyId],
  );

  const markNotification = useCallback(
    (id: string, read: boolean) => {
      setData((current) => ({
        ...current,
        notifications: current.notifications.map((row) =>
          row.id === id ? { ...row, read } : row,
        ),
      }));
    },
    [],
  );

  const markAllNotifications = useCallback(
    (read: boolean) => {
      setData((current) => ({
        ...current,
        notifications: current.notifications.map((row) =>
          row.companyId === companyId ? { ...row, read } : row,
        ),
      }));
    },
    [companyId],
  );

  const logActivity = useCallback(
    (module: string, action: string, record: string, details: string) => {
      setData((current) => ({
        ...current,
        auditLogs: appendLog(current, module, action, record, details),
      }));
    },
    [appendLog],
  );

  const resetDemoData = useCallback(() => {
    const seeded = buildDemoData();
    setData(seeded);
    setCompanyIdState("co-01");
    notify("Demo data restored to the original fictional UAE dataset.", "info");
  }, [notify]);

  const setCompanyId = useCallback((id: string) => {
    setCompanyIdState(id);
  }, []);

  const value = useMemo<ErpStore>(
    () => ({
      data,
      companyId,
      company,
      settings,
      ready,
      setCompanyId,
      items,
      find,
      create,
      update,
      remove,
      archive,
      updateSettings,
      addNotification,
      markNotification,
      markAllNotifications,
      logActivity,
      resetDemoData,
      toast,
      notify,
      dismissToast: () => setToast(null),
    }),
    [
      addNotification,
      archive,
      company,
      companyId,
      create,
      data,
      find,
      items,
      logActivity,
      markAllNotifications,
      markNotification,
      notify,
      ready,
      remove,
      resetDemoData,
      setCompanyId,
      settings,
      toast,
      update,
      updateSettings,
    ],
  );

  return <ErpContext.Provider value={value}>{children}</ErpContext.Provider>;
}

export function useErp() {
  const context = useContext(ErpContext);
  if (!context) throw new Error("useErp must be used inside <ErpProvider>");
  return context;
}

/** Convenience: a scoped collection that is already filtered by company. */
export function useCollection<K extends CollectionKey>(key: K): DemoData[K] {
  const { items } = useErp();
  return items(key);
}

export { clone };
