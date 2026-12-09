export type Company = {
  id: string;
  name: string;
  shortName: string;
  city: string;
  vat: string;
};
export type Designation = {
  id: string;
  code: string;
  name: string;
  description: string;
  status: string;
};
export type Worker = {
  id: string;
  companyId: string;
  workerCode: string;
  firstName: string;
  middleName: string;
  lastName: string;
  nationality: string;
  designationId: string;
  workerType: string;
  employmentType: string;
  status: string;
  clientId: string;
  projectId: string;
  siteId: string;
  joiningDate: string;
  dateOfBirth: string;
  mobile: string;
  email: string;
  address: string;
  iqamaNumber: string;
  iqamaExpiry: string;
  passportNumber: string;
  passportExpiry: string;
  salaryType: string;
  basicSalary: number;
  hourlyRate: number;
  standardHours: number;
  weeklyDays: number;
  overtimePolicy: string;
  currency: string;
};
export type Client = {
  id: string;
  companyId: string;
  code: string;
  name: string;
  vatNumber: string;
  contactPerson: string;
  phone: string;
  email: string;
  address: string;
  paymentTerms: string;
  status: string;
};
export type Project = {
  id: string;
  companyId: string;
  code: string;
  name: string;
  clientId: string;
  startDate: string;
  endDate: string;
  assignedWorkers: number;
  status: string;
  budget: number;
};
export type Site = {
  id: string;
  companyId: string;
  code: string;
  name: string;
  projectId: string;
  clientId: string;
  city: string;
  location: string;
  contactPerson: string;
  phone: string;
  status: string;
};
export type Vendor = {
  id: string;
  companyId: string;
  code: string;
  name: string;
  vatNumber: string;
  contactPerson: string;
  phone: string;
  email: string;
  address: string;
  paymentTerms: string;
  status: string;
};
export type Contract = {
  id: string;
  companyId: string;
  contractNo: string;
  name: string;
  clientId: string;
  projectId: string;
  startDate: string;
  endDate: string;
  paymentTerms: string;
  value: number;
  currency: string;
  status: string;
};
export type Assignment = {
  id: string;
  companyId: string;
  workerId: string;
  clientId: string;
  projectId: string;
  siteId: string;
  contractId: string;
  designationId: string;
  startDate: string;
  endDate: string;
  workerCost: number;
  billingRate: number;
  standardHours: number;
  overtimeRule: string;
  status: string;
};
export type Attendance = {
  id: string;
  companyId: string;
  workerId: string;
  clientId: string;
  projectId: string;
  siteId: string;
  date: string;
  status: string;
  regularHours: number;
  overtimeHours: number;
  notes: string;
};
export type Timesheet = {
  id: string;
  companyId: string;
  workerId: string;
  month: string;
  presentDays: number;
  absentDays: number;
  leaveDays: number;
  regularHours: number;
  overtimeHours: number;
  totalHours: number;
  status: string;
  submittedBy: string;
  comments: string;
};
export type PayrollLine = {
  id: string;
  companyId: string;
  workerId: string;
  month: string;
  basicSalary: number;
  daysWorked: number;
  overtimeHours: number;
  overtimeAmount: number;
  allowances: number;
  deductions: number;
  advanceDeduction: number;
  grossSalary: number;
  netSalary: number;
  paymentStatus: string;
};
export type Advance = {
  id: string;
  companyId: string;
  workerId: string;
  date: string;
  amount: number;
  purpose: string;
  deductionMethod: string;
  installmentAmount: number;
  startMonth: string;
  remainingBalance: number;
  status: string;
};
export type PayrollComponent = {
  id: string;
  companyId: string;
  name: string;
  type: string;
  amount: number;
  recurring: boolean;
  workerId: string;
  effectiveFrom: string;
  effectiveTo: string;
  status: string;
};
export type Quotation = {
  id: string;
  companyId: string;
  quoteNo: string;
  clientId: string;
  projectId: string;
  date: string;
  validUntil: string;
  subtotal: number;
  discount: number;
  vat: number;
  total: number;
  status: string;
  revision: number;
};
export type PurchaseOrder = {
  id: string;
  companyId: string;
  poNo: string;
  clientId: string;
  projectId: string;
  siteId: string;
  date: string;
  validUntil: string;
  type: string;
  value: number;
  invoiced: number;
  status: string;
};
export type DeliveryNote = {
  id: string;
  companyId: string;
  noteNo: string;
  clientId: string;
  projectId: string;
  siteId: string;
  date: string;
  items: string;
  quantity: number;
  receiver: string;
  status: string;
};
export type Invoice = {
  id: string;
  companyId: string;
  invoiceNo: string;
  clientId: string;
  projectId: string;
  poId: string;
  date: string;
  dueDate: string;
  subtotal: number;
  discount: number;
  vat: number;
  total: number;
  paid: number;
  credited: number;
  status: string;
};
export type Receipt = {
  id: string;
  companyId: string;
  receiptNo: string;
  clientId: string;
  invoiceId: string;
  date: string;
  method: string;
  reference: string;
  amount: number;
  status: string;
};
export type CreditNote = {
  id: string;
  companyId: string;
  creditNo: string;
  clientId: string;
  invoiceId: string;
  date: string;
  reason: string;
  amount: number;
  status: string;
};
export type Expense = {
  id: string;
  companyId: string;
  expenseNo: string;
  category: string;
  date: string;
  description: string;
  clientId: string;
  projectId: string;
  amount: number;
  tax: number;
  paidBy: string;
  companyShare: number;
  status: string;
};
export type VendorBill = {
  id: string;
  companyId: string;
  billNo: string;
  vendorId: string;
  vendorInvoiceNo: string;
  date: string;
  dueDate: string;
  description: string;
  total: number;
  paid: number;
  status: string;
};
export type VendorPayment = {
  id: string;
  companyId: string;
  paymentNo: string;
  vendorId: string;
  billId: string;
  date: string;
  method: string;
  reference: string;
  amount: number;
  status: string;
};
export type NotificationItem = {
  id: string;
  companyId: string;
  title: string;
  description: string;
  type: string;
  date: string;
  read: boolean;
  href: string;
};
export type AuditLog = {
  id: string;
  companyId: string;
  date: string;
  user: string;
  action: string;
  module: string;
  record: string;
  ip: string;
  details: string;
};
export type DemoData = {
  companies: Company[];
  designations: Designation[];
  workers: Worker[];
  clients: Client[];
  projects: Project[];
  sites: Site[];
  vendors: Vendor[];
  contracts: Contract[];
  assignments: Assignment[];
  attendance: Attendance[];
  timesheets: Timesheet[];
  payroll: PayrollLine[];
  advances: Advance[];
  components: PayrollComponent[];
  quotations: Quotation[];
  purchaseOrders: PurchaseOrder[];
  deliveryNotes: DeliveryNote[];
  invoices: Invoice[];
  receipts: Receipt[];
  creditNotes: CreditNote[];
  expenses: Expense[];
  vendorBills: VendorBill[];
  vendorPayments: VendorPayment[];
  notifications: NotificationItem[];
  auditLogs: AuditLog[];
};

