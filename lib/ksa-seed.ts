/**
 * Fictional Saudi demo data. Generated deterministically so screenshots, reports
 * and dashboards stay consistent between reloads. All companies, people,
 * documents, bank details and TRNs are invented.
 */
import {
  documentTotals,
  type Advance,
  type Assignment,
  type Attendance,
  type AuditLog,
  type Client,
  type Company,
  type CompanySettings,
  type Contract,
  type CreditNote,
  type DeliveryNote,
  type DemoData,
  type Designation,
  type DocumentLine,
  type DocumentType,
  type Expense,
  type Invoice,
  type NotificationItem,
  type NumberingSeries,
  type PayrollComponent,
  type PayrollLine,
  type Project,
  type PurchaseOrder,
  type Quotation,
  type Receipt,
  type Role,
  type Site,
  type Timesheet,
  type User,
  type Vendor,
  type VendorBill,
  type VendorPayment,
  type Worker,
  type WorkerDocument,
} from "@/lib/ksa-data";

const round2 = (value: number) => Math.round(value * 100) / 100;
const seq = (index: number, pad = 3) => String(index).padStart(pad, "0");
const date = (year: number, month: number, day: number) =>
  `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
const daysInMonth = (year: number, month: number) =>
  new Date(year, month, 0).getDate();

const firstNames = [
  "Arjun", "Rakesh", "Muhammad", "Imran", "Santosh", "Bilal", "Prakash", "Naveed",
  "Sunil", "Farhan", "Deepak", "Adeel", "Ravi", "Yasir", "Anil", "Shahid",
  "Mahesh", "Kamran", "Vijay", "Tariq", "Rahul", "Sajid", "Nitin", "Faisal",
  "Kiran", "Asif", "Manoj", "Haroon", "Suresh", "Zubair", "Lalit", "Waqas",
  "Ashok", "Junaid", "Gopal", "Naeem", "Babu", "Rizwan", "Dinesh", "Adnan",
  "Mohan", "Shafiq", "Rajesh", "Irfan", "Pradeep", "Tanveer", "Ajay", "Salman",
  "Vinod", "Nadeem", "Suresh", "Younis", "Balu", "Firoz", "Kishan", "Tauseef",
  "Mukesh", "Sohail", "Ramesh", "Danish",
];

const lastNames = [
  "Kumar", "Hossain", "Ali", "Rahman", "Sharma", "Ahmed", "Singh", "Khan",
  "Patel", "Hussain", "Yadav", "Iqbal", "Nair", "Sheikh", "Reddy", "Malik",
  "Prasad", "Chowdhury", "Das", "Karim", "Joshi", "Butt", "Menon", "Akhtar",
  "Pillai", "Siddiqui", "Thapa", "Farooq", "Rao", "Bhatti",
];

const nationalities = [
  "India", "Pakistan", "Bangladesh", "Nepal", "Philippines", "Sri Lanka",
  "Egypt", "Sudan", "Oman", "Kenya", "Uganda", "Ethiopia",
];

const clientNames = [
  "Al Noor Developments LLC",
  "Gulf Horizon Contracting",
  "Madar Properties PJSC",
  "Rawasi Infrastructure",
  "Amanah Facilities Management",
  "Emaar Site Services FZE",
  "Damas Holding LLC",
  "Meraas Coastal Projects",
  "Sahara Builders LLC",
  "Al Faris Logistics",
  "Nakheel Marine Works",
  "Tameer Interiors LLC",
  "Barakah Energy Solutions",
  "Judah Retail Group",
];

const vendorNames = [
  "Al Safa Industrial Supply LLC",
  "Desert Rose Catering Services",
  "Al Rajhi Scaffolding Rental",
  "Gulf Safety Equipment Trading",
  "Marina Fleet Services",
  "Sunrise Labour Accommodation LLC",
  "Technical Parts Riyadh",
  "Blue Line Logistics LLC",
  "Al Maktoum Medical Supplies",
  "Seven Sands Cleaning Co.",
  "Powerline Electrical Trading",
  "Falcon Tools & Hardware",
];

const projectNames = [
  "Riyadh Marina Tower Phase 2",
  "Diriyah Gate Residences",
  "King Abdullah Financial District Fit-out",
  "Dammam Port Warehouse Expansion",
  "King Salman Park Community",
  "Jeddah Corniche Hotel Renovation",
  "Riyadh Second Industrial City",
  "Jeddah Corniche Residences",
  "Riyadh Expo Pavilion Works",
  "Corniche Beachfront Towers",
  "Al Kharj Logistics Hub",
  "KACST Data Centre",
  "Al Khobar Waterfront Villas",
  "Yanbu Marina Promenade",
  "Jazan Port Access Road",
  "Jeddah South Logistics Campus",
  "Al Nakheel Retail Extension",
  "Dirab Golf Estate Clubhouse",
  "Al Malqa Medical Centre",
  "Umluj Family Resort",
  "Sudair Industrial Warehouses",
];

const departments = [
  "Civil Works", "MEP", "Fit-out", "Logistics", "Facilities", "Administration",
];

const designationSeed: Omit<Designation, "id" | "code" | "status">[] = [
  { title: "General Labourer", department: "Civil Works", description: "Site cleaning, material handling and general assistance.", minSalary: 1200, maxSalary: 1600, skills: ["Manual handling", "Site safety"], qualification: "No formal qualification", level: "Entry" },
  { title: "Mason", department: "Civil Works", description: "Blockwork, plastering and finishing works.", minSalary: 1800, maxSalary: 2600, skills: ["Blockwork", "Plastering", "Tiling"], qualification: "Trade certificate", level: "Skilled" },
  { title: "Carpenter", department: "Civil Works", description: "Formwork, joinery and site carpentry.", minSalary: 1900, maxSalary: 2800, skills: ["Formwork", "Joinery", "Shuttering"], qualification: "Trade certificate", level: "Skilled" },
  { title: "Steel Fixer", department: "Civil Works", description: "Rebar cutting, bending and tying to drawings.", minSalary: 1900, maxSalary: 2700, skills: ["Rebar", "Bar bending schedule"], qualification: "Trade certificate", level: "Skilled" },
  { title: "Electrician", department: "MEP", description: "LV electrical installation, testing and maintenance.", minSalary: 2200, maxSalary: 3400, skills: ["LV wiring", "Panel termination", "Testing"], qualification: "Diploma / ITI", level: "Technician" },
  { title: "Plumber", department: "MEP", description: "Water supply, drainage and sanitary installation.", minSalary: 2100, maxSalary: 3100, skills: ["Piping", "Drainage", "Sanitary fitting"], qualification: "Trade certificate", level: "Technician" },
  { title: "HVAC Technician", department: "MEP", description: "Chiller, FCU and ductwork installation and servicing.", minSalary: 2400, maxSalary: 3800, skills: ["Chillers", "FCU", "Ductwork"], qualification: "Diploma", level: "Technician" },
  { title: "Site Foreman", department: "Civil Works", description: "Crew supervision, daily allocation and progress reporting.", minSalary: 3500, maxSalary: 5200, skills: ["Supervision", "Reporting", "Safety leadership"], qualification: "Diploma", level: "Supervisory" },
  { title: "Site Engineer", department: "Civil Works", description: "Technical coordination, quality and drawing control.", minSalary: 6000, maxSalary: 9500, skills: ["AutoCAD", "QA/QC", "Site coordination"], qualification: "B.E. Civil", level: "Professional" },
  { title: "Safety Officer", department: "Facilities", description: "HSE inspection, toolbox talks and incident reporting.", minSalary: 4000, maxSalary: 6500, skills: ["HSE", "Risk assessment", "NEBOSH"], qualification: "NEBOSH IGC", level: "Professional" },
  { title: "Store Keeper", department: "Logistics", description: "Material receipt, issue control and stock reconciliation.", minSalary: 2200, maxSalary: 3200, skills: ["Inventory", "GRN", "MS Excel"], qualification: "Diploma", level: "Skilled" },
  { title: "Driver (Light Vehicle)", department: "Logistics", description: "Workforce transport and material deliveries.", minSalary: 2000, maxSalary: 2900, skills: ["Saudi manual licence", "Route planning"], qualification: "Valid Saudi licence", level: "Skilled" },
  { title: "Cleaner", department: "Facilities", description: "Common area and post-construction cleaning.", minSalary: 1200, maxSalary: 1700, skills: ["Cleaning", "Chemical handling"], qualification: "No formal qualification", level: "Entry" },
  { title: "Painter", department: "Fit-out", description: "Interior and exterior painting and surface preparation.", minSalary: 1700, maxSalary: 2400, skills: ["Painting", "Surface prep"], qualification: "Trade certificate", level: "Skilled" },
  { title: "Gypsum Installer", department: "Fit-out", description: "Partition, ceiling and drywall installation.", minSalary: 1900, maxSalary: 2900, skills: ["Drywall", "Ceiling", "Partition"], qualification: "Trade certificate", level: "Skilled" },
  { title: "Project Manager", department: "Administration", description: "Overall delivery ownership, commercial control and client liaison.", minSalary: 12000, maxSalary: 19000, skills: ["PMP", "Commercial control", "Client management"], qualification: "B.Sc. Engineering", level: "Management" },
  { title: "HR Coordinator", department: "Administration", description: "Onboarding, documents and workforce welfare.", minSalary: 4500, maxSalary: 7000, skills: ["HR operations", "Saudi labour law", "MS Office"], qualification: "Bachelor's degree", level: "Professional" },
];

const companies: Company[] = [
  {
    id: "co-01",
    legalName: "Nizam Integrated Services Company",
    tradeName: "Nizam Integrated Services",
    shortName: "Nizam",
    region: "Riyadh",
    address: "Office 1204, Al Faisaliah Tower, King Fahd Road, Olaya",
    city: "Riyadh",
    trn: "310482736500003",
    phone: "+966 11 555 0142",
    email: "accounts@nizam.example.sa",
    website: "nizam.example.sa",
    logoInitials: "NZ",
  },
  {
    id: "co-02",
    legalName: "Afaq Workforce Solutions Company",
    tradeName: "Afaq Manpower",
    shortName: "Afaq",
    region: "Eastern Province",
    address: "Level 9, Al Rushaid Tower, King Fahd Road, Al Khobar",
    city: "Al Khobar",
    trn: "310739184600003",
    phone: "+966 13 841 7788",
    email: "finance@afaq.example.sa",
    website: "afaq.example.sa",
    logoInitials: "AF",
  },
  {
    id: "co-03",
    legalName: "Rimal Contracting & Rental Company",
    tradeName: "Rimal Contracting",
    shortName: "Rimal",
    region: "Makkah",
    address: "Warehouse 14, Second Industrial City",
    city: "Jeddah",
    trn: "310913472800003",
    phone: "+966 12 633 9020",
    email: "office@rimal.example.sa",
    website: "rimal.example.sa",
    logoInitials: "RM",
  },
];

const settings: CompanySettings[] = companies.map((company) => ({
  companyId: company.id,
  legalName: company.legalName,
  tradeName: company.tradeName,
  region: company.region,
  address: company.address,
  poBox: `P.O. Box ${company.id === "co-01" ? "28211" : company.id === "co-02" ? "41088" : "60214"}`,
  trn: company.trn,
  phone: company.phone,
  email: company.email,
  currency: "SAR",
  dateFormat: "DD/MM/YYYY",
  fiscalYearStart: "01/01",
  timezone: "Asia/Riyadh",
  vatRate: 15,
  vatRegistration: "Registered",
  invoicePrefix: "INV",
  paymentTerms: "30 days from invoice date",
  payrollDay: 28,
  wpsProvider: "Mock WPS file export (no bank connection)",
  overtimeMultiplier: 1.25,
  workingDays: "Sunday – Friday (6 days)",
  annualLeaveDays: 30,
  documentAlertDays: [7, 30, 60, 90],
  arabicDocuments: true,
  weekend: "Saturday & Sunday",
}));

export function buildDemoData(): DemoData {
  /* ── Designations ── */
  const designations: Designation[] = designationSeed.map((item, index) => ({
    ...item,
    id: `des-${seq(index + 1)}`,
    code: `DES-${seq(index + 1)}`,
    status: index === 12 ? "Inactive" : "Active",
  }));

  /* ── Clients ── */
  const clients: Client[] = clientNames.map((name, index) => {
    const company = companies[index % 3];
    return {
      id: `cli-${seq(index + 1)}`,
      companyId: company.id,
      code: `CL-${seq(index + 1)}`,
      name,
      type: index === 12 ? "Individual" : "Company",
      contactPerson: ["Abdullah Al Marri", "Reem Al Hashemi", "Faisal Al Suwaidi", "Mariam Al Zaabi", "Omar Bin Sultan", "Hessa Al Falasi"][index % 6],
      contactTitle: ["Procurement Manager", "Contracts Lead", "Finance Director", "Project Director"][index % 4],
      phone: `+971 5${(index % 6) + 0}${String(2100450 + index * 3811).slice(0, 6)}`,
      email: `accounts${index + 1}@${["alnoor", "gulfhorizon", "madar", "rawasi", "amanah", "damas"][index % 6]}.example.sa`,
      trn: `3${String(104728190 + index * 1370).padStart(13, "0")}`,
      billingAddress: `${["Olaya", "Al Malqa", "Al Hamra", "Al Khobar North", "Al Rawdah", "Al Kharj Road"][index % 6]}, ${["Riyadh", "Jeddah", "Riyadh", "Dammam", "Jeddah"][index % 5]}`,
      region: ["Riyadh", "Makkah", "Eastern Province", "Riyadh", "Riyadh"][index % 5],
      paymentTerms: `${[30, 45, 60][index % 3]} days`,
      creditLimit: [250000, 400000, 750000, 150000][index % 4],
      classification: (["Platinum", "Gold", "Silver", "Standard"] as const)[index % 4],
      status: index === 11 ? "Inactive" : "Active",
      notes: "Fictional client record used for prototype data.",
    };
  });

  /* ── Projects ── */
  const projects: Project[] = projectNames.map((name, index) => {
    const company = companies[index % 3];
    const companyClients = clients.filter((c) => c.companyId === company.id);
    const client = companyClients[index % companyClients.length] ?? clients[0];
    const contractValue = 1_450_000 + index * 425_000;
    const budget = Math.round(contractValue * (0.72 + (index % 5) * 0.02));
    const revenue = Math.round(contractValue * (0.28 + (index % 7) * 0.08));
    return {
      id: `prj-${seq(index + 1)}`,
      companyId: company.id,
      code: `PRJ-26-${seq(101 + index)}`,
      name,
      clientId: client?.id ?? clients[0].id,
      manager: ["Rashid Al Hammadi", "Lina Farouk", "Sunil Menon", "Aisha Al Nuaimi"][index % 4],
      description: "Workforce supply, site works and coordination package for the client development.",
      contractValue,
      budget,
      revenue,
      actualCost: Math.round(revenue * (0.58 + (index % 4) * 0.06)),
      startDate: date(2025 + (index % 2), 1 + (index % 9), 5 + (index % 20)),
      endDate: date(2026 + (index % 2), 1 + (index % 9), 20 + (index % 8)),
      status: index % 11 === 0 ? "Completed" : index % 8 === 0 ? "On Hold" : "Active",
      progress: index % 11 === 0 ? 100 : 18 + ((index * 7) % 70),
    };
  });

  /* ── Sites ── */
  const sites: Site[] = Array.from({ length: 26 }, (_, index) => {
    const company = companies[index % 3];
    const companyProjects = projects.filter((p) => p.companyId === company.id);
    const project = companyProjects[index % companyProjects.length] ?? projects[0];
    return {
      id: `site-${seq(index + 1)}`,
      companyId: company.id,
      code: `ST-${seq(801 + index)}`,
      name: `${["North Gate", "Zone A", "Plot 12", "Service Yard", "Tower 2", "Package 4", "Main Entrance", "Phase 3"][index % 8]}`,
      projectId: project?.id ?? projects[0].id,
      clientId: project?.clientId ?? clients[0].id,
      region: ["Riyadh", "Makkah", "Eastern Province", "Riyadh", "Al Qassim", "Riyadh"][index % 6],
      location: `${["Diplomatic Quarter", "Al Malqa", "Second Industrial City", "Jeddah Islamic Port", "Al Kharj Road", "Olaya", "Yanbu Industrial City"][index % 7]}`,
      supervisor: ["Ahmed Al Mansoori", "Saeed Khan", "Khalid Nasser", "Ramesh Patel", "Vinod Thomas"][index % 5],
      contactPhone: `+971 5${(index % 6)}${String(1402030 + index * 7291).slice(0, 6)}`,
      headcount: 8 + ((index * 5) % 42),
      shift: ["Day", "Night", "General"][index % 3],
      status: index % 13 === 0 ? "Completed" : index % 9 === 0 ? "Inactive" : "Active",
      startDate: date(2025, 1 + (index % 10), 3 + (index % 24)),
    };
  });

  /* ── Contracts ── */
  const contracts: Contract[] = projects.map((project, index) => ({
    id: `con-${seq(index + 1)}`,
    companyId: project.companyId,
    contractNo: `CTR-26-${seq(301 + index)}`,
    title: `${project.name} — workforce & site services agreement`,
    clientId: project.clientId,
    projectId: project.id,
    value: project.contractValue,
    startDate: project.startDate,
    endDate: index % 9 === 0 ? date(2026, 12, 31) : project.endDate,
    scope: "Supply of skilled and semi-skilled workforce, supervision, site coordination and monthly progress reporting.",
    paymentTerms: `${[30, 45, 60][index % 3]} days from certification`,
    retention: [5, 10, 0][index % 3],
    status: index % 9 === 0 ? "Expiring soon" : index % 11 === 0 ? "Expired" : "Active",
    milestones: [
      { id: `ms-${index}-1`, name: "Mobilisation complete", dueDate: project.startDate, amount: Math.round(project.contractValue * 0.15), status: "Completed" },
      { id: `ms-${index}-2`, name: "Structural completion", dueDate: date(2026, 6, 30), amount: Math.round(project.contractValue * 0.35), status: index % 3 === 0 ? "Completed" : "In progress" },
      { id: `ms-${index}-3`, name: "Handover & de-mobilisation", dueDate: project.endDate, amount: Math.round(project.contractValue * 0.25), status: "Pending" },
    ],
    documents: [
      { name: `${project.code}-signed-contract.pdf`, type: "Contract", size: "2.4 MB" },
      { name: `${project.code}-rate-card.pdf`, type: "Commercial", size: "410 KB" },
      { name: `${project.code}-scope-of-work.pdf`, type: "Scope", size: "1.1 MB" },
    ],
  }));

  /* ── Vendors ── */
  const vendors: Vendor[] = vendorNames.map((name, index) => {
    const company = companies[index % 3];
    return {
      id: `ven-${seq(index + 1)}`,
      companyId: company.id,
      code: `VN-${seq(701 + index)}`,
      name,
      category: ["Equipment rental", "Catering", "Safety", "Logistics", "Accommodation", "Medical", "Hardware"][index % 7],
      contactPerson: ["Yasir Abdullah", "Lina Salem", "Sultan Al Qahtani", "Ravi Menon", "Mohammed Arif"][index % 5],
      phone: `+971 4 ${String(3301200 + index * 421).slice(0, 3)} ${String(1200 + index * 37).slice(0, 4)}`,
      email: `accounts${index + 1}@vendor${index + 1}.example.sa`,
      trn: `3${String(105731990 + index * 2710).padStart(13, "0")}`,
      address: `${["Al Kharj Road Industrial", "Jeddah Industrial 2", "Dammam Second Industrial", "Al Kharj Highway"][index % 4]}`,
      region: ["Riyadh", "Makkah", "Eastern Province", "Riyadh"][index % 4],
      paymentTerms: `${[30, 45, 60][index % 3]} days`,
      bankName: ["Al Rajhi Bank", "Riyad Bank", "Saudi National Bank", "Bank Albilad"][index % 4],
      iban: `SA${String(3 + (index % 6))}80000${String(240198130 + index * 7913).padStart(9, "0")}`,
      status: index === 10 ? "Blacklisted" : index === 8 ? "Inactive" : "Active",
    };
  });

  /* ── Workers ── */
  const workers: Worker[] = Array.from({ length: 96 }, (_, index) => {
    const company = companies[index % 3];
    const designation = designations[(index * 7 + 3) % designations.length];
    const coClients = clients.filter((c) => c.companyId === company.id);
    const client = coClients[index % coClients.length];
    const coProjects = projects.filter((p) => p.companyId === company.id && p.clientId === client.id);
    const projectPool = coProjects.length ? coProjects : projects.filter((p) => p.companyId === company.id);
    const project = projectPool[index % projectPool.length] ?? projects[0];
    const coSites = sites.filter((s) => s.projectId === project.id);
    const firstName = firstNames[index % firstNames.length];
    const lastName = lastNames[(index * 3 + 1) % lastNames.length];
    const basic = designation.minSalary + ((index * 137) % (designation.maxSalary - designation.minSalary + 1));
    const visaExpiryMonth = index % 9 === 0 ? 12 : 1 + (index % 11);
    return {
      id: `wrk-${seq(index + 1)}`,
      companyId: company.id,
      code: `WRK-${seq(10240 + index, 5)}`,
      firstName,
      middleName: index % 4 === 0 ? "Abdul" : "",
      lastName,
      nationality: nationalities[index % nationalities.length],
      dateOfBirth: date(1984 + (index % 14), 1 + (index % 12), 3 + (index % 25)),
      gender: "Male",
      designationId: designation.id,
      department: designation.department,
      employmentType: index % 7 === 0 ? "Contract" : index % 11 === 0 ? "Temporary" : "Full time",
      workerType: index % 5 === 0 ? "Rental" : "Manpower",
      status: index % 23 === 0 ? "Inactive" : index % 17 === 0 ? "On Leave" : "Active",
      joiningDate: date(2022 + (index % 4), 1 + (index % 12), 1 + ((index * 3) % 27)),
      mobile: `+971 5${index % 6}${String(2800100 + index * 4313).slice(0, 6)}`,
      email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}${index}@nizam.example.sa`,
      address: `Labour Accommodation ${["Block C", "Block D", "Block E"][index % 3]}, ${["Al Quoz", "Sonapur", "Muhaisnah", "Ras Al Khor"][index % 4]}`,
      emergencyName: `${firstNames[(index + 17) % firstNames.length]} ${lastNames[(index + 5) % lastNames.length]}`,
      emergencyRelation: ["Brother", "Wife", "Father", "Cousin"][index % 4],
      emergencyPhone: `+91 9${String(82001100 + index * 1311).slice(0, 8)}`,
      iqamaNumber: `2${String(3418720 + index * 19237).padStart(9, "0")}`,
      iqamaExpiry: date(index % 9 === 0 ? 2026 : 2028, visaExpiryMonth, 5 + (index % 22)),
      passportNumber: `P${String(7612040 + index * 321)}`,
      passportExpiry: date(2027 + (index % 3), 3 + (index % 9), 10 + ((index * 5) % 17)),
      visaType: ["Employment Visa", "Employment Visa", "Renewal in progress"][index % 3],
      visaNumber: `V-${String(3304821 + index * 71)}`,
      visaExpiry: date(index % 9 === 0 ? 2026 : 2027 + (index % 2), visaExpiryMonth, 5 + (index % 22)),
      workPermitNumber: `WP-${String(9004214 + index * 63)}`,
      workPermitExpiry: date(index % 12 === 0 ? 2026 : 2028, 1 + (index % 11), 9 + (index % 19)),
      medicalExpiry: date(2026 + (index % 3), 1 + (index % 12), 4 + (index % 24)),
      insuranceProvider: ["Oman Insurance", "AXA Gulf", "Daman", "Sukoon"][index % 4],
      insurancePolicy: `POL-${String(4471200 + index * 33)}`,
      insuranceExpiry: date(index % 10 === 0 ? 2026 : 2027, 1 + (index % 12), 12 + (index % 16)),
      drivingLicence: index % 6 === 0 ? `DL-${String(2231400 + index * 17)}` : "",
      clientId: client.id,
      projectId: project.id,
      siteId: coSites.length ? coSites[index % coSites.length].id : "",
      basicSalary: basic,
      housingAllowance: Math.round(basic * 0.25),
      transportAllowance: Math.round(basic * 0.1),
      foodAllowance: 300 + (index % 4) * 50,
      siteAllowance: designation.level === "Entry" ? 0 : 150 + (index % 5) * 25,
      hourlyRate: Math.round((basic / 26 / 8) * 100) / 100,
      standardHours: 8,
      weeklyDays: 6,
      overtimePolicy: "1.25× after 8 hours; 1.5× on rest day",
      salaryType: index % 5 === 0 ? "Hourly" : "Monthly",
      accommodation: ["Al Quoz Labour Camp", "Sonapur Staff Housing", "Muhaisnah Camp", "Employer arranged"][index % 4],
      accommodationStatus: index % 10 === 0 ? "Allowance" : index % 8 === 0 ? "Self arranged" : "Company provided",
      bankName: ["Al Rajhi Bank", "Riyad Bank", "Saudi National Bank", "Banque Saudi Fransi", "Bank Albilad"][index % 5],
      bankAccountName: `${firstName} ${lastName}`,
      iban: `SA${String(3 + (index % 6))}${String(200000 + index * 4211).padStart(6, "0")}${String(410239900 + index * 4211).padStart(9, "0").slice(0, 9)}`,
      notes: "",
    };
  });

  /* ── Worker documents ── */
  const documentSpec = [
    { type: "Iqama", category: "Identity", field: "iqamaExpiry" as const, number: "iqamaNumber" as const, prefix: "IQ" },
    { type: "Passport", category: "Travel", field: "passportExpiry" as const, number: "passportNumber" as const, prefix: "PP" },
    { type: "Visa", category: "Residency", field: "visaExpiry" as const, number: "visaNumber" as const, prefix: "VS" },
    { type: "Work Permit", category: "Employment", field: "workPermitExpiry" as const, number: "workPermitNumber" as const, prefix: "WP" },
    { type: "Medical Certificate", category: "Health", field: "medicalExpiry" as const, number: "insurancePolicy" as const, prefix: "MC" },
    { type: "Health Insurance", category: "Insurance", field: "insuranceExpiry" as const, number: "insurancePolicy" as const, prefix: "IN" },
  ];
  const workerDocuments: WorkerDocument[] = [];
  workers.forEach((worker, wi) => {
    documentSpec.forEach((spec, di) => {
      if (spec.type === "Work Permit" && wi % 9 === 0) return;
      const expiry = worker[spec.field];
      const soon = new Date(`${expiry}T00:00:00`).getTime() - Date.now();
      const days = Math.ceil(soon / 86_400_000);
      const status: WorkerDocument["status"] =
        days < 0 ? "Expired" : days <= 45 ? "Expiring soon" : wi % 29 === 0 ? "Pending verification" : "Valid";
      workerDocuments.push({
        id: `doc-${seq(wi + 1)}-${di}`,
        companyId: worker.companyId,
        workerId: worker.id,
        type: spec.type,
        category: spec.category,
        number: String(worker[spec.number]),
        issueDate: date(2023, 1 + (di % 12), 4 + ((wi * 3) % 22)),
        expiryDate: expiry,
        status,
        verifiedBy: status === "Pending verification" ? "" : ["HR Desk", "Maha Al Marri", "Fayaz Ahmed"][wi % 3],
        fileName: `${spec.prefix}-${worker.code}-${worker.lastName.toLowerCase()}.pdf`,
        uploadedAt: date(2026, 10 + (wi % 2), 2 + (wi % 26)),
        notes: status === "Expired" ? "Renewal pending with the typing centre." : "",
      });
    });
  });

  /* ── Assignments ── */
  const assignments: Assignment[] = workers.slice(0, 88).map((worker, index) => ({
    id: `asn-${seq(index + 1)}`,
    companyId: worker.companyId,
    workerId: worker.id,
    clientId: worker.clientId,
    projectId: worker.projectId,
    siteId: worker.siteId,
    contractId: contracts.find((c) => c.projectId === worker.projectId)?.id ?? contracts[0].id,
    role: designations.find((d) => d.id === worker.designationId)?.title ?? "Site worker",
    shift: (["Day", "Night", "General", "Split"] as const)[index % 4],
    supervisor: ["Ahmed Al Mansoori", "Saeed Khan", "Khalid Nasser", "Vinod Thomas"][index % 4],
    startDate: date(2025 + (index % 2), 1 + (index % 11), 1 + ((index * 2) % 26)),
    endDate: index % 8 === 0 ? date(2026, 12, 31) : date(2027, 6 + (index % 6), 28),
    billingRate: 18 + (index % 8) * 3,
    workerCost: 9 + (index % 6) * 2,
    status: index % 14 === 0 ? "Completed" : index % 9 === 0 ? "Scheduled" : "Active",
    notes: "",
  }));

  /* ── Attendance (last 3 months, weekdays only) ── */
  const attendance: Attendance[] = [];
  const months = [
    { year: 2026, month: 10 },
    { year: 2026, month: 11 },
    { year: 2026, month: 12 },
  ];
  const holidayDates = new Set(["2026-12-02", "2026-12-03", "2026-10-22"]);
  months.forEach(({ year, month }) => {
    const maxDay = month === 12 ? 8 : daysInMonth(year, month);
    for (let day = 1; day <= maxDay; day += 1) {
      const iso = date(year, month, day);
      const weekday = new Date(`${iso}T12:00:00`).getDay();
      workers.forEach((worker, wi) => {
        if ((day + wi) % 19 === 0) return;
        const seed = (day * 5 + wi * 3 + month) % 41;
        const status: Attendance["status"] =
          holidayDates.has(iso)
            ? "Holiday"
            : weekday === 0
              ? "Week off"
              : seed === 0
                ? "Absent"
                : seed === 1
                  ? "Leave"
                  : seed === 2
                    ? "Late"
                    : seed === 3
                      ? "Half day"
                      : "Present";
        attendance.push({
          id: `att-${iso}-${worker.id}`,
          companyId: worker.companyId,
          workerId: worker.id,
          projectId: worker.projectId,
          siteId: worker.siteId,
          date: iso,
          status,
          clockIn: status === "Present" || status === "Late" ? (status === "Late" ? "08:24" : "07:58") : "",
          clockOut: status === "Present" || status === "Late" ? "17:05" : status === "Half day" ? "12:00" : "",
          regularHours: status === "Present" || status === "Late" ? 8 : status === "Half day" ? 4 : 0,
          overtimeHours: status === "Present" && seed % 4 === 0 ? 2 : 0,
          shift: ["Day", "Night", "General"][wi % 3],
          notes: status === "Leave" ? "Approved annual leave" : "",
        });
      });
    }
  });

  /* ── Timesheets ── */
  const timesheets: Timesheet[] = [];
  const periodMonths = ["2026-10", "2026-11", "2026-12"];
  workers.forEach((worker, wi) => {
    periodMonths.forEach((month, mi) => {
      const [yearString, monthString] = month.split("-");
      const year = Number(yearString);
      const monthNumber = Number(monthString);
      const days = month === "2026-12" ? 8 : daysInMonth(year, monthNumber);
      const monthRows = attendance.filter(
        (row) => row.workerId === worker.id && row.date.startsWith(month),
      );
      const presentDays = monthRows.filter((r) => r.status === "Present" || r.status === "Late").length;
      const absentDays = monthRows.filter((r) => r.status === "Absent").length;
      const leaveDays = monthRows.filter((r) => r.status === "Leave").length;
      const regularHours = Math.min(presentDays, days) * worker.standardHours;
      const overtimeHours = 2 + ((wi * 2 + mi) % 14);
      timesheets.push({
        id: `ts-${month}-${worker.id}`,
        companyId: worker.companyId,
        workerId: worker.id,
        projectId: worker.projectId,
        siteId: worker.siteId,
        periodStart: `${month}-01`,
        periodEnd: `${month}-${String(days).padStart(2, "0")}`,
        month,
        regularHours,
        overtimeHours,
        breakHours: presentDays,
        totalHours: regularHours + overtimeHours,
        presentDays,
        absentDays,
        leaveDays,
        status:
          mi === 2
            ? wi % 7 === 0
              ? "Draft"
              : wi % 5 === 0
                ? "Submitted"
                : "Approved"
            : "Approved",
        submittedBy: "Site Supervisor",
        reviewedBy: mi === 2 ? "" : "Operations Manager",
        comments: "",
      });
    });
  });

  /* ── Payroll ── */
  const payroll: PayrollLine[] = [];
  const payrollMonths = ["2026-10", "2026-11", "2026-12"];
  workers.forEach((worker, wi) => {
    payrollMonths.forEach((month, mi) => {
      const timesheet = timesheets.find((t) => t.workerId === worker.id && t.month === month);
      const overtimeHours = timesheet?.overtimeHours ?? 0;
      const overtimeAmount = round2(overtimeHours * worker.hourlyRate * 1.25);
      const absenceDays = timesheet?.absentDays ?? 0;
      const absenceDeduction = round2((worker.basicSalary / 30) * absenceDays);
      const advanceDeduction = wi % 6 === 0 ? 250 : 0;
      const gross =
        worker.basicSalary +
        worker.housingAllowance +
        worker.transportAllowance +
        worker.foodAllowance +
        worker.siteAllowance +
        overtimeAmount;
      const totalDeductions = absenceDeduction + advanceDeduction;
      payroll.push({
        id: `pay-${month}-${worker.id}`,
        companyId: worker.companyId,
        workerId: worker.id,
        month,
        basicSalary: worker.basicSalary,
        housingAllowance: worker.housingAllowance,
        transportAllowance: worker.transportAllowance,
        foodAllowance: worker.foodAllowance,
        siteAllowance: worker.siteAllowance,
        daysWorked: timesheet?.presentDays ?? 0,
        overtimeHours,
        overtimeAmount,
        otherAllowances: 0,
        absenceDeduction,
        advanceDeduction,
        otherDeductions: wi % 11 === 0 ? 75 : 0,
        grossSalary: round2(gross),
        totalDeductions: round2(totalDeductions + (wi % 11 === 0 ? 75 : 0)),
        netSalary: round2(gross - totalDeductions - (wi % 11 === 0 ? 75 : 0)),
        status: mi < 2 ? "Paid" : wi % 4 === 0 ? "Processing" : "Draft",
        wpsStatus: mi < 2 ? "Confirmed" : "Pending",
        paidOn: mi < 2 ? date(2026, mi === 0 ? 10 : 11, 28) : "",
      });
    });
  });

  /* ── Advances ── */
  const advances: Advance[] = Array.from({ length: 30 }, (_, index) => {
    const worker = workers[(index * 3) % workers.length];
    const requested = 500 + (index % 7) * 250;
    const approved = index % 8 === 0 ? 0 : requested;
    const status: Advance["status"] =
      index % 8 === 0 ? "Pending" : index % 9 === 0 ? "Rejected" : index % 5 === 0 ? "Settled" : "Active";
    return {
      id: `adv-${seq(index + 1)}`,
      companyId: worker.companyId,
      workerId: worker.id,
      date: date(2026, 9 + (index % 4), 2 + ((index * 3) % 26)),
      requestedAmount: requested,
      approvedAmount: approved,
      purpose: ["Emergency travel", "Family support", "Medical expense", "Personal advance", "School fees"][index % 5],
      installments: [2, 3, 4][index % 3],
      installmentAmount: round2(approved / [2, 3, 4][index % 3]),
      startMonth: "2026-11",
      remainingBalance: status === "Settled" || status === "Rejected" ? 0 : round2(approved * (index % 3 === 0 ? 0.5 : 0.8)),
      status,
      approvedBy: approved ? "Finance Manager" : "",
    };
  });

  /* ── Payroll components ── */
  const componentSeed: { name: string; type: PayrollComponent["type"]; category: string; amount: number; scope: PayrollComponent["scope"] }[] = [
    { name: "Housing allowance", type: "Allowance", category: "Housing", amount: 25, scope: "All workers" },
    { name: "Transport allowance", type: "Allowance", category: "Transport", amount: 10, scope: "All workers" },
    { name: "Food allowance", type: "Allowance", category: "Food", amount: 350, scope: "All workers" },
    { name: "Site allowance", type: "Allowance", category: "Site", amount: 200, scope: "Designation" },
    { name: "Night shift allowance", type: "Allowance", category: "Shift", amount: 150, scope: "Worker" },
    { name: "HSE bonus", type: "Allowance", category: "Performance", amount: 250, scope: "Project" },
    { name: "Absence deduction", type: "Deduction", category: "Attendance", amount: 0, scope: "All workers" },
    { name: "Advance recovery", type: "Deduction", category: "Advance", amount: 0, scope: "Worker" },
    { name: "Accommodation deduction", type: "Deduction", category: "Accommodation", amount: 120, scope: "All workers" },
    { name: "Uniform deduction", type: "Deduction", category: "Other", amount: 60, scope: "Worker" },
  ];
  const payrollComponents: PayrollComponent[] = componentSeed.map((item, index) => ({
    id: `cmp-${seq(index + 1)}`,
    companyId: companies[index % 3].id,
    name: item.name,
    type: item.type,
    category: item.category,
    amount: item.amount,
    basis: item.amount === 25 || item.amount === 10 ? "Percentage of basic" : "Fixed",
    recurring: index % 4 !== 3,
    scope: item.scope,
    scopeRef:
      item.scope === "Worker"
        ? workers[index * 2]?.id ?? ""
        : item.scope === "Designation"
          ? designations[index % designations.length].id
          : item.scope === "Project"
            ? projects[index % projects.length].id
            : "",
    effectiveFrom: "2026-01-01",
    effectiveTo: "2026-12-31",
    status: index === 9 ? "Inactive" : "Active",
  }));

  /* ── Document lines helper ── */
  let lineCounter = 0;
  const buildLines = (descriptions: [string, number, number, string?][]): DocumentLine[] =>
    descriptions.map(([description, quantity, rate, unit], index) => ({
      id: `line-${seq(++lineCounter, 5)}`,
      description,
      quantity,
      rate,
      unit: unit ?? ["crew", "month", "unit", "lot"][index % 4],
      discount: index === 0 ? 0 : 0,
      vatRate: 15,
    }));

  /* ── Quotations ── */
  const quotations: Quotation[] = Array.from({ length: 26 }, (_, index) => {
    const company = companies[index % 3];
    const coClients = clients.filter((c) => c.companyId === company.id);
    const client = coClients[index % coClients.length];
    const project = projects.filter((p) => p.companyId === company.id)[index % 6];
    const items = buildLines([
      ["Skilled manpower supply — monthly", 12 + (index % 9), 2400],
      ["Supervision & coordination", 1, 4500, "month"],
      ["Safety equipment package", 1, 1800, "lot"],
    ]);
    const totals = documentTotals(items);
    return {
      id: `quo-${seq(index + 1)}`,
      companyId: company.id,
      quoteNo: `QT-26-${seq(451 + index)}`,
      clientId: client?.id ?? clients[0].id,
      projectId: project?.id ?? projects[0].id,
      date: date(2026, 9 + (index % 4), 2 + ((index * 3) % 26)),
      validUntil: date(2026, 12 + (index % 2), 15),
      items,
      subtotal: totals.subtotal,
      discount: 0,
      vat: totals.vat,
      total: totals.total,
      status: (["Draft", "Sent", "Accepted", "Sent", "Expired", "Rejected"] as const)[index % 6],
      revision: 1 + (index % 3),
      terms: "Prices valid for 30 days. Payment 30 days from invoice. Manpower rates exclude overtime.",
    };
  });

  /* ── Purchase orders ── */
  const purchaseOrders: PurchaseOrder[] = Array.from({ length: 22 }, (_, index) => {
    const company = companies[index % 3];
    const companyProjects = projects.filter((p) => p.companyId === company.id);
    const project = companyProjects[index % companyProjects.length] ?? projects[0];
    const site = sites.find((s) => s.projectId === project.id) ?? sites[0];
    const quotation = quotations.filter((q) => q.companyId === company.id)[index % 5];
    const items = quotation ? quotation.items : buildLines([["Manpower services", 10, 2500]]);
    const totals = documentTotals(items);
    return {
      id: `po-${seq(index + 1)}`,
      companyId: company.id,
      poNo: `PO-26-${seq(2201 + index)}`,
      clientId: project.clientId,
      projectId: project.id,
      siteId: site.id,
      quoteId: index % 4 === 0 ? quotation?.id ?? "" : "",
      date: date(2026, 8 + (index % 5), 4 + ((index * 5) % 22)),
      deliveryDate: date(2026, 10 + (index % 3), 10 + (index % 15)),
      items,
      subtotal: totals.subtotal,
      vat: totals.vat,
      total: totals.total,
      invoiced: index % 4 === 0 ? Math.round(totals.total * 0.6) : index % 3 === 0 ? Math.round(totals.total * 0.3) : 0,
      status: (["Open", "Approved", "Delivered", "Closed", "Draft"] as const)[index % 5],
      approvedBy: "Operations Director",
    };
  });

  /* ── Delivery notes ── */
  const deliveryNotes: DeliveryNote[] = Array.from({ length: 18 }, (_, index) => {
    const po = purchaseOrders[index % purchaseOrders.length];
    return {
      id: `dn-${seq(index + 1)}`,
      companyId: po.companyId,
      noteNo: `DN-26-${seq(310 + index)}`,
      clientId: po.clientId,
      projectId: po.projectId,
      siteId: po.siteId,
      poId: po.id,
      date: date(2026, 9 + (index % 4), 4 + ((index * 3) % 24)),
      items: po.items.slice(0, 2),
      deliveredBy: ["Store Keeper", "Logistics Coordinator"][index % 2],
      receivedBy: ["Site Engineer", "Materials Controller", "Project Supervisor"][index % 3],
      status: (["Delivered", "Acknowledged", "Dispatched", "Draft"] as const)[index % 4],
      notes: "",
    };
  });

  /* ── Invoices ── */
  const invoices: Invoice[] = Array.from({ length: 32 }, (_, index) => {
    const company = companies[index % 3];
    const po = purchaseOrders.filter((p) => p.companyId === company.id)[index % 7];
    const items = buildLines([
      ["Workforce supply — certified month", 14 + (index % 10), 2350],
      ["Overtime hours certified", 120 + index * 3, 28, "hour"],
      ["Site supervision", 1, 4200, "month"],
    ]);
    const totals = documentTotals(items);
    const paid = index % 5 === 0 ? totals.total : index % 4 === 0 ? round2(totals.total * 0.45) : 0;
    const dateValue = date(2026, 8 + (index % 5), 3 + ((index * 3) % 24));
    const dueDate = date(2026, 9 + (index % 5), 12 + (index % 15));
    const overdue = paid === 0 && new Date(dueDate) < new Date("2026-12-09");
    return {
      id: `inv-${seq(index + 1)}`,
      companyId: company.id,
      invoiceNo: `INV-26-${seq(1001 + index)}`,
      clientId: po?.clientId ?? clients[index % clients.length].id,
      projectId: po?.projectId ?? projects[index % projects.length].id,
      poId: po?.id ?? "",
      date: dateValue,
      dueDate,
      items,
      subtotal: totals.subtotal,
      discount: 0,
      vat: totals.vat,
      total: totals.total,
      paid,
      credited: 0,
      paymentTerms: `${[30, 45, 60][index % 3]} days`,
      status:
        paid >= totals.total
          ? "Paid"
          : paid > 0
            ? "Partially paid"
            : overdue
              ? "Overdue"
              : "Sent",
      notes: "Payment by bank transfer quoting the invoice number.",
    };
  });

  /* ── Receipts ── */
  const receipts: Receipt[] = invoices
    .filter((invoice) => invoice.paid > 0)
    .map((invoice, index) => ({
      id: `rcp-${seq(index + 1)}`,
      companyId: invoice.companyId,
      receiptNo: `RCT-26-${seq(601 + index)}`,
      clientId: invoice.clientId,
      invoiceId: invoice.id,
      date: date(2026, 10 + (index % 3), 5 + (index % 20)),
      method: (["Bank transfer", "Cheque", "Online", "Bank transfer"] as const)[index % 4],
      reference: `TRF-${String(824031 + index * 1703)}`,
      amount: invoice.paid,
      status: "Allocated",
      notes: "",
    }));

  /* ── Credit notes ── */
  const creditNotes: CreditNote[] = Array.from({ length: 8 }, (_, index) => {
    const invoice = invoices[(index * 4) % invoices.length];
    const items = buildLines([["Adjustment — certified hours correction", 1, 1200 + index * 375, "lot"]]);
    const totals = documentTotals(items);
    return {
      id: `crn-${seq(index + 1)}`,
      companyId: invoice.companyId,
      creditNo: `CN-26-${seq(101 + index)}`,
      clientId: invoice.clientId,
      invoiceId: invoice.id,
      date: date(2026, 10 + (index % 3), 4 + ((index * 5) % 22)),
      reason: ["Service adjustment", "Rate correction", "Credit for downtime", "Scope reduction"][index % 4],
      items,
      subtotal: totals.subtotal,
      vat: totals.vat,
      total: totals.total,
      status: (["Draft", "Issued", "Applied"] as const)[index % 3],
    };
  });

  /* ── Expenses ── */
  const expenses: Expense[] = Array.from({ length: 34 }, (_, index) => {
    const company = companies[index % 3];
    const companyProjects = projects.filter((p) => p.companyId === company.id);
    const project = companyProjects[index % companyProjects.length] ?? projects[0];
    const vendor = vendors.filter((v) => v.companyId === company.id)[index % 5];
    const amount = 950 + index * 187.5;
    return {
      id: `exp-${seq(index + 1)}`,
      companyId: company.id,
      expenseNo: `EX-26-${seq(801 + index)}`,
      category: ["Accommodation", "Fuel & transport", "Site supplies", "Medical", "Travel", "Equipment maintenance", "Utilities"][index % 7],
      date: date(2026, 9 + (index % 4), 2 + ((index * 3) % 27)),
      description: ["Monthly workforce housing", "Diesel and fleet refuel", "Site consumables", "Medical check and clinic", "Equipment service call"][index % 5],
      vendorId: index % 3 === 0 ? vendor?.id ?? "" : "",
      projectId: project?.id ?? "",
      siteId: sites.find((s) => s.projectId === project?.id)?.id ?? "",
      amount: round2(amount),
      vat: round2(amount * 0.05),
      paymentMethod: ["Bank transfer", "Cash", "Company card", "Cheque"][index % 4],
      paidBy: index % 4 === 0 ? "Site Coordinator" : "Company",
      attachment: index % 3 === 0 ? `receipt-${801 + index}.pdf` : "",
      status: (["Approved", "Pending approval", "Approved", "Reimbursed", "Rejected"] as const)[index % 5],
      approvedBy: index % 5 === 1 ? "" : "Finance Manager",
    };
  });

  /* ── Vendor bills ── */
  const vendorBills: VendorBill[] = Array.from({ length: 24 }, (_, index) => {
    const company = companies[index % 3];
    const vendor = vendors.filter((v) => v.companyId === company.id)[index % 5];
    const items = buildLines([
      [["PPE and safety stock", "Equipment maintenance", "Worker accommodation", "Fuel supply", "Site material delivery"][index % 5], 1, 6400 + index * 940, "lot"],
    ]);
    const totals = documentTotals(items);
    const paid = index % 4 === 0 ? totals.total : index % 5 === 0 ? round2(totals.total * 0.5) : 0;
    return {
      id: `vb-${seq(index + 1)}`,
      companyId: company.id,
      billNo: `VB-26-${seq(401 + index)}`,
      vendorId: vendor?.id ?? vendors[0].id,
      poRef: index % 3 === 0 ? `PO-V-${seq(770 + index)}` : "",
      billDate: date(2026, 9 + (index % 4), 3 + ((index * 3) % 26)),
      dueDate: date(2026, 10 + (index % 3), 15 + (index % 10)),
      items,
      subtotal: totals.subtotal,
      vat: totals.vat,
      total: totals.total,
      paid,
      status:
        paid >= totals.total
          ? "Paid"
          : paid > 0
            ? "Partially paid"
            : index % 6 === 0
              ? "Overdue"
              : index % 7 === 0
                ? "Pending approval"
                : "Unpaid",
      approvedBy: index % 7 === 0 ? "" : "Finance Manager",
    };
  });

  /* ── Vendor payments ── */
  const vendorPayments: VendorPayment[] = vendorBills
    .filter((bill) => bill.paid > 0)
    .map((bill, index) => ({
      id: `vp-${seq(index + 1)}`,
      companyId: bill.companyId,
      paymentNo: `VP-26-${seq(501 + index)}`,
      vendorId: bill.vendorId,
      billId: bill.id,
      date: date(2026, 10 + (index % 3), 6 + (index % 20)),
      method: index % 2 === 0 ? "Bank transfer" : "Cheque",
      reference: `TRF-${String(640015 + index * 146)}`,
      amount: bill.paid,
      status: "Allocated",
      notes: "",
    }));

  /* ── Roles & users ── */
  const moduleList = [
    "Dashboard", "Workers", "Attendance", "Timesheets", "Payroll", "Clients",
    "Projects", "Invoices", "Vendor bills", "Reports", "Settings",
  ];
  const allPermissions = ["view", "create", "edit", "delete", "approve", "export"];
  const roleSeed: { name: string; description: string; permissions: string[] }[] = [
    { name: "Owner / Admin", description: "Full workspace control including settings and approvals.", permissions: allPermissions },
    { name: "Operations Manager", description: "Runs projects, assignments, attendance and timesheet approvals.", permissions: ["view", "create", "edit", "approve", "export"] },
    { name: "HR Coordinator", description: "Manages workers, documents and workforce compliance.", permissions: ["view", "create", "edit", "export"] },
    { name: "Finance Manager", description: "Owns invoicing, payables, payroll approval and financial reports.", permissions: ["view", "create", "edit", "approve", "export"] },
    { name: "Payroll Officer", description: "Prepares payroll runs and WPS files for review.", permissions: ["view", "create", "edit", "export"] },
    { name: "Site Supervisor", description: "Marks attendance and submits timesheets for assigned sites.", permissions: ["view", "create"] },
    { name: "Auditor (read only)", description: "Read-only access for internal and external audit.", permissions: ["view", "export"] },
  ];
  const roles: Role[] = roleSeed.map((role, index) => ({
    id: `role-${seq(index + 1)}`,
    name: role.name,
    description: role.description,
    users: 0,
    system: index === 0,
    permissions: Object.fromEntries(
      moduleList.map((module) => [
        module,
        role.permissions.filter(() =>
          role.name === "Owner / Admin"
            ? true
            : module === "Settings"
              ? role.name === "Operations Manager"
              : true,
        ),
      ]),
    ),
  }));

  const userSeed = [
    ["Nadia Al Mansoori", "nadia.almansoori@nizam.example.sa", "Operations Director", 0],
    ["Omar Farooq", "omar.farooq@nizam.example.sa", "Finance Manager", 3],
    ["Maha Al Suwaidi", "maha.alsuwaidi@nizam.example.sa", "HR Coordinator", 2],
    ["Faisal Khan", "faisal.khan@nizam.example.sa", "Payroll Officer", 4],
    ["Vinod Thomas", "vinod.thomas@nizam.example.sa", "Site Supervisor", 5],
    ["Aisha Al Nuaimi", "aisha.alnuaimi@nizam.example.sa", "Operations Manager", 1],
    ["James Fernandes", "james.fernandes@nizam.example.sa", "External Auditor", 6],
    ["Sara Ibrahim", "sara.ibrahim@nizam.example.sa", "HR Coordinator", 2],
    ["Rashid Al Hammadi", "rashid.alhammadi@nizam.example.sa", "Project Manager", 1],
    ["Leena Mathew", "leena.mathew@nizam.example.sa", "Finance Executive", 3],
  ] as const;
  const users: User[] = userSeed.map(([name, email, , roleIndex], index) => ({
    id: `usr-${seq(index + 1)}`,
    companyId: companies[index % 3].id,
    name,
    email,
    phone: `+971 5${index % 6}${String(2204100 + index * 5511).slice(0, 6)}`,
    roleId: roles[roleIndex].id,
    status: index === 9 ? "Invited" : index === 7 ? "Suspended" : "Active",
    lastActive: date(2026, 12, 8 - (index % 7)),
    joinedAt: date(2024 + (index % 2), 1 + (index % 12), 5 + ((index * 3) % 22)),
  }));
  roles.forEach((role) => {
    role.users = users.filter((user) => user.roleId === role.id).length;
  });

  /* ── Notifications ── */
  const notifications: NotificationItem[] = [
    { id: "ntf-001", companyId: "co-01", title: "12 Iqamas expiring within 30 days", description: "Renewal follow-up required for workers on Marina Tower Phase 2.", category: "Documents", priority: "High", date: "2026-12-09T08:12:00", read: false, href: "/document-expiry-reports" },
    { id: "ntf-002", companyId: "co-01", title: "November timesheets awaiting approval", description: "38 submitted timesheets are pending operations review.", category: "Timesheets", priority: "High", date: "2026-12-09T07:40:00", read: false, href: "/timesheets" },
    { id: "ntf-003", companyId: "co-01", title: "Invoice INV-26-1018 is overdue", description: "Gulf Horizon Contracting invoice is 12 days past due.", category: "Finance", priority: "High", date: "2026-12-08T15:20:00", read: false, href: "/invoices" },
    { id: "ntf-004", companyId: "co-01", title: "December payroll run not started", description: "Payroll cutoff is 24 December. 42 draft lines exist.", category: "Payroll", priority: "Normal", date: "2026-12-08T09:05:00", read: false, href: "/payroll" },
    { id: "ntf-005", companyId: "co-01", title: "Vendor bill VB-26-407 due in 5 days", description: "Al Safa Industrial Supply — SAR 12,600 payable.", category: "Finance", priority: "Normal", date: "2026-12-07T11:00:00", read: true, href: "/vendor-bills" },
    { id: "ntf-006", companyId: "co-01", title: "Absence spike at Zone A site", description: "9 absences recorded at ST-803 yesterday.", category: "Attendance", priority: "Normal", date: "2026-12-07T08:15:00", read: true, href: "/attendance" },
    { id: "ntf-007", companyId: "co-01", title: "Visa renewals completed", description: "6 workers received renewed residency documents.", category: "Documents", priority: "Low", date: "2026-12-06T16:30:00", read: true, href: "/worker-documents" },
    { id: "ntf-008", companyId: "co-02", title: "Contract CTR-26-405 expiring soon", description: "Diriyah Gate Residences contract ends 31 December 2026.", category: "Finance", priority: "Normal", date: "2026-12-06T10:00:00", read: false, href: "/contracts" },
    { id: "ntf-009", companyId: "co-02", title: "Payroll WPS batch confirmed", description: "November WPS file was confirmed by the bank mock feed.", category: "Payroll", priority: "Low", date: "2026-12-05T14:45:00", read: true, href: "/payroll" },
    { id: "ntf-010", companyId: "co-03", title: "New quotation accepted", description: "QT-26-458 accepted by Sahara Builders LLC.", category: "Finance", priority: "Normal", date: "2026-12-05T09:20:00", read: false, href: "/quotations" },
    { id: "ntf-011", companyId: "co-03", title: "System maintenance window", description: "Prototype data services paused on 20 December 02:00–04:00 AST.", category: "System", priority: "Low", date: "2026-12-04T18:00:00", read: true, href: "/notifications" },
    { id: "ntf-012", companyId: "co-01", title: "Invoice due reminder", description: "3 client invoices mature within 7 days.", category: "Finance", priority: "Normal", date: "2026-12-04T08:30:00", read: false, href: "/outstanding-reports" },
  ];

  /* ── Audit logs ── */
  const actions = ["Created", "Updated", "Approved", "Rejected", "Exported", "Payment recorded", "Status changed", "Document uploaded"];
  const modules = ["Workers", "Timesheets", "Invoices", "Payroll", "Projects", "Expenses", "Assignments", "Attendance", "Contracts"];
  const auditLogs: AuditLog[] = Array.from({ length: 64 }, (_, index) => ({
    id: `log-${seq(index + 1)}`,
    companyId: companies[index % 3].id,
    date: `2026-12-${String(9 - (index % 8)).padStart(2, "0")}T${String(8 + (index % 10)).padStart(2, "0")}:${String((index * 7) % 60).padStart(2, "0")}:00`,
    user: ["Nadia Al Mansoori", "Omar Farooq", "Faisal Khan", "Maha Al Suwaidi", "System"][index % 5],
    action: actions[index % actions.length],
    module: modules[index % modules.length],
    record: ["WRK-10248", "INV-26-1018", "November timesheet", "PRJ-26-106", "EX-26-823", "VB-26-407"][index % 6],
    ip: `10.14.${(index % 20) + 1}.${((index * 13) % 240) + 10}`,
    details: [
      "Updated employment details and bank information.",
      "Reviewed and approved the submitted record.",
      "Changed due date and payment terms.",
      "Exported the filtered report to CSV.",
      "Updated the assignment status and shift.",
      "Uploaded a renewed compliance document.",
    ][index % 6],
  }));

  /* ── Document settings ── */
  const documentTypes: DocumentType[] = [
    { id: "dt-001", name: "Iqama", category: "Identity", required: true, trackExpiry: true, expiryWarningDays: 60, verificationRequired: true, numberingPrefix: "EID", template: "Standard compliance", status: "Active" },
    { id: "dt-002", name: "Passport", category: "Travel", required: true, trackExpiry: true, expiryWarningDays: 90, verificationRequired: true, numberingPrefix: "PP", template: "Standard compliance", status: "Active" },
    { id: "dt-003", name: "Residence Visa", category: "Residency", required: true, trackExpiry: true, expiryWarningDays: 60, verificationRequired: true, numberingPrefix: "VS", template: "Standard compliance", status: "Active" },
    { id: "dt-004", name: "Work Permit", category: "Employment", required: true, trackExpiry: true, expiryWarningDays: 30, verificationRequired: true, numberingPrefix: "LC", template: "HR record", status: "Active" },
    { id: "dt-005", name: "Medical Certificate", category: "Health", required: true, trackExpiry: true, expiryWarningDays: 30, verificationRequired: false, numberingPrefix: "MC", template: "Health record", status: "Active" },
    { id: "dt-006", name: "Health Insurance", category: "Insurance", required: true, trackExpiry: true, expiryWarningDays: 45, verificationRequired: false, numberingPrefix: "IN", template: "Insurance record", status: "Active" },
    { id: "dt-007", name: "Driving Licence", category: "Licence", required: false, trackExpiry: true, expiryWarningDays: 30, verificationRequired: true, numberingPrefix: "DL", template: "Licence record", status: "Active" },
    { id: "dt-008", name: "Employment Contract", category: "Employment", required: false, trackExpiry: false, expiryWarningDays: 0, verificationRequired: false, numberingPrefix: "EC", template: "HR record", status: "Active" },
    { id: "dt-009", name: "Safety Training Certificate", category: "Training", required: false, trackExpiry: true, expiryWarningDays: 30, verificationRequired: true, numberingPrefix: "ST", template: "Training record", status: "Active" },
    { id: "dt-010", name: "Trade Skill Certificate", category: "Training", required: false, trackExpiry: false, expiryWarningDays: 0, verificationRequired: true, numberingPrefix: "TS", template: "Training record", status: "Inactive" },
  ];

  const numberingSeries: NumberingSeries[] = [
    { id: "ns-001", document: "Quotation", prefix: "QT-26-", nextNumber: 477, padding: 3, suffix: "", resetAnnually: true },
    { id: "ns-002", document: "Client Purchase Order", prefix: "PO-26-", nextNumber: 2223, padding: 4, suffix: "", resetAnnually: true },
    { id: "ns-003", document: "Delivery Note", prefix: "DN-26-", nextNumber: 328, padding: 3, suffix: "", resetAnnually: true },
    { id: "ns-004", document: "Tax Invoice", prefix: "INV-26-", nextNumber: 1033, padding: 4, suffix: "", resetAnnually: true },
    { id: "ns-005", document: "Receipt Voucher", prefix: "RCT-26-", nextNumber: 629, padding: 3, suffix: "", resetAnnually: true },
    { id: "ns-006", document: "Credit Note", prefix: "CN-26-", nextNumber: 109, padding: 3, suffix: "", resetAnnually: true },
    { id: "ns-007", document: "Vendor Bill", prefix: "VB-26-", nextNumber: 425, padding: 3, suffix: "", resetAnnually: true },
    { id: "ns-008", document: "Vendor Payment", prefix: "VP-26-", nextNumber: 517, padding: 3, suffix: "", resetAnnually: true },
    { id: "ns-009", document: "Expense Voucher", prefix: "EX-26-", nextNumber: 835, padding: 3, suffix: "", resetAnnually: true },
    { id: "ns-010", document: "Worker Code", prefix: "WRK-", nextNumber: 10336, padding: 5, suffix: "", resetAnnually: false },
  ];

  const holidays = [
    { id: "hol-01", name: "Founding Day", date: "2026-02-22", type: "Public holiday" },
    { id: "hol-02", name: "Eid Al Fitr", date: "2026-03-20", type: "Public holiday" },
    { id: "hol-03", name: "Eid Al Fitr (day 2)", date: "2026-03-21", type: "Public holiday" },
    { id: "hol-04", name: "Eid Al Adha", date: "2026-05-27", type: "Public holiday" },
    { id: "hol-05", name: "Eid Al Adha (day 2)", date: "2026-05-28", type: "Public holiday" },
    { id: "hol-06", name: "Islamic New Year", date: "2026-06-17", type: "Public holiday" },
    { id: "hol-07", name: "Prophet Muhammad's Birthday", date: "2026-08-26", type: "Public holiday" },
    { id: "hol-08", name: "Saudi National Day", date: "2026-09-23", type: "Public holiday" },
    { id: "hol-09", name: "Saudi National Day (day 2)", date: "2026-09-24", type: "Public holiday" },
  ];

  return {
    companies,
    settings,
    designations,
    workers,
    workerDocuments,
    clients,
    projects,
    sites,
    contracts,
    vendors,
    assignments,
    attendance,
    timesheets,
    payroll,
    advances,
    payrollComponents,
    quotations,
    purchaseOrders,
    deliveryNotes,
    invoices,
    receipts,
    creditNotes,
    expenses,
    vendorBills,
    vendorPayments,
    roles,
    users,
    notifications,
    auditLogs,
    documentTypes,
    numberingSeries,
    holidays,
  };
}
