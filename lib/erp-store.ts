"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  buildDemoData,
  type Assignment,
  type Attendance,
  type Client,
  type DemoData,
  type Expense,
  type Invoice,
  type PayrollLine,
  type Timesheet,
  type Worker,
} from "@/lib/erp-data";

const STORAGE_KEY = "nizam-erp-prototype-v1";
export type FormValues = Record<string, string>;

const newId = (prefix: string) =>
  `${prefix}-${Date.now().toString(36).toUpperCase()}`;
const activity = (
  data: DemoData,
  companyId: string,
  module: string,
  action: string,
  record: string,
  details: string,
): Pick<DemoData, "auditLogs" | "notifications"> => ({
  auditLogs: [
    {
      id: newId("log"),
      companyId,
      date: new Date().toISOString(),
      user: "Nadia Al-Salem",
      action,
      module,
      record,
      ip: "10.14.8.42",
      details,
    },
    ...data.auditLogs,
  ].slice(0, 250),
  notifications: data.notifications,
});

export function useErpStore() {
  const [data, setData] = useState<DemoData>(() => buildDemoData());
  const [companyId, setCompanyIdState] = useState("co-01");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as {
          data?: DemoData;
          companyId?: string;
        };
        if (parsed.data?.workers?.length) setData(parsed.data);
        if (parsed.companyId) setCompanyIdState(parsed.companyId);
      }
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready)
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ data, companyId }));
  }, [data, companyId, ready]);

  const setCompanyId = useCallback(
    (next: string) => setCompanyIdState(next),
    [],
  );
  const companyData = useMemo(
    () => ({
      workers: data.workers.filter((x) => x.companyId === companyId),
      clients: data.clients.filter((x) => x.companyId === companyId),
      projects: data.projects.filter((x) => x.companyId === companyId),
      sites: data.sites.filter((x) => x.companyId === companyId),
      vendors: data.vendors.filter((x) => x.companyId === companyId),
      contracts: data.contracts.filter((x) => x.companyId === companyId),
      assignments: data.assignments.filter((x) => x.companyId === companyId),
      attendance: data.attendance.filter((x) => x.companyId === companyId),
      timesheets: data.timesheets.filter((x) => x.companyId === companyId),
      payroll: data.payroll.filter((x) => x.companyId === companyId),
      advances: data.advances.filter((x) => x.companyId === companyId),
      components: data.components.filter((x) => x.companyId === companyId),
      quotations: data.quotations.filter((x) => x.companyId === companyId),
      purchaseOrders: data.purchaseOrders.filter(
        (x) => x.companyId === companyId,
      ),
      deliveryNotes: data.deliveryNotes.filter(
        (x) => x.companyId === companyId,
      ),
      invoices: data.invoices.filter((x) => x.companyId === companyId),
      receipts: data.receipts.filter((x) => x.companyId === companyId),
      creditNotes: data.creditNotes.filter((x) => x.companyId === companyId),
      expenses: data.expenses.filter((x) => x.companyId === companyId),
      vendorBills: data.vendorBills.filter((x) => x.companyId === companyId),
      vendorPayments: data.vendorPayments.filter(
        (x) => x.companyId === companyId,
      ),
      notifications: data.notifications.filter(
        (x) => x.companyId === companyId,
      ),
      auditLogs: data.auditLogs.filter((x) => x.companyId === companyId),
    }),
    [data, companyId],
  );

  const createWorker = useCallback(
    (values: FormValues) => {
      const workerId = newId("wrk");
      setData((current) => {
        const client =
          current.clients.find(
            (x) => x.companyId === companyId && x.id === values.clientId,
          ) ?? current.clients.find((x) => x.companyId === companyId);
        const project =
          current.projects.find(
            (x) =>
              x.companyId === companyId &&
              x.id === values.projectId &&
              x.clientId === client?.id,
          ) ??
          current.projects.find(
            (x) => x.companyId === companyId && x.clientId === client?.id,
          );
        const site =
          current.sites.find(
            (x) =>
              x.companyId === companyId &&
              x.id === values.siteId &&
              x.projectId === project?.id,
          ) ?? current.sites.find((x) => x.projectId === project?.id);
        const row: Worker = {
          id: workerId,
          companyId,
          workerCode:
            values.workerCode ||
            `WRK-${String(11000 + current.workers.length)}`,
          firstName: values.firstName || "New",
          middleName: values.middleName || "",
          lastName: values.lastName || "Worker",
          nationality: values.nationality || "Indian",
          designationId: values.designationId || current.designations[0].id,
          workerType: values.workerType || "Manpower",
          employmentType: values.employmentType || "Full time",
          status: values.status || "Active",
          clientId: client?.id ?? "",
          projectId: project?.id ?? "",
          siteId: site?.id ?? "",
          joiningDate:
            values.joiningDate || new Date().toISOString().slice(0, 10),
          dateOfBirth: values.dateOfBirth || "1994-01-01",
          mobile: values.mobile || "+966 50 000 0000",
          email: values.email || "",
          address: values.address || "Riyadh, Saudi Arabia",
          iqamaNumber: values.iqamaNumber || "",
          iqamaExpiry: values.iqamaExpiry || "2027-12-31",
          passportNumber: values.passportNumber || "",
          passportExpiry: values.passportExpiry || "2028-12-31",
          salaryType: values.salaryType || "Monthly",
          basicSalary: Number(values.basicSalary) || 2500,
          hourlyRate: Number(values.hourlyRate) || 15,
          standardHours: Number(values.standardHours) || 8,
          weeklyDays: Number(values.weeklyDays) || 6,
          overtimePolicy: values.overtimePolicy || "Standard OT × 1.5",
          currency: "SAR",
        };
        return {
          ...current,
          workers: [row, ...current.workers],
          ...activity(
            current,
            companyId,
            "Workers",
            "Created",
            row.workerCode,
            "Worker profile created",
          ),
        };
      });
      return workerId;
    },
    [companyId],
  );

  const updateWorker = useCallback(
    (workerId: string, values: FormValues) => {
      setData((current) => {
        const previous = current.workers.find(
          (x) => x.id === workerId && x.companyId === companyId,
        );
        if (!previous) return current;
        const clientId =
          current.clients.find(
            (x) => x.id === values.clientId && x.companyId === companyId,
          )?.id ?? previous.clientId;
        const project =
          current.projects.find(
            (x) =>
              x.id === values.projectId &&
              x.companyId === companyId &&
              x.clientId === clientId,
          ) ??
          current.projects.find(
            (x) => x.id === previous.projectId && x.clientId === clientId,
          ) ??
          current.projects.find((x) => x.clientId === clientId);
        const site =
          current.sites.find(
            (x) =>
              x.id === values.siteId &&
              x.companyId === companyId &&
              x.projectId === project?.id,
          ) ?? current.sites.find((x) => x.projectId === project?.id);
        const worker: Worker = {
          ...previous,
          workerCode: values.workerCode || previous.workerCode,
          firstName: values.firstName || previous.firstName,
          middleName: values.middleName ?? previous.middleName,
          lastName: values.lastName || previous.lastName,
          nationality: values.nationality || previous.nationality,
          designationId: values.designationId || previous.designationId,
          workerType: values.workerType || previous.workerType,
          employmentType: values.employmentType || previous.employmentType,
          status: values.status || previous.status,
          joiningDate: values.joiningDate || previous.joiningDate,
          dateOfBirth: values.dateOfBirth || previous.dateOfBirth,
          mobile: values.mobile || previous.mobile,
          email: values.email ?? previous.email,
          address: values.address || previous.address,
          iqamaNumber: values.iqamaNumber || previous.iqamaNumber,
          iqamaExpiry: values.iqamaExpiry || previous.iqamaExpiry,
          passportNumber: values.passportNumber || previous.passportNumber,
          passportExpiry: values.passportExpiry || previous.passportExpiry,
          salaryType: values.salaryType || previous.salaryType,
          basicSalary: Number(values.basicSalary) || previous.basicSalary,
          hourlyRate: Number(values.hourlyRate) || previous.hourlyRate,
          standardHours: Number(values.standardHours) || previous.standardHours,
          weeklyDays: Number(values.weeklyDays) || previous.weeklyDays,
          overtimePolicy: values.overtimePolicy || previous.overtimePolicy,
          clientId,
          projectId: project?.id ?? previous.projectId,
          siteId: site?.id ?? previous.siteId,
        };
        return {
          ...current,
          workers: current.workers.map((x) => (x.id === workerId ? worker : x)),
          ...activity(
            current,
            companyId,
            "Workers",
            "Updated",
            worker.workerCode,
            "Worker profile details updated",
          ),
        };
      });
    },
    [companyId],
  );

  const createClient = useCallback(
    (values: FormValues) => {
      const id = newId("cli");
      setData((current) => {
        const row: Client = {
          id,
          companyId,
          code:
            values.code ||
            `CL-${String(100 + current.clients.filter((x) => x.companyId === companyId).length)}`,
          name: values.name || "New Client Company",
          vatNumber: values.vatNumber || "310000000000003",
          contactPerson: values.contactPerson || "Procurement contact",
          phone: values.phone || "+966 11 000 0000",
          email: values.email || "",
          address: values.address || "Riyadh, Saudi Arabia",
          paymentTerms: values.paymentTerms || "30 days",
          status: "Active",
        };
        return {
          ...current,
          clients: [row, ...current.clients],
          ...activity(
            current,
            companyId,
            "Clients",
            "Created",
            row.code,
            `${row.name} added to client directory`,
          ),
        };
      });
      return id;
    },
    [companyId],
  );

  const createAssignment = useCallback(
    (values: FormValues) => {
      const worker = data.workers.find(
        (x) => x.id === values.workerId && x.companyId === companyId,
      );
      if (!worker)
        return { ok: false, message: "Select a worker from this company." };
      const startDate =
        values.startDate || new Date().toISOString().slice(0, 10);
      const endDate = values.endDate || "2027-12-31";
      const overlaps = data.assignments.some(
        (x) =>
          x.workerId === worker.id &&
          x.status === "Active" &&
          x.startDate <= endDate &&
          x.endDate >= startDate,
      );
      if (overlaps)
        return {
          ok: false,
          message:
            "This worker already has an assignment during those dates. Choose an available worker or adjust the dates.",
        };
      const id = newId("asn");
      setData((current) => {
        const clientId =
          current.clients.find(
            (x) => x.id === values.clientId && x.companyId === companyId,
          )?.id ?? worker.clientId;
        const project =
          current.projects.find(
            (x) =>
              x.id === values.projectId &&
              x.companyId === companyId &&
              x.clientId === clientId,
          ) ?? current.projects.find((x) => x.clientId === clientId);
        const site =
          current.sites.find(
            (x) => x.id === values.siteId && x.projectId === project?.id,
          ) ?? current.sites.find((x) => x.projectId === project?.id);
        const contract =
          current.contracts.find(
            (x) => x.id === values.contractId && x.projectId === project?.id,
          ) ?? current.contracts.find((x) => x.projectId === project?.id);
        const row: Assignment = {
          id,
          companyId,
          workerId: worker.id,
          clientId,
          projectId: project?.id ?? "",
          siteId: site?.id ?? "",
          contractId: contract?.id ?? "",
          designationId: values.designationId || worker.designationId,
          startDate,
          endDate,
          workerCost: Number(values.workerCost) || worker.hourlyRate,
          billingRate: Number(values.billingRate) || worker.hourlyRate * 1.8,
          standardHours: Number(values.standardHours) || 8,
          overtimeRule: values.overtimeRule || "1.5× after 8 hours",
          status: "Active",
        };
        return {
          ...current,
          assignments: [row, ...current.assignments],
          workers: current.workers.map((x) =>
            x.id === worker.id
              ? {
                  ...x,
                  clientId: row.clientId,
                  projectId: row.projectId,
                  siteId: row.siteId,
                }
              : x,
          ),
          ...activity(
            current,
            companyId,
            "Assignments",
            "Created",
            worker.workerCode,
            "New site assignment activated",
          ),
        };
      });
      return {
        ok: true,
        message: "Assignment created and worker allocation updated.",
      };
    },
    [data, companyId],
  );

  const markAttendance = useCallback(
    (values: FormValues) => {
      const worker = data.workers.find(
        (x) => x.id === values.workerId && x.companyId === companyId,
      );
      if (!worker) return false;
      const date = values.date || new Date().toISOString().slice(0, 10);
      const month = date.slice(0, 7);
      if (
        data.timesheets.some(
          (x) =>
            x.companyId === companyId &&
            x.workerId === worker.id &&
            x.month === month &&
            x.status === "Approved",
        )
      )
        return false;
      const row: Attendance = {
        id: `att-${worker.id}-${date}`,
        companyId,
        workerId: worker.id,
        clientId: worker.clientId,
        projectId: worker.projectId,
        siteId: worker.siteId,
        date,
        status: values.status || "Present",
        regularHours:
          values.status === "Present" ? Number(values.regularHours) || 8 : 0,
        overtimeHours: Number(values.overtimeHours) || 0,
        notes: values.notes || "",
      };
      setData((current) => {
        const attendance = [
          row,
          ...current.attendance.filter(
            (x) => !(x.workerId === worker.id && x.date === date),
          ),
        ];
        const month = date.slice(0, 7);
        const monthRows = attendance.filter(
          (x) =>
            x.companyId === companyId &&
            x.workerId === worker.id &&
            x.date.startsWith(month),
        );
        const presentDays = monthRows.filter(
          (x) => x.status === "Present",
        ).length;
        const regularHours = monthRows.reduce(
          (sum, x) => sum + x.regularHours,
          0,
        );
        const overtimeHours = monthRows.reduce(
          (sum, x) => sum + x.overtimeHours,
          0,
        );
        const timesheets = current.timesheets.map((x) =>
          x.workerId === worker.id &&
          x.month === month &&
          x.status !== "Approved"
            ? {
                ...x,
                presentDays,
                absentDays: monthRows.filter(
                  (entry) => entry.status === "Absent",
                ).length,
                leaveDays: monthRows.filter((entry) => entry.status === "Leave")
                  .length,
                regularHours,
                overtimeHours,
                totalHours: regularHours + overtimeHours,
                status: "Draft",
              }
            : x,
        );
        return {
          ...current,
          attendance,
          timesheets,
          ...activity(
            current,
            companyId,
            "Attendance",
            "Updated",
            `${worker.workerCode} · ${date}`,
            `${row.status} attendance recorded`,
          ),
        };
      });
      return true;
    },
    [data, companyId],
  );

  const copyAttendanceDate = useCallback(
    (sourceDate: string, targetDate: string) => {
      setData((current) => {
        const targetMonth = targetDate.slice(0, 7);
        const lockedWorkers = new Set(
          current.timesheets
            .filter(
              (x) =>
                x.companyId === companyId &&
                x.month === targetMonth &&
                x.status === "Approved",
            )
            .map((x) => x.workerId),
        );
        const sourceRows = current.attendance.filter(
          (x) =>
            x.companyId === companyId &&
            x.date === sourceDate &&
            !lockedWorkers.has(x.workerId),
        );
        if (!sourceRows.length) return current;
        const copied = sourceRows.map((x) => ({
          ...x,
          id: `att-${targetDate}-${x.workerId}`,
          date: targetDate,
          notes: `Copied from ${sourceDate}`,
        }));
        const copiedWorkers = new Set(copied.map((x) => x.workerId));
        const attendance = [
          ...copied,
          ...current.attendance.filter(
            (x) =>
              !(
                x.companyId === companyId &&
                x.date === targetDate &&
                copiedWorkers.has(x.workerId)
              ),
          ),
        ];
        const timesheets = current.timesheets.map((x) => {
          if (
            x.companyId !== companyId ||
            x.month !== targetMonth ||
            !copiedWorkers.has(x.workerId) ||
            x.status === "Approved"
          )
            return x;
          const monthRows = attendance.filter(
            (entry) =>
              entry.companyId === companyId &&
              entry.workerId === x.workerId &&
              entry.date.startsWith(targetMonth),
          );
          const regularHours = monthRows.reduce(
            (sum, entry) => sum + entry.regularHours,
            0,
          );
          const overtimeHours = monthRows.reduce(
            (sum, entry) => sum + entry.overtimeHours,
            0,
          );
          return {
            ...x,
            presentDays: monthRows.filter((entry) => entry.status === "Present")
              .length,
            absentDays: monthRows.filter((entry) => entry.status === "Absent")
              .length,
            leaveDays: monthRows.filter((entry) => entry.status === "Leave")
              .length,
            regularHours,
            overtimeHours,
            totalHours: regularHours + overtimeHours,
            status: "Draft",
          };
        });
        return {
          ...current,
          attendance,
          timesheets,
          ...activity(
            current,
            companyId,
            "Attendance",
            "Copied",
            targetDate,
            `${copied.length} entries copied from ${sourceDate}`,
          ),
        };
      });
    },
    [companyId],
  );

  const generateTimesheets = useCallback(
    (month: string) => {
      setData((current) => {
        const workers = current.workers.filter(
          (x) => x.companyId === companyId && x.status === "Active",
        );
        const nextRows = workers.map((worker): Timesheet => {
          const days = current.attendance.filter(
            (x) =>
              x.companyId === companyId &&
              x.workerId === worker.id &&
              x.date.startsWith(month),
          );
          const presentDays = days.filter((x) => x.status === "Present").length;
          const absentDays = days.filter((x) => x.status === "Absent").length;
          const leaveDays = days.filter((x) => x.status === "Leave").length;
          const regularHours = days.reduce((sum, x) => sum + x.regularHours, 0);
          const overtimeHours = days.reduce(
            (sum, x) => sum + x.overtimeHours,
            0,
          );
          return {
            id: `ts-${month}-${worker.id}`,
            companyId,
            workerId: worker.id,
            month,
            presentDays,
            absentDays,
            leaveDays,
            regularHours,
            overtimeHours,
            totalHours: regularHours + overtimeHours,
            status: "Draft",
            submittedBy: "Nadia Al-Salem",
            comments: "",
          };
        });
        const ids = new Set(nextRows.map((x) => x.id));
        const retained = current.timesheets.filter((x) => !ids.has(x.id));
        return {
          ...current,
          timesheets: [...nextRows, ...retained],
          ...activity(
            current,
            companyId,
            "Timesheets",
            "Generated",
            month,
            `${nextRows.length} worker timesheets created from attendance`,
          ),
        };
      });
    },
    [companyId],
  );

  const copyTimesheetMonth = useCallback(
    (sourceMonth: string, targetMonth: string) => {
      setData((current) => {
        const [year, monthNumber] = targetMonth.split("-").map(Number);
        const targetDays = new Date(year, monthNumber, 0).getDate();
        const lockedWorkers = new Set(
          current.timesheets
            .filter(
              (x) =>
                x.companyId === companyId &&
                x.month === targetMonth &&
                x.status === "Approved",
            )
            .map((x) => x.workerId),
        );
        const sourceAttendance = current.attendance.filter(
          (x) =>
            x.companyId === companyId &&
            x.date.startsWith(sourceMonth) &&
            !lockedWorkers.has(x.workerId),
        );
        const copiedAttendance = sourceAttendance
          .filter((x) => Number(x.date.slice(-2)) <= targetDays)
          .map((x) => ({
            ...x,
            id: `att-${targetMonth}-${x.workerId}-${x.date.slice(-2)}`,
            date: `${targetMonth}-${x.date.slice(-2)}`,
            notes: `Copied from ${x.date}`,
          }));
        const attendance = [
          ...copiedAttendance,
          ...current.attendance.filter(
            (x) =>
              !(
                x.companyId === companyId &&
                x.date.startsWith(targetMonth) &&
                !lockedWorkers.has(x.workerId)
              ),
          ),
        ];
        const copiedWorkers = current.workers.filter(
          (x) =>
            x.companyId === companyId &&
            x.status === "Active" &&
            !lockedWorkers.has(x.id),
        );
        const copies = copiedWorkers.map((worker) => {
          const rows = attendance.filter(
            (x) =>
              x.companyId === companyId &&
              x.workerId === worker.id &&
              x.date.startsWith(targetMonth),
          );
          const presentDays = rows.filter((x) => x.status === "Present").length;
          const regularHours = rows.reduce((sum, x) => sum + x.regularHours, 0);
          const overtimeHours = rows.reduce(
            (sum, x) => sum + x.overtimeHours,
            0,
          );
          return {
            id: `ts-${targetMonth}-${worker.id}`,
            companyId,
            workerId: worker.id,
            month: targetMonth,
            presentDays,
            absentDays: rows.filter((x) => x.status === "Absent").length,
            leaveDays: rows.filter((x) => x.status === "Leave").length,
            regularHours,
            overtimeHours,
            totalHours: regularHours + overtimeHours,
            status: "Draft",
            submittedBy: "Nadia Al-Salem",
            comments: `Copied from ${sourceMonth}`,
          };
        });
        const ids = new Set(copies.map((x) => x.id));
        return {
          ...current,
          attendance,
          timesheets: [
            ...copies,
            ...current.timesheets.filter((x) => !ids.has(x.id)),
          ],
          ...activity(
            current,
            companyId,
            "Timesheets",
            "Copied",
            targetMonth,
            `${copies.length} monthly sheets and day entries copied from ${sourceMonth}`,
          ),
        };
      });
    },
    [companyId],
  );

  const updateTimesheetBatch = useCallback(
    (ids: string[], status: string, comments = "") => {
      setData((current) => ({
        ...current,
        timesheets: current.timesheets.map((x) =>
          ids.includes(x.id) &&
          x.companyId === companyId &&
          x.status !== "Approved"
            ? { ...x, status, comments }
            : x,
        ),
        ...activity(
          current,
          companyId,
          "Timesheets",
          status,
          `${ids.length} records`,
          comments || `Timesheet batch ${status.toLowerCase()}`,
        ),
      }));
    },
    [companyId],
  );

  const setBulkAttendanceHours = useCallback(
    (workerIds: string[], month: string, hours: number) => {
      setData((current) => {
        const lockedWorkers = new Set(
          current.timesheets
            .filter(
              (x) =>
                x.companyId === companyId &&
                x.month === month &&
                x.status === "Approved",
            )
            .map((x) => x.workerId),
        );
        const attendance = current.attendance.map((x) =>
          x.companyId === companyId &&
          workerIds.includes(x.workerId) &&
          !lockedWorkers.has(x.workerId) &&
          x.date.startsWith(month) &&
          x.status === "Present"
            ? {
                ...x,
                regularHours: Math.min(8, hours),
                overtimeHours: Math.max(0, hours - 8),
              }
            : x,
        );
        const timesheets = current.timesheets.map((x) => {
          if (
            x.companyId !== companyId ||
            !workerIds.includes(x.workerId) ||
            x.month !== month ||
            x.status === "Approved"
          )
            return x;
          const rows = attendance.filter(
            (entry) =>
              entry.workerId === x.workerId && entry.date.startsWith(month),
          );
          const presentDays = rows.filter(
            (entry) => entry.status === "Present",
          ).length;
          const regularHours = rows.reduce(
            (sum, entry) => sum + entry.regularHours,
            0,
          );
          const overtimeHours = rows.reduce(
            (sum, entry) => sum + entry.overtimeHours,
            0,
          );
          return {
            ...x,
            presentDays,
            regularHours,
            overtimeHours,
            totalHours: regularHours + overtimeHours,
            status: "Draft",
          };
        });
        return {
          ...current,
          attendance,
          timesheets,
          ...activity(
            current,
            companyId,
            "Timesheets",
            "Hours updated",
            `${workerIds.length} workers`,
            `${hours} hours applied to selected November attendance`,
          ),
        };
      });
    },
    [companyId],
  );

  const prepareSalaryBatch = useCallback(
    (ids: string[]) =>
      setData((current) => ({
        ...current,
        payroll: current.payroll.map((x) =>
          ids.includes(x.id) &&
          x.companyId === companyId &&
          x.paymentStatus === "Ready"
            ? { ...x, paymentStatus: "Processing" }
            : x,
        ),
        ...activity(
          current,
          companyId,
          "Payroll",
          "Prepared",
          `${ids.length} salary records`,
          "Salary sheet prepared for bank review",
        ),
      })),
    [companyId],
  );

  const markPayrollPaid = useCallback(
    (ids: string[]) =>
      setData((current) => {
        const selected = current.payroll.filter(
          (x) =>
            ids.includes(x.id) &&
            x.companyId === companyId &&
            x.paymentStatus !== "Paid",
        );
        const deductions = new Map<string, number>();
        selected.forEach((line) =>
          deductions.set(
            line.workerId,
            (deductions.get(line.workerId) ?? 0) + line.advanceDeduction,
          ),
        );
        const advances = current.advances.map((advance) => {
          const due = deductions.get(advance.workerId) ?? 0;
          if (
            advance.companyId !== companyId ||
            due <= 0 ||
            advance.remainingBalance <= 0
          )
            return advance;
          const recovered = Math.min(due, advance.remainingBalance);
          deductions.set(advance.workerId, due - recovered);
          const remainingBalance = Math.max(
            0,
            advance.remainingBalance - recovered,
          );
          return {
            ...advance,
            remainingBalance,
            status: remainingBalance === 0 ? "Settled" : advance.status,
          };
        });
        return {
          ...current,
          advances,
          payroll: current.payroll.map((x) =>
            ids.includes(x.id) && x.companyId === companyId
              ? { ...x, paymentStatus: "Paid" }
              : x,
          ),
          ...activity(
            current,
            companyId,
            "Payroll",
            "Paid",
            `${selected.length} salary records`,
            "Payroll marked paid and advance installments recovered",
          ),
        };
      }),
    [companyId],
  );

  const updateTimesheet = useCallback(
    (id: string, status: string, comments = "") => {
      setData((current) => {
        const selected = current.timesheets.find((x) => x.id === id);
        if (!selected) return current;
        return {
          ...current,
          timesheets: current.timesheets.map((x) =>
            x.id === id ? { ...x, status, comments } : x,
          ),
          ...activity(
            current,
            companyId,
            "Timesheets",
            status,
            selected.month,
            comments ||
              `${selected.workerId} timesheet ${status.toLowerCase()}`,
          ),
        };
      });
    },
    [companyId],
  );

  const generatePayroll = useCallback(
    (month: string) => {
      setData((current) => {
        const active = current.workers.filter(
          (x) => x.companyId === companyId && x.status === "Active",
        );
        const rows: PayrollLine[] = active.map((worker) => {
          const submitted = current.timesheets.find(
            (x) =>
              x.workerId === worker.id &&
              x.month === month &&
              x.status === "Approved",
          );
          const overtimeHours = submitted?.overtimeHours ?? 0;
          const daysWorked = submitted?.presentDays ?? 0;
          const regularHours = submitted?.regularHours ?? 0;
          const overtimeAmount = Math.round(
            overtimeHours * worker.hourlyRate * 1.5,
          );
          const basicSalary =
            worker.salaryType === "Hourly"
              ? Math.round(regularHours * worker.hourlyRate)
              : Math.round(
                  (worker.basicSalary * Math.min(daysWorked, 26)) / 26,
                );
          const allowances = current.components
            .filter(
              (x) =>
                x.companyId === companyId &&
                x.type === "Allowance" &&
                x.status === "Active" &&
                (x.workerId === "All workers" || x.workerId === worker.id),
            )
            .reduce((sum, x) => sum + x.amount, 0);
          const deductions = current.components
            .filter(
              (x) =>
                x.companyId === companyId &&
                x.type === "Deduction" &&
                x.status === "Active" &&
                (x.workerId === "All workers" || x.workerId === worker.id),
            )
            .reduce((sum, x) => sum + x.amount, 0);
          const advanceDeduction = current.advances
            .filter(
              (x) =>
                x.workerId === worker.id &&
                x.companyId === companyId &&
                x.status === "Active" &&
                x.startMonth <= month &&
                x.remainingBalance > 0,
            )
            .reduce(
              (sum, x) =>
                sum + Math.min(x.installmentAmount, x.remainingBalance),
              0,
            );
          const grossSalary = basicSalary + overtimeAmount + allowances;
          return {
            id: `pay-${month}-${worker.id}`,
            companyId,
            workerId: worker.id,
            month,
            basicSalary,
            daysWorked,
            overtimeHours,
            overtimeAmount,
            allowances,
            deductions,
            advanceDeduction,
            grossSalary,
            netSalary: grossSalary - deductions - advanceDeduction,
            paymentStatus: "Ready",
          };
        });
        const ids = new Set(rows.map((x) => x.id));
        return {
          ...current,
          payroll: [...rows, ...current.payroll.filter((x) => !ids.has(x.id))],
          ...activity(
            current,
            companyId,
            "Payroll",
            "Generated",
            month,
            `Payroll calculated for ${rows.length} active workers`,
          ),
        };
      });
    },
    [companyId],
  );

  const createInvoice = useCallback(
    (values: FormValues) => {
      const id = newId("inv");
      setData((current) => {
        const subtotal = Number(values.subtotal) || 0;
        const discount = Number(values.discount) || 0;
        const vat = Math.round((subtotal - discount) * 0.15 * 100) / 100;
        const clientId =
          values.clientId ||
          current.clients.find((x) => x.companyId === companyId)?.id ||
          "";
        const project =
          current.projects.find(
            (x) =>
              x.id === values.projectId &&
              x.companyId === companyId &&
              x.clientId === clientId,
          ) ??
          current.projects.find(
            (x) => x.companyId === companyId && x.clientId === clientId,
          );
        const po =
          current.purchaseOrders.find(
            (x) =>
              x.id === values.poId &&
              x.companyId === companyId &&
              x.clientId === clientId,
          ) ??
          current.purchaseOrders.find(
            (x) => x.companyId === companyId && x.clientId === clientId,
          );
        const total = subtotal - discount + vat;
        const row: Invoice = {
          id,
          companyId,
          invoiceNo:
            values.invoiceNo ||
            `INV-26-${String(1100 + current.invoices.length)}`,
          clientId,
          projectId: project?.id || "",
          poId: po?.id || "",
          date: values.date || new Date().toISOString().slice(0, 10),
          dueDate: values.dueDate || "2026-12-30",
          subtotal,
          discount,
          vat,
          total,
          paid: 0,
          credited: 0,
          status: "Issued",
        };
        const exceedsPo = Boolean(po && po.invoiced + total > po.value);
        const notifications = exceedsPo
          ? [
              {
                id: newId("ntf"),
                companyId,
                title: "Purchase order value exceeded",
                description: `${row.invoiceNo} exceeds the remaining value on ${po?.poNo}. Review the invoice allocation.`,
                type: "Finance",
                date: new Date().toISOString(),
                read: false,
                href: "purchase-orders",
              },
              ...current.notifications,
            ]
          : current.notifications;
        return {
          ...current,
          invoices: [row, ...current.invoices],
          purchaseOrders: current.purchaseOrders.map((x) =>
            x.id === po?.id ? { ...x, invoiced: x.invoiced + total } : x,
          ),
          ...activity(
            { ...current, notifications },
            companyId,
            "Invoices",
            "Issued",
            row.invoiceNo,
            `Invoice issued for ${total.toLocaleString("en-SA")} SAR`,
          ),
        };
      });
      return id;
    },
    [companyId],
  );

  const recordPayment = useCallback(
    (values: FormValues) => {
      const invoice = data.invoices.find(
        (x) => x.id === values.invoiceId && x.companyId === companyId,
      );
      const amount = Number(values.amount) || 0;
      if (
        !invoice ||
        amount <= 0 ||
        amount > invoice.total - invoice.paid - (invoice.credited ?? 0)
      )
        return {
          ok: false,
          message: "Enter a valid amount within the selected invoice balance.",
        };
      setData((current) => {
        const currentInvoice = current.invoices.find(
          (x) => x.id === invoice.id,
        )!;
        const paid = currentInvoice.paid + amount;
        const status =
          paid + (currentInvoice.credited ?? 0) >= currentInvoice.total
            ? "Paid"
            : "Partially paid";
        const receipt = {
          id: newId("rcp"),
          companyId,
          receiptNo: `RCT-26-${String(700 + current.receipts.length)}`,
          clientId: currentInvoice.clientId,
          invoiceId: currentInvoice.id,
          date: values.date || new Date().toISOString().slice(0, 10),
          method: values.method || "Bank transfer",
          reference: values.reference || "—",
          amount,
          status: "Allocated",
        };
        return {
          ...current,
          invoices: current.invoices.map((x) =>
            x.id === currentInvoice.id ? { ...x, paid, status } : x,
          ),
          receipts: [receipt, ...current.receipts],
          ...activity(
            current,
            companyId,
            "Receipts",
            "Payment recorded",
            receipt.receiptNo,
            `${amount.toLocaleString("en-SA")} SAR applied to ${currentInvoice.invoiceNo}`,
          ),
        };
      });
      return {
        ok: true,
        message: "Receipt recorded and invoice balance updated.",
      };
    },
    [data.invoices, companyId],
  );

  const createExpense = useCallback(
    (values: FormValues) => {
      setData((current) => {
        const amount = Number(values.amount) || 0;
        const project = current.projects.find(
          (x) => x.id === values.projectId && x.companyId === companyId,
        );
        const row: Expense = {
          id: newId("exp"),
          companyId,
          expenseNo: `EX-26-${String(900 + current.expenses.length)}`,
          category: values.category || "General",
          date: values.date || new Date().toISOString().slice(0, 10),
          description: values.description || "New expense",
          clientId: project?.clientId ?? values.clientId ?? "",
          projectId: project?.id ?? "",
          amount,
          tax: Number(values.tax) || amount * 0.15,
          paidBy: values.paidBy || "Company",
          companyShare: Number(values.companyShare) || 100,
          status: "Pending approval",
        };
        return {
          ...current,
          expenses: [row, ...current.expenses],
          ...activity(
            current,
            companyId,
            "Expenses",
            "Created",
            row.expenseNo,
            `${row.category} expense submitted for approval`,
          ),
        };
      });
    },
    [companyId],
  );

  const createAdvance = useCallback(
    (values: FormValues) => {
      setData((current) => {
        const amount = Number(values.amount) || 0;
        const row = {
          id: newId("adv"),
          companyId,
          workerId:
            values.workerId ||
            current.workers.find((x) => x.companyId === companyId)?.id ||
            "",
          date: values.date || new Date().toISOString().slice(0, 10),
          amount,
          purpose: values.purpose || "Worker advance",
          deductionMethod: values.deductionMethod || "Monthly installment",
          installmentAmount:
            Number(values.installmentAmount) || Math.ceil(amount / 3),
          startMonth: values.startMonth || "2026-12",
          remainingBalance: amount,
          status: "Active",
        };
        return {
          ...current,
          advances: [row, ...current.advances],
          ...activity(
            current,
            companyId,
            "Advances",
            "Created",
            row.id,
            `${amount.toLocaleString("en-SA")} SAR advance created`,
          ),
        };
      });
    },
    [companyId],
  );

  const markNotificationRead = useCallback(
    (id: string, read = true) =>
      setData((current) => ({
        ...current,
        notifications: current.notifications.map((x) =>
          x.id === id && x.companyId === companyId ? { ...x, read } : x,
        ),
      })),
    [companyId],
  );
  const markAllNotificationsRead = useCallback(
    () =>
      setData((current) => ({
        ...current,
        notifications: current.notifications.map((x) =>
          x.companyId === companyId ? { ...x, read: true } : x,
        ),
      })),
    [companyId],
  );
  const setWorkerStatus = useCallback(
    (ids: string[], status: string) =>
      setData((current) => ({
        ...current,
        workers: current.workers.map((x) =>
          ids.includes(x.id) && x.companyId === companyId
            ? { ...x, status }
            : x,
        ),
        ...activity(
          current,
          companyId,
          "Workers",
          "Status changed",
          `${ids.length} workers`,
          `Bulk status updated to ${status}`,
        ),
      })),
    [companyId],
  );

  const issueCreditNote = useCallback(
    (id: string) =>
      setData((current) => {
        const note = current.creditNotes.find(
          (x) => x.id === id && x.companyId === companyId,
        );
        if (!note || note.status !== "Draft") return current;
        const invoice = current.invoices.find((x) => x.id === note.invoiceId);
        const available = invoice
          ? Math.max(0, invoice.total - invoice.paid - (invoice.credited ?? 0))
          : 0;
        const appliedAmount = Math.min(note.amount, available);
        const credited = (invoice?.credited ?? 0) + appliedAmount;
        return {
          ...current,
          creditNotes: current.creditNotes.map((x) =>
            x.id === id ? { ...x, amount: appliedAmount, status: "Issued" } : x,
          ),
          invoices: current.invoices.map((x) =>
            x.id === invoice?.id
              ? {
                  ...x,
                  credited,
                  status: x.paid + credited >= x.total ? "Paid" : x.status,
                }
              : x,
          ),
          purchaseOrders: current.purchaseOrders.map((x) =>
            x.id === invoice?.poId
              ? { ...x, invoiced: Math.max(0, x.invoiced - appliedAmount) }
              : x,
          ),
          ...activity(
            current,
            companyId,
            "Credit notes",
            "Issued",
            note.creditNo,
            `${appliedAmount.toLocaleString("en-SA")} SAR applied to ${invoice?.invoiceNo ?? "the linked invoice"}`,
          ),
        };
      }),
    [companyId],
  );

  const createOtherRecord = useCallback(
    (section: string, values: FormValues) => {
      setData((current) => {
        let next = current;
        let record = "New record";
        const clientId =
          values.clientId ||
          current.clients.find((x) => x.companyId === companyId)?.id ||
          "";
        const projectId =
          values.projectId ||
          current.projects.find((x) => x.companyId === companyId)?.id ||
          "";
        const project = current.projects.find((x) => x.id === projectId);
        const number = (prefix: string, total: number) =>
          `${prefix}-26-${String(1200 + total)}`;
        if (section === "projects") {
          const row = {
            id: newId("prj"),
            companyId,
            code: number("PRJ", current.projects.length),
            name: values.name || "New project",
            clientId,
            startDate: values.startDate || "2026-12-01",
            endDate: values.endDate || "2027-12-31",
            assignedWorkers: 0,
            status: "Active",
            budget: Number(values.budget) || 0,
          };
          record = row.code;
          next = { ...current, projects: [row, ...current.projects] };
        } else if (section === "sites") {
          const row = {
            id: newId("site"),
            companyId,
            code: number("ST", current.sites.length),
            name: values.name || "New site",
            projectId,
            clientId: project?.clientId || clientId,
            city: values.city || "Riyadh",
            location: values.location || "Saudi Arabia",
            contactPerson: values.contactPerson || "Site contact",
            phone: values.phone || "",
            status: "Active",
          };
          record = row.code;
          next = { ...current, sites: [row, ...current.sites] };
        } else if (section === "vendors") {
          const row = {
            id: newId("ven"),
            companyId,
            code: number("VN", current.vendors.length),
            name: values.name || "New supplier",
            vatNumber: values.vatNumber || "310000000000003",
            contactPerson: values.contactPerson || "Accounts contact",
            phone: values.phone || "",
            email: values.email || "",
            address: values.address || "Saudi Arabia",
            paymentTerms: values.paymentTerms || "30 days",
            status: "Active",
          };
          record = row.code;
          next = { ...current, vendors: [row, ...current.vendors] };
        } else if (section === "contracts") {
          const row = {
            id: newId("con"),
            companyId,
            contractNo: number("CTR", current.contracts.length),
            name: values.name || "Workforce services agreement",
            clientId,
            projectId,
            startDate: values.startDate || "2026-12-01",
            endDate: values.endDate || "2027-12-31",
            paymentTerms: values.paymentTerms || "30 days",
            value: Number(values.value) || 0,
            currency: "SAR",
            status: "Active",
          };
          record = row.contractNo;
          next = { ...current, contracts: [row, ...current.contracts] };
        } else if (section === "quotations") {
          const subtotal = Number(values.subtotal) || 0;
          const discount = Number(values.discount) || 0;
          const vat = (subtotal - discount) * 0.15;
          const row = {
            id: newId("quo"),
            companyId,
            quoteNo: number("QT", current.quotations.length),
            clientId,
            projectId,
            date: values.date || new Date().toISOString().slice(0, 10),
            validUntil: values.validUntil || "2026-12-31",
            subtotal,
            discount,
            vat,
            total: subtotal - discount + vat,
            status: "Draft",
            revision: 1,
          };
          record = row.quoteNo;
          next = { ...current, quotations: [row, ...current.quotations] };
        } else if (section === "purchase-orders") {
          const siteId =
            values.siteId ||
            current.sites.find((x) => x.projectId === projectId)?.id ||
            "";
          const row = {
            id: newId("po"),
            companyId,
            poNo: number("PO", current.purchaseOrders.length),
            clientId,
            projectId,
            siteId,
            date: values.date || new Date().toISOString().slice(0, 10),
            validUntil: values.validUntil || "2027-12-31",
            type: values.type || "Rate based",
            value: Number(values.value) || 0,
            invoiced: 0,
            status: "Active",
          };
          record = row.poNo;
          next = {
            ...current,
            purchaseOrders: [row, ...current.purchaseOrders],
          };
        } else if (section === "delivery-notes") {
          const siteId =
            values.siteId ||
            current.sites.find((x) => x.projectId === projectId)?.id ||
            "";
          const row = {
            id: newId("dn"),
            companyId,
            noteNo: number("DN", current.deliveryNotes.length),
            clientId,
            projectId,
            siteId,
            date: values.date || new Date().toISOString().slice(0, 10),
            items: values.items || "Manpower services",
            quantity: Number(values.quantity) || 1,
            receiver: values.receiver || "Site representative",
            status: "Pending signature",
          };
          record = row.noteNo;
          next = { ...current, deliveryNotes: [row, ...current.deliveryNotes] };
        } else if (section === "credit-notes") {
          const invoice = current.invoices.find(
            (x) => x.id === values.invoiceId && x.companyId === companyId,
          );
          const row = {
            id: newId("crn"),
            companyId,
            creditNo: number("CN", current.creditNotes.length),
            clientId: invoice?.clientId || clientId,
            invoiceId: invoice?.id || "",
            date: values.date || new Date().toISOString().slice(0, 10),
            reason: values.reason || "Service adjustment",
            amount: Number(values.amount) || 0,
            status: "Draft",
          };
          record = row.creditNo;
          next = { ...current, creditNotes: [row, ...current.creditNotes] };
        } else if (section === "vendor-bills") {
          const vendorId =
            values.vendorId ||
            current.vendors.find((x) => x.companyId === companyId)?.id ||
            "";
          const total = Number(values.total) || 0;
          const row = {
            id: newId("vb"),
            companyId,
            billNo: number("VB", current.vendorBills.length),
            vendorId,
            vendorInvoiceNo: values.vendorInvoiceNo || "SUPPLIER-INV",
            date: values.date || new Date().toISOString().slice(0, 10),
            dueDate: values.dueDate || "2026-12-31",
            description: values.description || "Supplier services",
            total,
            paid: 0,
            status: "Unpaid",
          };
          record = row.billNo;
          next = { ...current, vendorBills: [row, ...current.vendorBills] };
        } else if (section === "vendor-payments") {
          const bill = current.vendorBills.find(
            (x) => x.id === values.billId && x.companyId === companyId,
          );
          const amount = Number(values.amount) || 0;
          const row = {
            id: newId("vp"),
            companyId,
            paymentNo: number("VP", current.vendorPayments.length),
            vendorId: bill?.vendorId || values.vendorId || "",
            billId: bill?.id || "",
            date: values.date || new Date().toISOString().slice(0, 10),
            method: values.method || "Bank transfer",
            reference: values.reference || "",
            amount,
            status: "Allocated",
          };
          record = row.paymentNo;
          next = {
            ...current,
            vendorPayments: [row, ...current.vendorPayments],
            vendorBills: current.vendorBills.map((x) =>
              x.id === bill?.id
                ? {
                    ...x,
                    paid: Math.min(x.total, x.paid + amount),
                    status:
                      x.paid + amount >= x.total ? "Paid" : "Partially paid",
                  }
                : x,
            ),
          };
        } else if (section === "designations") {
          const row = {
            id: newId("des"),
            code:
              values.code ||
              `DES-${String(current.designations.length + 1).padStart(3, "0")}`,
            name: values.name || "New designation",
            description: values.description || "Workforce designation",
            status: "Active",
          };
          record = row.code;
          next = { ...current, designations: [row, ...current.designations] };
        } else if (section === "allowances-deductions") {
          const row = {
            id: newId("cmp"),
            companyId,
            name: values.name || "Payroll component",
            type: values.type || "Allowance",
            amount: Number(values.amount) || 0,
            recurring: values.recurring !== "false",
            workerId: values.workerId || "All workers",
            effectiveFrom: values.effectiveFrom || "2026-12-01",
            effectiveTo: values.effectiveTo || "2027-12-31",
            status: "Active",
          };
          record = row.name;
          next = { ...current, components: [row, ...current.components] };
        }
        return {
          ...next,
          ...activity(
            next,
            companyId,
            section,
            "Created",
            record,
            `${record} added to ${section.replaceAll("-", " ")}`,
          ),
        };
      });
    },
    [companyId],
  );

  const updateCompanyName = useCallback(
    (name: string) =>
      setData((current) => ({
        ...current,
        companies: current.companies.map((x) =>
          x.id === companyId
            ? { ...x, name, shortName: name.split(" ")[0] || x.shortName }
            : x,
        ),
        ...activity(
          current,
          companyId,
          "Company settings",
          "Updated",
          name,
          "Company profile updated",
        ),
      })),
    [companyId],
  );

  return {
    data,
    companyData,
    companyId,
    setCompanyId,
    ready,
    createWorker,
    updateWorker,
    createClient,
    createAssignment,
    markAttendance,
    copyAttendanceDate,
    generateTimesheets,
    copyTimesheetMonth,
    updateTimesheet,
    updateTimesheetBatch,
    setBulkAttendanceHours,
    prepareSalaryBatch,
    markPayrollPaid,
    generatePayroll,
    createInvoice,
    recordPayment,
    createExpense,
    createAdvance,
    issueCreditNote,
    markNotificationRead,
    markAllNotificationsRead,
    setWorkerStatus,
    createOtherRecord,
    updateCompanyName,
  };
}