export const companies: Company[] = [
  {
    id: "co-01",
    name: "Nizam Integrated Services",
    shortName: "Nizam",
    city: "Riyadh",
    vat: "310245678900003",
  },
  {
    id: "co-02",
    name: "Afaq Workforce Solutions",
    shortName: "Afaq",
    city: "Jeddah",
    vat: "310987654300003",
  },
  {
    id: "co-03",
    name: "Rimal Contracting & Rental",
    shortName: "Rimal",
    city: "Dammam",
    vat: "311234567800003",
  },
];

export const designations: Designation[] = [
  ["DES-001", "General Laborer", "Site operations and material handling"],
  ["DES-002", "Mason", "Blockwork, plaster and finishing"],
  ["DES-003", "Carpenter", "Formwork and joinery"],
  ["DES-004", "Steel Fixer", "Rebar installation and tying"],
  ["DES-005", "Electrician", "LV electrical installation"],
  ["DES-006", "Plumber", "Water and drainage systems"],
  ["DES-007", "HVAC Technician", "HVAC installation and maintenance"],
  ["DES-008", "Welder", "Certified structural welding"],
  ["DES-009", "Rigger", "Lifting and rigging operations"],
  ["DES-010", "Forklift Operator", "Material movement and handling"],
  [
    "DES-011",
    "Heavy Equipment Operator",
    "Plant and heavy equipment operation",
  ],
  ["DES-012", "Driver", "Transport and logistics"],
  ["DES-013", "Scaffolder", "Scaffold erection and dismantling"],
  ["DES-014", "Safety Officer", "HSE compliance and site audits"],
  ["DES-015", "Site Supervisor", "Crew and work-package supervision"],
  ["DES-016", "Storekeeper", "Inventory and material control"],
  ["DES-017", "Surveyor", "Setting out and site measurement"],
  ["DES-018", "Cleaner", "Facilities and site cleaning"],
].map(([code, name, description], i) => ({
  id: `des-${String(i + 1).padStart(2, "0")}`,
  code,
  name,
  description,
  status: "Active",
}));

