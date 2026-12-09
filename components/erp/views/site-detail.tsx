"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { DetailLayout, RelatedLinks } from "@/components/erp/detail-layout";
import { Panel, DataList } from "@/components/erp/panel";
import { StatCard, StatGrid } from "@/components/erp/stat-card";
import { StatusBadge } from "@/components/erp/status-badge";
import { useErp } from "@/lib/store";
import { attendanceRate } from "@/lib/metrics";
import { formatDate, getWorkerName } from "@/lib/uae-data";

export function SiteDetailView() {
  const params = useParams<{ id: string }>();
  const store = useErp();
  const site = store.find("sites", params?.id ?? "");
  const workers = store.items("workers").filter((row) => row.siteId === site?.id);
  const attendance = store.items("attendance").filter((row) => row.siteId === site?.id);
  const project = store.items("projects").find((row) => row.id === site?.projectId);
  const client = store.items("clients").find((row) => row.id === site?.clientId);

  if (!site) return <Panel title="Site not found"><Link href="/sites" className="panel-link">Back to sites</Link></Panel>;

  const today = attendance.filter((row) => row.date === "2026-12-08");

  return (
    <DetailLayout
      title={site.name}
      subtitle={`${site.code} · ${site.location}, ${site.emirate}`}
      backHref="/sites"
      backLabel="Sites"
      badges={<StatusBadge status={site.status} />}
      meta={[
        { label: "Project", value: project ? <Link href={`/projects/${project.id}`} className="hover:text-teal-700">{project.name}</Link> : "—" },
        { label: "Client", value: client?.name ?? "—" },
        { label: "Supervisor", value: site.supervisor },
        { label: "Shift", value: site.shift },
        { label: "Mobilised", value: formatDate(site.startDate) },
      ]}
      sidebar={
        <Panel title="Related">
          <RelatedLinks
            title="Navigate"
            links={[
              { label: "Project", href: `/projects/${site.projectId}`, meta: "Project" },
              { label: "Client", href: `/clients/${site.clientId}`, meta: "Client" },
              { label: "Attendance register", href: `/attendance?site=${site.id}`, meta: `${attendance.length}` },
              { label: "Workers", href: `/workers?site=${site.id}`, meta: `${workers.length}` },
            ]}
          />
        </Panel>
      }
    >
      <StatGrid className="lg:grid-cols-4">
        <StatCard label="Deployed workers" value={workers.length} sub={`Planned ${site.headcount}`} />
        <StatCard label="Attendance rate" value={`${attendanceRate(today)}%`} tone="green" sub={`${today.length} records today`} />
        <StatCard label="Absent today" value={today.filter((row) => row.status === "Absent").length} tone="rose" sub="Site supervision follow-up" />
        <StatCard label="Overtime hours" value={today.reduce((sum, row) => sum + row.overtimeHours, 0)} tone="amber" sub="Certified today" />
      </StatGrid>
      <Panel title="Site operations">
        <DataList
          rows={[
            { label: "Contact phone", value: site.contactPhone },
            { label: "Supervisor", value: site.supervisor },
            { label: "Shift pattern", value: site.shift },
            { label: "Planned headcount", value: site.headcount },
            { label: "Current headcount", value: workers.length },
            { label: "Attendance records", value: attendance.length },
          ]}
        />
      </Panel>
      <Panel title="Workers on site">
        <div className="flex flex-col">
          {workers.slice(0, 15).map((worker) => (
            <Link key={worker.id} href={`/workers/${worker.id}`} className="flex items-center justify-between border-b border-slate-100 py-1.5 text-[10.5px] last:border-0">
              <span><strong className="text-slate-700">{getWorkerName(worker)}</strong><small className="ml-2 text-[9.5px] text-slate-400">{worker.code} · {worker.department}</small></span>
              <StatusBadge status={worker.status} />
            </Link>
          ))}
          {!workers.length ? <p className="py-2 text-[10.5px] text-slate-400">No workers assigned to this site.</p> : null}
        </div>
      </Panel>
    </DetailLayout>
  );
}
