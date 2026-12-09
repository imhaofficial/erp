"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import type { DemoData, Worker } from "@/lib/erp-data";

const workerSchema = z.object({
  workerCode: z.string().optional(),
  firstName: z.string().trim().min(1, "First name is required"),
  middleName: z.string().optional(),
  lastName: z.string().trim().min(1, "Last name is required"),
  dateOfBirth: z.string().optional(),
  nationality: z.string().min(1, "Select a nationality"),
  mobile: z.string().min(7, "Enter a valid mobile number"),
  email: z.union([z.email(), z.literal("")]).optional(),
  address: z.string().optional(),
  workerType: z.string().min(1),
  employmentType: z.string().min(1),
  designationId: z.string().min(1),
  joiningDate: z.string().min(1),
  status: z.string().min(1),
  clientId: z.string().optional(),
  projectId: z.string().optional(),
  siteId: z.string().optional(),
  iqamaNumber: z.string().optional(),
  iqamaExpiry: z.string().optional(),
  passportNumber: z.string().optional(),
  passportExpiry: z.string().optional(),
  salaryType: z.string().min(1),
  basicSalary: z.string().min(1, "Enter basic salary"),
  hourlyRate: z.string().min(1, "Enter hourly rate"),
  standardHours: z.string().min(1),
  weeklyDays: z.string().min(1),
  overtimePolicy: z.string().min(1),
});

type WorkerValues = z.infer<typeof workerSchema>;
type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  data: DemoData;
  companyId: string;
  worker?: Worker | null;
  onSave: (values: Record<string, string>) => void;
};

function SelectField({
  label,
  name,
  options,
  register,
  error,
}: {
  label: string;
  name: keyof WorkerValues;
  options: { value: string; label: string }[];
  register: ReturnType<typeof useForm<WorkerValues>>["register"];
  error?: string;
}) {
  return (
    <label className="form-field">
      <span>{label}</span>
      <select className="erp-input" {...register(name)}>
        <option value="">Select {label.toLowerCase()}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error && <small className="form-error">{error}</small>}
    </label>
  );
}

function TextField({
  label,
  name,
  type = "text",
  register,
  error,
  placeholder,
}: {
  label: string;
  name: keyof WorkerValues;
  type?: string;
  register: ReturnType<typeof useForm<WorkerValues>>["register"];
  error?: string;
  placeholder?: string;
}) {
  return (
    <label className="form-field">
      <span>{label}</span>
      <Input
        type={type}
        placeholder={placeholder}
        {...register(name)}
        aria-invalid={Boolean(error)}
      />
      {error && <small className="form-error">{error}</small>}
    </label>
  );
}