const firstNames = [
  "Arjun",
  "Mohammed",
  "Ravi",
  "Hassan",
  "Sajid",
  "Faisal",
  "Ibrahim",
  "Khalid",
  "Naveen",
  "Salman",
  "Amit",
  "Yousef",
  "Omar",
  "Imran",
  "Rakesh",
  "Bilal",
  "Mansoor",
  "Suresh",
  "Tariq",
  "Jamal",
  "Anil",
  "Ahmed",
  "Zubair",
  "Farhan",
  "Nasser",
  "Prakash",
  "Waleed",
  "Sami",
  "Mahesh",
  "Abdulrahman",
];
const lastNames = [
  "Kumar",
  "Al-Harbi",
  "Singh",
  "Hassan",
  "Patel",
  "Al-Qahtani",
  "Sharma",
  "Rahman",
  "Das",
  "Al-Mutairi",
  "Khan",
  "Al-Dosari",
  "Reddy",
  "Farooq",
  "Al-Shehri",
  "Joseph",
  "Ali",
  "Al-Otaibi",
  "Nair",
  "Ibrahim",
];
const nationalities = [
  "Indian",
  "Bangladeshi",
  "Pakistani",
  "Egyptian",
  "Filipino",
  "Nepalese",
  "Saudi",
  "Sri Lankan",
];
const cities = ["Riyadh", "Jeddah", "Dammam", "Jubail", "Al Khobar", "Makkah"];
const clientNames = [
  "Al Noor Infrastructure Co.",
  "Gulf Horizon Construction",
  "Riyadh Metro Works JV",
  "Red Sea Developments",
  "Eastern Province Utilities",
  "Najd Industrial Services",
  "Madar Facilities Management",
  "Safa Commercial Projects",
  "Desert Line Contracting",
  "Jeddah Port Logistics",
  "Amanah Civil Works",
  "Tamkeen Energy Projects",
  "Rawasi Development Group",
  "Al Waha Operations",
];
const projectNames = [
  "North Ring Road Expansion",
  "King Salman Park Phase II",
  "Jeddah Central Utilities",
  "Dammam Logistics Hub",
  "NEOM Support Facilities",
  "Riyadh Water Network Upgrade",
  "Jubail Industrial Maintenance",
  "Red Sea Coastal Works",
  "Airport Terminal Services",
  "South Riyadh Housing",
  "Eastern Province Substations",
  "Corniche Public Realm",
  "Diriyah Heritage Restoration",
  "Haradh Pipeline Package",
  "Makkah Transit Support",
  "King Abdullah Port Phase III",
  "Qiddiya Site Enabling",
  "Al Khobar Business District",
  "Yanbu Desalination Upgrade",
  "Riyadh Schools Modernization",
  "Tabuk Roads Maintenance",
];
const vendorNames = [
  "Al Safa Industrial Supply",
  "Madar Safety Equipment",
  "Gulf Transport Services",
  "Al Ruwad Technical Trading",
  "Eastern Tools & Plant",
  "Sama Facility Support",
  "Bunyan Building Materials",
  "Wadi Logistics Co.",
  "Modern Manpower Resources",
  "Al Jazeera Workwear",
  "Nour Electrical Trading",
  "Sama Accommodation Services",
  "Riyadh Equipment Rental",
  "Afaq Medical Services",
  "Khaleej Fuel & Lubricants",
  "Atlas Scaffolding Supply",
];
const money = (n: number) => Math.round(n * 100) / 100;
const dateAt = (month: number, day: number, year = 2026) =>
  `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
const pick = <T>(items: T[], index: number) =>
  items[((index % items.length) + items.length) % items.length];

export function buildDemoData(): DemoData {
  const clients: Client[] = Array.from({ length: 15 }, (_, i) => {
    const co = companies[i % 3];
    return {
      id: `cli-${String(i + 1).padStart(3, "0")}`,
      companyId: co.id,
      code: `CL-${String(i + 1).padStart(3, "0")}`,
      name: clientNames[i % clientNames.length],
      vatNumber: `310${String(1234567 + i * 12345).padStart(7, "0")}00003`,
      contactPerson: pick(
        [
          "Abdullah Al-Rashid",
          "Maha Al-Qahtani",
          "Fahad Al-Salem",
          "Noura Al-Mutairi",
          "Khalid Al-Harbi",
        ],
        i,
      ),
      phone: `+966 5${String(10000000 + i * 41537).slice(0, 8)}`,
      email: `procurement${i + 1}@${["alnoor", "gulfhorizon", "madar", "rawasi", "amanah"][i % 5]}.sa`,
      address: `${pick(cities, i)} Business District`,
      paymentTerms: `${30 + (i % 3) * 15} days`,
      status: i === 14 ? "Inactive" : "Active",
    };
  });
  const projects: Project[] = Array.from({ length: 21 }, (_, i) => {
    const companyId = companies[i % 3].id;
    const coClients = clients.filter((x) => x.companyId === companyId);
    const client = pick(coClients, Math.floor(i / 3));
    return {
      id: `prj-${String(i + 1).padStart(3, "0")}`,
      companyId,
      code: `PRJ-${String(2400 + i).slice(-4)}`,
      name: projectNames[i],
      clientId: client.id,
      startDate: dateAt(1 + (i % 4), 5 + (i % 17)),
      endDate: dateAt(2 + (i % 10), 15 + (i % 12), i % 4 === 0 ? 2027 : 2026),
      assignedWorkers: 11 + ((i * 7) % 44),
      status: i % 9 === 0 ? "On Hold" : i % 11 === 0 ? "Completed" : "Active",
      budget: 420000 + i * 137500,
    };
  });
  const sites: Site[] = Array.from({ length: 36 }, (_, i) => {
    const companyId = companies[i % 3].id;
    const coProjects = projects.filter((x) => x.companyId === companyId);
    const project = pick(coProjects, Math.floor(i / 3));
    return {
      id: `site-${String(i + 1).padStart(3, "0")}`,
      companyId,
      code: `ST-${String(800 + i)}`,
      name: `${pick(["North", "South", "West", "Central", "Phase 2", "Service"], i)} ${pick(["Gate", "Site", "Compound", "Zone", "Package"], i + 2)}`,
      projectId: project.id,
      clientId: project.clientId,
      city: pick(cities, i),
      location: `${pick(cities, i)} Industrial Area`,
      contactPerson: pick(
        ["Ahmed Al-Dossary", "Saeed Khan", "Khalid Nasser", "Ramesh Patel"],
        i,
      ),
      phone: `+966 5${String(40102000 + i * 29411).slice(0, 8)}`,
      status: i % 10 === 0 ? "Inactive" : "Active",
    };
  });
  const workers: Worker[] = Array.from({ length: 60 }, (_, i) => {
    const company = companies[i % 3];
    const groupIndex = Math.floor(i / 3);
    const coClients = clients.filter((x) => x.companyId === company.id);
    const client = pick(coClients, groupIndex % coClients.length);
    const coProjects = projects.filter(
      (x) => x.companyId === company.id && x.clientId === client.id,
    );
    const project = pick(
      coProjects.length
        ? coProjects
        : projects.filter((x) => x.companyId === company.id),
      groupIndex,
    );
    const coSites = sites.filter(
      (x) => x.companyId === company.id && x.projectId === project.id,
    );
    const designation = pick(designations, i * 7 + 3);
    const firstName = pick(firstNames, i * 7 + 5);
    const lastName = pick(lastNames, i * 3 + 1);
    return {
      id: `wrk-${String(i + 1).padStart(3, "0")}`,
      companyId: company.id,
      workerCode: `WRK-${String(10240 + i)}`,
      firstName,
      middleName: i % 4 === 0 ? pick(["Raj", "Abdul", "M.", "Kumar"], i) : "",
      lastName,
      nationality: pick(nationalities, i * 5),
      designationId: designation.id,
      workerType: i % 5 === 0 ? "Rental" : "Manpower",
      employmentType: i % 7 === 0 ? "Contract" : "Full time",
      status: i % 17 === 0 ? "On Leave" : i % 19 === 0 ? "Inactive" : "Active",
      clientId: client.id,
      projectId: project.id,
      siteId: coSites.length ? pick(coSites, groupIndex).id : "",
      joiningDate: dateAt(1 + (i % 12), 1 + ((i * 3) % 27), 2022 + (i % 5)),
      dateOfBirth: dateAt(1 + (i % 12), 3 + ((i * 2) % 25), 1984 + (i % 14)),
      mobile: `+966 5${String(30000000 + i * 43129).slice(0, 8)}`,
      email: `${firstName.toLowerCase()}.${lastName.toLowerCase().replaceAll(" ", "")}@workers.example.sa`,
      address: `${pick(cities, i)} Staff Housing`,
      iqamaNumber: `2${String(450000000 + i * 134927)}`,
      iqamaExpiry: dateAt(
        11 + (i % 2),
        5 + ((i * 7) % 23),
        i % 8 === 0 ? 2026 : 2027,
      ),
      passportNumber: `P${String(7612040 + i * 321)}`,
      passportExpiry: dateAt(3 + (i % 9), 10 + ((i * 5) % 17), 2027 + (i % 2)),
      salaryType: i % 5 === 0 ? "Hourly" : "Monthly",
      basicSalary: 1800 + (i % 9) * 250,
      hourlyRate: 12 + (i % 7) * 2,
      standardHours: 8,
      weeklyDays: 6,
      overtimePolicy: "Standard OT × 1.5",
      currency: "SAR",
    };
  });
  const vendors: Vendor[] = Array.from({ length: 18 }, (_, i) => ({
    id: `ven-${String(i + 1).padStart(3, "0")}`,
    companyId: companies[i % 3].id,
    code: `VN-${String(701 + i)}`,
    name: vendorNames[i % vendorNames.length],
    vatNumber: `310${String(5173000 + i * 1763)}00003`,
    contactPerson: pick(
      ["Yasir Abdullah", "Lina Salem", "Sultan Al-Qahtani", "Ravi Menon"],
      i,
    ),
    phone: `+966 1${String(43012000 + i * 481).slice(0, 7)}`,
    email: `accounts${i + 1}@vendor${i + 1}.sa`,
    address: `${pick(cities, i)} Logistics Park`,
    paymentTerms: `${30 + (i % 2) * 30} days`,
    status: i % 13 === 0 ? "Inactive" : "Active",
  }));
  const contracts: Contract[] = projects.map((project, i) => ({
    id: `con-${String(i + 1).padStart(3, "0")}`,
    companyId: project.companyId,
    contractNo: `CTR-26-${String(301 + i)}`,
    name: `${pick(clients, Number(project.clientId.slice(-3)) - 1).name.split(" ")[0]} Workforce Agreement`,
    clientId: project.clientId,
    projectId: project.id,
    startDate: project.startDate,
    endDate:
      i % 6 === 0
        ? dateAt(12, 10 + (i % 17), 2026)
        : dateAt(3 + (i % 9), 20, 2027),
    paymentTerms: "45 days",
    value: 650000 + i * 84200,
    currency: "SAR",
    status: i % 6 === 0 ? "Expiring soon" : "Active",
  }));
  const assignments: Assignment[] = workers.slice(0, 48).map((worker, i) => ({
    id: `asn-${String(i + 1).padStart(3, "0")}`,
    companyId: worker.companyId,
    workerId: worker.id,
    clientId: worker.clientId,
    projectId: worker.projectId,
    siteId: worker.siteId,
    contractId:
      contracts.find((x) => x.projectId === worker.projectId)?.id ??
      contracts[0].id,
    designationId: worker.designationId,
    startDate: dateAt(1 + (i % 10), 1 + ((i * 2) % 25), 2025 + (i % 2)),
    endDate:
      i % 8 === 0 ? dateAt(12, 10 + (i % 15), 2026) : dateAt(12, 31, 2027),
    workerCost: 12 + (i % 7) * 2,
    billingRate: 22 + (i % 8) * 3,
    standardHours: 8,
    overtimeRule: "1.5× after 8 hours",
    status: i % 14 === 0 ? "Completed" : "Active",
  }));
  const attendance: Attendance[] = [];
  const monthDays = [
    { month: 9, days: 30 },
    { month: 10, days: 31 },
    { month: 11, days: 25 },
  ];
  monthDays.forEach(({ month, days }) => {
    for (let day = 1; day <= days; day += 1) {
      workers.forEach((worker, i) => {
        if ((day + i) % 17 === 0) return;
        const code = (day * 5 + i * 3 + month) % 37;
        const status =
          code === 0
            ? "Leave"
            : code === 1
              ? "Absent"
              : code === 2
                ? "Week Off"
                : code === 3
                  ? "Holiday"
                  : "Present";
        attendance.push({
          id: `att-${month}-${day}-${worker.id}`,
          companyId: worker.companyId,
          workerId: worker.id,
          clientId: worker.clientId,
          projectId: worker.projectId,
          siteId: worker.siteId,
          date: dateAt(month, day),
          status,
          regularHours: status === "Present" ? 8 : status === "Holiday" ? 0 : 0,
          overtimeHours: status === "Present" && code % 4 === 0 ? 2 : 0,
          notes: "",
        });
      });
    }
  });
  const timesheets: Timesheet[] = [];
  const payroll: PayrollLine[] = [];
  workers.forEach((worker, wi) =>
    ["2026-09", "2026-10", "2026-11"].forEach((month, mi) => {
      const presentDays = 21 + ((wi + mi * 3) % 6);
      const overtimeHours = 3 + ((wi * 2 + mi) % 19);
      const regularHours = presentDays * worker.standardHours;
      timesheets.push({
        id: `ts-${month}-${worker.id}`,
        companyId: worker.companyId,
        workerId: worker.id,
        month,
        presentDays,
        absentDays: 1 + (wi % 3),
        leaveDays: wi % 4 === 0 ? 1 : 0,
        regularHours,
        overtimeHours,
        totalHours: regularHours + overtimeHours,
        status:
          mi === 2 && wi % 8 === 0
            ? "Pending approval"
            : mi === 2 && wi % 8 === 1
              ? "Draft"
              : "Approved",
        submittedBy: "Site Supervisor",
        comments: "",
      });
      const overtimeAmount = money(overtimeHours * worker.hourlyRate * 1.5);
      const allowances = 250 + (wi % 4) * 100;
      const deductions = wi % 6 === 0 ? 75 : 0;
      const advanceDeduction = wi % 7 === 0 ? 200 : 0;
      const basicSalary = worker.basicSalary;
      payroll.push({
        id: `pay-${month}-${worker.id}`,
        companyId: worker.companyId,
        workerId: worker.id,
        month,
        basicSalary,
        daysWorked: presentDays,
        overtimeHours,
        overtimeAmount,
        allowances,
        deductions,
        advanceDeduction,
        grossSalary: basicSalary + overtimeAmount + allowances,
        netSalary:
          basicSalary +
          overtimeAmount +
          allowances -
          deductions -
          advanceDeduction,
        paymentStatus: mi < 2 ? "Paid" : wi % 4 === 0 ? "Processing" : "Ready",
      });
    }),
  );
  const advances: Advance[] = Array.from({ length: 26 }, (_, i) => {
    const worker = workers[(i * 2) % workers.length];
    const amount = 500 + (i % 8) * 250;
    return {
      id: `adv-${String(i + 1).padStart(3, "0")}`,
      companyId: worker.companyId,
      workerId: worker.id,
      date: dateAt(5 + (i % 7), 2 + ((i * 3) % 25)),
      amount,
      purpose: pick(
        [
          "Emergency travel",
          "Family support",
          "Medical expense",
          "Personal advance",
          "Education costs",
        ],
        i,
      ),
      deductionMethod: "Monthly installment",
      installmentAmount: Math.min(250, amount),
      startMonth: "2026-11",
      remainingBalance: money(amount - (i % 3 === 0 ? 250 : 0)),
      status: i % 6 === 0 ? "Settled" : "Active",
    };
  });
  const components: PayrollComponent[] = [
    "Food allowance",
    "Accommodation allowance",
    "Transport allowance",
    "Medical allowance",
    "Absence deduction",
    "Site bonus",
    "Uniform deduction",
    "Communication allowance",
  ].map((name, i) => ({
    id: `cmp-${String(i + 1).padStart(3, "0")}`,
    companyId: companies[i % 3].id,
    name,
    type: i === 4 || i === 6 ? "Deduction" : "Allowance",
    amount: 100 + i * 50,
    recurring: i % 3 !== 0,
    workerId: i % 2 === 0 ? workers[i * 2].id : "All workers",
    effectiveFrom: "2026-01-01",
    effectiveTo: "2026-12-31",
    status: "Active",
  }));
  const quotations: Quotation[] = Array.from({ length: 24 }, (_, i) => {
    const companyId = companies[i % 3].id;
    const coClients = clients.filter((x) => x.companyId === companyId);
    const client = pick(coClients, i);
    const project = pick(
      projects.filter(
        (x) => x.companyId === companyId && x.clientId === client.id,
      ),
      i,
    );
    const subtotal = 42000 + i * 6150;
    const discount = i % 5 === 0 ? 1200 : 0;
    const vat = money((subtotal - discount) * 0.15);
    return {
      id: `quo-${String(i + 1).padStart(3, "0")}`,
      companyId,
      quoteNo: `QT-26-${String(451 + i)}`,
      clientId: client.id,
      projectId: project?.id ?? projects[0].id,
      date: dateAt(5 + (i % 6), 2 + ((i * 2) % 25)),
      validUntil: dateAt(6 + (i % 6), 15),
      subtotal,
      discount,
      vat,
      total: subtotal - discount + vat,
      status: ["Sent", "Accepted", "Draft", "Expired"][i % 4],
      revision: 1 + (i % 3),
    };
  });
  const purchaseOrders: PurchaseOrder[] = Array.from({ length: 24 }, (_, i) => {
    const companyId = companies[i % 3].id;
    const project = projects.filter((x) => x.companyId === companyId)[i % 7];
    const site =
      sites.find((x) => x.projectId === project.id) ??
      sites.find((x) => x.companyId === companyId)!;
    return {
      id: `po-${String(i + 1).padStart(3, "0")}`,
      companyId,
      poNo: `PO-${companyId.slice(-2)}-26-${String(2201 + i)}`,
      clientId: project.clientId,
      projectId: project.id,
      siteId: site.id,
      date: dateAt(3 + (i % 7), 4 + (i % 20)),
      validUntil: dateAt(12, 31, 2026),
      type: i % 3 === 0 ? "Fixed value" : "Rate based",
      value: 180000 + i * 25500,
      invoiced:
        i % 4 === 0 ? 100000 + i * 3200 : i % 3 === 0 ? 35000 + i * 2500 : 0,
      status: i % 10 === 0 ? "Expired" : "Active",
    };
  });
  const invoices: Invoice[] = Array.from({ length: 36 }, (_, i) => {
    const companyId = companies[i % 3].id;
    const po = purchaseOrders.filter((x) => x.companyId === companyId)[i % 8];
    const subtotal = 38500 + i * 7230;
    const discount = i % 6 === 0 ? 950 : 0;
    const vat = money((subtotal - discount) * 0.15);
    const total = money(subtotal - discount + vat);
    const paid = i % 5 === 0 ? total : i % 4 === 0 ? money(total * 0.42) : 0;
    const month = 7 + (i % 5);
    return {
      id: `inv-${String(i + 1).padStart(3, "0")}`,
      companyId,
      invoiceNo: `INV-26-${String(1001 + i)}`,
      clientId: po.clientId,
      projectId: po.projectId,
      poId: po.id,
      date: dateAt(month, 4 + ((i * 3) % 22)),
      dueDate: dateAt(month === 12 ? 12 : month + 1, 15),
      subtotal,
      discount,
      vat,
      total,
      paid,
      credited: 0,
      status:
        paid >= total
          ? "Paid"
          : paid > 0
            ? "Partially paid"
            : i % 6 === 0
              ? "Overdue"
              : "Issued",
    };
  });
  const receipts: Receipt[] = invoices
    .filter((x) => x.paid > 0)
    .map((invoice, i) => ({
      id: `rcp-${String(i + 1).padStart(3, "0")}`,
      companyId: invoice.companyId,
      receiptNo: `RCT-26-${String(601 + i)}`,
      clientId: invoice.clientId,
      invoiceId: invoice.id,
      date: dateAt(8 + (i % 4), 12 + (i % 14)),
      method: pick(["Bank transfer", "Cheque", "Card", "Cash"], i),
      reference: `BNK-${String(824031 + i * 1703)}`,
      amount: invoice.paid,
      status: "Allocated",
    }));
  const creditNotes: CreditNote[] = Array.from({ length: 8 }, (_, i) => {
    const invoice = invoices[i * 3];
    return {
      id: `crn-${String(i + 1).padStart(3, "0")}`,
      companyId: invoice.companyId,
      creditNo: `CN-26-${String(101 + i)}`,
      clientId: invoice.clientId,
      invoiceId: invoice.id,
      date: dateAt(9 + (i % 3), 12 + i),
      reason: pick(
        [
          "Service adjustment",
          "Rate correction",
          "Credit for downtime",
          "Scope reduction",
        ],
        i,
      ),
      amount: 1200 + i * 375,
      status: i % 4 === 0 ? "Draft" : "Issued",
    };
  });
  const deliveryNotes: DeliveryNote[] = Array.from({ length: 16 }, (_, i) => {
    const po = purchaseOrders[i];
    return {
      id: `dn-${String(i + 1).padStart(3, "0")}`,
      companyId: po.companyId,
      noteNo: `DN-26-${String(310 + i)}`,
      clientId: po.clientId,
      projectId: po.projectId,
      siteId: po.siteId,
      date: dateAt(8 + (i % 3), 5 + i),
      items: pick(
        [
          "General labor crew",
          "Mobile crane - 50T",
          "Site generators",
          "Scaffolding package",
          "Electrical installation team",
        ],
        i,
      ),
      quantity: 4 + (i % 16),
      receiver: pick(
        ["Site Engineer", "Materials Controller", "Project Supervisor"],
        i,
      ),
      status: i % 5 === 0 ? "Pending signature" : "Received",
    };
  });
  const expenses: Expense[] = Array.from({ length: 32 }, (_, i) => {
    const companyId = companies[i % 3].id;
    const client = pick(
      clients.filter((x) => x.companyId === companyId),
      i,
    );
    const project = pick(
      projects.filter(
        (x) => x.companyId === companyId && x.clientId === client.id,
      ),
      i,
    );
    const amount = 950 + i * 177.5;
    return {
      id: `exp-${String(i + 1).padStart(3, "0")}`,
      companyId,
      expenseNo: `EX-26-${String(801 + i)}`,
      category: pick(
        [
          "Accommodation",
          "Fuel & transport",
          "Site supplies",
          "Medical",
          "Travel",
          "Equipment maintenance",
          "Utilities",
        ],
        i,
      ),
      date: dateAt(8 + (i % 4), 3 + i),
      description: pick(
        [
          "Monthly workforce housing",
          "Diesel and fleet refuel",
          "Site consumables",
          "Medical check and clinic",
          "Equipment service call",
        ],
        i,
      ),
      clientId: client.id,
      projectId: project?.id ?? "",
      amount,
      tax: money(amount * 0.15),
      paidBy: i % 4 === 0 ? "Coordinator" : "Company",
      companyShare: i % 4 === 0 ? 70 : 100,
      status: i % 7 === 0 ? "Pending approval" : "Approved",
    };
  });
  const vendorBills: VendorBill[] = Array.from({ length: 24 }, (_, i) => {
    const companyId = companies[i % 3].id;
    const vendor = pick(
      vendors.filter((x) => x.companyId === companyId),
      i,
    );
    const total = 6400 + i * 940;
    const paid = i % 4 === 0 ? total : i % 5 === 0 ? total * 0.5 : 0;
    return {
      id: `vb-${String(i + 1).padStart(3, "0")}`,
      companyId,
      billNo: `VB-26-${String(401 + i)}`,
      vendorId: vendor.id,
      vendorInvoiceNo: `SI-${String(71000 + i * 23)}`,
      date: dateAt(8 + (i % 4), 3 + i),
      dueDate: dateAt(9 + (i % 3), 15 + (i % 10)),
      description: pick(
        [
          "PPE and safety stock",
          "Equipment maintenance",
          "Worker accommodation",
          "Fuel supply",
          "Site material delivery",
        ],
        i,
      ),
      total,
      paid,
      status:
        paid >= total
          ? "Paid"
          : paid > 0
            ? "Partially paid"
            : i % 6 === 0
              ? "Overdue"
              : "Unpaid",
    };
  });
  const vendorPayments: VendorPayment[] = vendorBills
    .filter((x) => x.paid > 0)
    .map((bill, i) => ({
      id: `vp-${String(i + 1).padStart(3, "0")}`,
      companyId: bill.companyId,
      paymentNo: `VP-26-${String(501 + i)}`,
      vendorId: bill.vendorId,
      billId: bill.id,
      date: dateAt(9 + (i % 3), 16 + (i % 11)),
      method: i % 2 === 0 ? "Bank transfer" : "Cheque",
      reference: `TRF-${String(640015 + i * 146)}`,
      amount: bill.paid,
      status: "Allocated",
    }));
  const notifications: NotificationItem[] = [
    {
      id: "ntf-001",
      companyId: "co-01",
      title: "Iqama expiry approaching",
      description:
        "8 workers have Iqama documents expiring in the next 30 days.",
      type: "Documents",
      date: "2026-11-25T08:30:00",
      read: false,
      href: "worker-documents",
    },
    {
      id: "ntf-002",
      companyId: "co-01",
      title: "Timesheet approval required",
      description:
        "November timesheets are ready for review across 4 active projects.",
      type: "Approval",
      date: "2026-11-25T07:40:00",
      read: false,
      href: "timesheets",
    },
    {
      id: "ntf-003",
      companyId: "co-01",
      title: "Invoice is overdue",
      description:
        "INV-26-1018 from Gulf Horizon Construction is 12 days overdue.",
      type: "Finance",
      date: "2026-11-24T15:20:00",
      read: false,
      href: "invoices",
    },
    {
      id: "ntf-004",
      companyId: "co-01",
      title: "Contract renewal due",
      description: "CTR-26-307 expires on 10 December 2026.",
      type: "Contracts",
      date: "2026-11-24T09:10:00",
      read: true,
      href: "contracts",
    },
    {
      id: "ntf-005",
      companyId: "co-01",
      title: "Payroll batch prepared",
      description: "Payroll for November is ready for finance review.",
      type: "Payroll",
      date: "2026-11-23T11:00:00",
      read: true,
      href: "payroll",
    },
    {
      id: "ntf-006",
      companyId: "co-01",
      title: "Passport document expired",
      description: "One worker passport requires immediate renewal follow-up.",
      type: "Documents",
      date: "2026-11-22T12:15:00",
      read: false,
      href: "worker-documents",
    },
    {
      id: "ntf-007",
      companyId: "co-01",
      title: "Vendor payment due soon",
      description: "Al Safa Industrial Supply bill VB-26-407 is due in 5 days.",
      type: "Finance",
      date: "2026-11-21T10:05:00",
      read: true,
      href: "vendor-bills",
    },
  ];
  const auditLogs: AuditLog[] = Array.from({ length: 48 }, (_, i) => ({
    id: `log-${String(i + 1).padStart(3, "0")}`,
    companyId: companies[i % 3].id,
    date: `2026-11-${String(25 - (i % 23)).padStart(2, "0")}T${String(8 + (i % 10)).padStart(2, "0")}:${String((i * 7) % 60).padStart(2, "0")}:00`,
    user: pick(
      [
        "Nadia Al-Salem",
        "Omar Farooq",
        "Faisal Khan",
        "Maha Al-Qahtani",
        "System",
      ],
      i,
    ),
    action: pick(
      [
        "Created",
        "Updated",
        "Approved",
        "Exported",
        "Payment recorded",
        "Status changed",
      ],
      i,
    ),
    module: pick(
      [
        "Workers",
        "Timesheets",
        "Invoices",
        "Payroll",
        "Projects",
        "Expenses",
        "Assignments",
      ],
      i,
    ),
    record: pick(
      [
        "WRK-10248",
        "INV-26-1018",
        "November timesheet",
        "PRJ-2406",
        "EX-26-823",
      ],
      i,
    ),
    ip: `10.14.${(i % 20) + 1}.${((i * 13) % 240) + 10}`,
    details: pick(
      [
        "Updated employment details",
        "Reviewed and approved the submitted record",
        "Changed due date and payment terms",
        "Exported filtered report to CSV",
        "Updated the assignment status",
      ],
      i,
    ),
  }));
  return {
    companies,
    designations,
    workers,
    clients,
    projects,
    sites,
    vendors,
    contracts,
    assignments,
    attendance,
    timesheets,
    payroll,
    advances,
    components,
    quotations,
    purchaseOrders,
    deliveryNotes,
    invoices,
    receipts,
    creditNotes,
    expenses,
    vendorBills,
    vendorPayments,
    notifications,
    auditLogs,
  };
}

export const formatSAR = (amount: number) =>
  new Intl.NumberFormat("en-SA", {
    style: "currency",
    currency: "SAR",
    maximumFractionDigits: 0,
  }).format(amount);
export const formatNumber = (amount: number) =>
  new Intl.NumberFormat("en-SA").format(amount);
export const formatDate = (value: string) =>
  value
    ? new Intl.DateTimeFormat("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }).format(new Date(`${value.slice(0, 10)}T12:00:00`))
    : "—";
export const getWorkerName = (worker: Worker) =>
  `${worker.firstName} ${worker.lastName}`;
export const getDesignationName = (id: string, list: Designation[]) =>
  list.find((x) => x.id === id)?.name ?? "—";