export function WorkerEditor({
  open,
  onOpenChange,
  data,
  companyId,
  worker,
  onSave,
}: Props) {
  const defaults: WorkerValues = {
    workerCode: worker?.workerCode ?? "",
    firstName: worker?.firstName ?? "",
    middleName: worker?.middleName ?? "",
    lastName: worker?.lastName ?? "",
    dateOfBirth: worker?.dateOfBirth ?? "",
    nationality: worker?.nationality ?? "Indian",
    mobile: worker?.mobile ?? "",
    email: worker?.email ?? "",
    address: worker?.address ?? "",
    workerType: worker?.workerType ?? "Manpower",
    employmentType: worker?.employmentType ?? "Full time",
    designationId: worker?.designationId ?? "",
    joiningDate: worker?.joiningDate ?? "2026-11-25",
    status: worker?.status ?? "Active",
    clientId: worker?.clientId ?? "",
    projectId: worker?.projectId ?? "",
    siteId: worker?.siteId ?? "",
    iqamaNumber: worker?.iqamaNumber ?? "",
    iqamaExpiry: worker?.iqamaExpiry ?? "",
    passportNumber: worker?.passportNumber ?? "",
    passportExpiry: worker?.passportExpiry ?? "",
    salaryType: worker?.salaryType ?? "Monthly",
    basicSalary: String(worker?.basicSalary ?? 2500),
    hourlyRate: String(worker?.hourlyRate ?? 15),
    standardHours: String(worker?.standardHours ?? 8),
    weeklyDays: String(worker?.weeklyDays ?? 6),
    overtimePolicy: worker?.overtimePolicy ?? "Standard OT × 1.5",
  };
  const form = useForm<WorkerValues>({
    resolver: zodResolver(workerSchema),
    defaultValues: defaults,
  });
  useEffect(() => {
    if (open) form.reset(defaults);
  }, [open, worker?.id]);
  const clients = data.clients.filter((x) => x.companyId === companyId);
  const projects = data.projects.filter((x) => x.companyId === companyId);
  const sites = data.sites.filter((x) => x.companyId === companyId);
  const errors = form.formState.errors;
  const submit = form.handleSubmit((values) => {
    onSave(values);
    onOpenChange(false);
    form.reset(defaults);
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="worker-dialog max-h-[92vh] overflow-y-auto sm:max-w-[760px]">
        <DialogHeader>
          <DialogTitle>
            {worker ? "Edit worker profile" : "Add worker"}
          </DialogTitle>
          <DialogDescription>
            Maintain employment, Saudi documentation and compensation details.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="flex flex-col gap-5">
          <section>
            <h3 className="form-section-title">Personal information</h3>
            <div className="form-grid">
              <TextField
                label="Worker ID"
                name="workerCode"
                register={form.register}
                placeholder="Assigned on save"
              />
              <TextField
                label="First name"
                name="firstName"
                register={form.register}
                error={errors.firstName?.message}
              />
              <TextField
                label="Middle name"
                name="middleName"
                register={form.register}
              />
              <TextField
                label="Last name"
                name="lastName"
                register={form.register}
                error={errors.lastName?.message}
              />
              <TextField
                label="Date of birth"
                name="dateOfBirth"
                type="date"
                register={form.register}
              />
              <SelectField
                label="Nationality"
                name="nationality"
                register={form.register}
                options={[
                  "Indian",
                  "Bangladeshi",
                  "Pakistani",
                  "Egyptian",
                  "Filipino",
                  "Nepalese",
                  "Saudi",
                  "Sri Lankan",
                ].map((x) => ({ value: x, label: x }))}
              />
              <TextField
                label="Mobile"
                name="mobile"
                register={form.register}
                error={errors.mobile?.message}
                placeholder="+966 5X XXX XXXX"
              />
              <TextField
                label="Email"
                name="email"
                type="email"
                register={form.register}
                error={errors.email?.message}
              />
              <TextField
                label="Address"
                name="address"
                register={form.register}
              />
            </div>
          </section>
          <section>
            <h3 className="form-section-title">Employment information</h3>
            <div className="form-grid">
              <SelectField
                label="Worker category"
                name="workerType"
                register={form.register}
                options={["Manpower", "Rental"].map((x) => ({
                  value: x,
                  label: x,
                }))}
              />
              <SelectField
                label="Designation"
                name="designationId"
                register={form.register}
                options={data.designations.map((x) => ({
                  value: x.id,
                  label: x.name,
                }))}
                error={errors.designationId?.message}
              />
              <TextField
                label="Joining date"
                name="joiningDate"
                type="date"
                register={form.register}
              />
              <SelectField
                label="Employment type"
                name="employmentType"
                register={form.register}
                options={["Full time", "Contract", "Temporary"].map((x) => ({
                  value: x,
                  label: x,
                }))}
              />
              <SelectField
                label="Status"
                name="status"
                register={form.register}
                options={["Active", "On Leave", "Inactive"].map((x) => ({
                  value: x,
                  label: x,
                }))}
              />
              <SelectField
                label="Client"
                name="clientId"
                register={form.register}
                options={clients.map((x) => ({ value: x.id, label: x.name }))}
              />
              <SelectField
                label="Project"
                name="projectId"
                register={form.register}
                options={projects.map((x) => ({ value: x.id, label: x.name }))}
              />
              <SelectField
                label="Site"
                name="siteId"
                register={form.register}
                options={sites.map((x) => ({ value: x.id, label: x.name }))}
              />
              <TextField
                label="Standard hours / day"
                name="standardHours"
                type="number"
                register={form.register}
              />
              <TextField
                label="Working days / week"
                name="weeklyDays"
                type="number"
                register={form.register}
              />
            </div>
          </section>
          <section>
            <h3 className="form-section-title">Saudi documentation</h3>
            <div className="form-grid">
              <TextField
                label="Iqama number"
                name="iqamaNumber"
                register={form.register}
              />
              <TextField
                label="Iqama expiry"
                name="iqamaExpiry"
                type="date"
                register={form.register}
              />
              <TextField
                label="Passport number"
                name="passportNumber"
                register={form.register}
              />
              <TextField
                label="Passport expiry"
                name="passportExpiry"
                type="date"
                register={form.register}
              />
            </div>
            <p className="form-hint">
              Document files can be attached from the Worker Documents
              workspace.
            </p>
          </section>
          <section>
            <h3 className="form-section-title">Compensation</h3>
            <div className="form-grid">
              <SelectField
                label="Salary type"
                name="salaryType"
                register={form.register}
                options={["Monthly", "Hourly"].map((x) => ({
                  value: x,
                  label: x,
                }))}
              />
              <TextField
                label="Basic salary (SAR)"
                name="basicSalary"
                type="number"
                register={form.register}
                error={errors.basicSalary?.message}
              />
              <TextField
                label="Hourly rate (SAR)"
                name="hourlyRate"
                type="number"
                register={form.register}
                error={errors.hourlyRate?.message}
              />
              <SelectField
                label="Overtime policy"
                name="overtimePolicy"
                register={form.register}
                options={[
                  "Standard OT × 1.5",
                  "Holiday OT × 2.0",
                  "No overtime",
                ].map((x) => ({ value: x, label: x }))}
              />
            </div>
          </section>
          <DialogFooter className="sticky bottom-[-1rem] mt-1">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit">
              {worker ? "Save changes" : "Create worker"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
