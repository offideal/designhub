/**
 * prisma/seed.ts
 *
 * Seeds the development database with:
 *   1.  Admin user
 *   2.  Project manager user
 *   3.  Designer user
 *   4.  Client user
 *   5.  Read-only user
 *   6.  12 standard Finnish building disciplines
 *   7.  One demo project
 *   8.  Project disciplines (ARK + RAK + LVI assigned; others unassigned)
 *   9.  Five demo tasks
 *   10. Comments on two tasks
 *   11. Two demo file metadata rows
 *   12. One demo decision
 *
 * Run with:  npm run db:seed
 * Requires:  DATABASE_URL set in .env
 */

import {
  PrismaClient,
  UserRole,
  ProjectStatus,
  TaskStatus,
  TaskPriority,
  FileType,
  FileStatus,
  DecisionStatus,
  Visibility,
  CommentTargetType,
} from "@prisma/client";
import { hash } from "bcryptjs";

const prisma = new PrismaClient();

// ─────────────────────────────────────────────
// 1–5  USERS
// ─────────────────────────────────────────────

async function seedUsers() {
  console.log("Seeding users…");

  // All demo accounts share the same password for convenience
  const passwordHash = await hash("password123", 12);

  const admin = await prisma.user.upsert({
    where: { email: "admin@designhub.fi" },
    update: { passwordHash },
    create: {
      email: "admin@designhub.fi",
      name: "Admin User",
      role: UserRole.ADMIN,
      isActive: true,
      passwordHash,
    },
  });

  const pm = await prisma.user.upsert({
    where: { email: "pekka@designhub.fi" },
    update: { passwordHash },
    create: {
      email: "pekka@designhub.fi",
      name: "Pekka Mäkinen",
      role: UserRole.PROJECT_MANAGER,
      isActive: true,
      passwordHash,
    },
  });

  const designer = await prisma.user.upsert({
    where: { email: "aino@designhub.fi" },
    update: { passwordHash },
    create: {
      email: "aino@designhub.fi",
      name: "Aino Leinonen",
      role: UserRole.DESIGNER,
      isActive: true,
      passwordHash,
    },
  });

  const client = await prisma.user.upsert({
    where: { email: "marko@designhub.fi" },
    update: { passwordHash },
    create: {
      email: "marko@designhub.fi",
      name: "Marko Virtanen",
      role: UserRole.CLIENT,
      isActive: true,
      passwordHash,
    },
  });

  const viewer = await prisma.user.upsert({
    where: { email: "sari@designhub.fi" },
    update: { passwordHash },
    create: {
      email: "sari@designhub.fi",
      name: "Sari Korhonen",
      role: UserRole.READ_ONLY,
      isActive: true,
      passwordHash,
    },
  });

  console.log(
    `  ✓ 5 users: admin, pm (${pm.name}), designer (${designer.name}), client (${client.name}), viewer (${viewer.name})`,
  );

  return { admin, pm, designer, client, viewer };
}

// ─────────────────────────────────────────────
// 6  DISCIPLINES
// ─────────────────────────────────────────────

const DISCIPLINES = [
  {
    code: "ARK",
    displayCode: "ARK",
    name: "Architectural design",
    nameFi: "Arkkitehtisuunnittelu",
    sortOrder: 1,
  },
  {
    code: "RAK",
    displayCode: "RAK",
    name: "Structural design",
    nameFi: "Rakennesuunnittelu",
    sortOrder: 2,
  },
  {
    code: "GEO",
    displayCode: "GEO",
    name: "Geotechnical design",
    nameFi: "Geosuunnittelu",
    sortOrder: 3,
  },
  {
    code: "LVI",
    displayCode: "LVI",
    name: "HVAC and plumbing design",
    nameFi: "LVI-suunnittelu",
    sortOrder: 4,
  },
  {
    // Stored as "SAH" to avoid encoding issues in identifiers; displayed as "SÄH".
    code: "SAH",
    displayCode: "SÄH",
    name: "Electrical design",
    nameFi: "Sähkösuunnittelu",
    sortOrder: 5,
  },
  {
    code: "SPR",
    displayCode: "SPR",
    name: "Sprinkler design",
    nameFi: "Sprinklerilaitossuunnittelu",
    sortOrder: 6,
  },
  {
    code: "PALO",
    displayCode: "PALO",
    name: "Fire safety design",
    nameFi: "Paloturvallisuussuunnittelu",
    sortOrder: 7,
  },
  {
    code: "AKU",
    displayCode: "AKU",
    name: "Acoustic design",
    nameFi: "Akustiikkasuunnittelu",
    sortOrder: 8,
  },
  {
    code: "ENE",
    displayCode: "ENE",
    name: "Energy design",
    nameFi: "Energiasuunnittelu",
    sortOrder: 9,
  },
  {
    code: "PIHA",
    displayCode: "PIHA",
    name: "Yard and site design",
    nameFi: "Pihasuunnittelu",
    sortOrder: 10,
  },
  {
    code: "KUST",
    displayCode: "KUST",
    name: "Cost control",
    nameFi: "Kustannusvalvonta",
    sortOrder: 11,
  },
  {
    code: "HANK",
    displayCode: "HANK",
    name: "Procurement",
    nameFi: "Hankinta",
    sortOrder: 12,
  },
] as const;

async function seedDisciplines() {
  console.log("Seeding disciplines…");

  for (const d of DISCIPLINES) {
    await prisma.discipline.upsert({
      where: { code: d.code },
      update: {
        displayCode: d.displayCode,
        name: d.name,
        nameFi: d.nameFi,
        sortOrder: d.sortOrder,
        isActive: true,
      },
      create: { ...d, isActive: true },
    });
  }

  console.log(`  ✓ ${DISCIPLINES.length} disciplines upserted`);

  // Return a map of code → discipline for easy lookup
  const all = await prisma.discipline.findMany();
  return Object.fromEntries(all.map((d) => [d.code, d]));
}

// ─────────────────────────────────────────────
// 7  DEMO PROJECT
// ─────────────────────────────────────────────

async function seedProject(pmId: string) {
  console.log("Seeding demo project…");

  const project = await prisma.project.upsert({
    where: { projectNumber: "2024-001" },
    update: {},
    create: {
      projectNumber: "2024-001",
      name: "Mäkikatu Office Building",
      clientName: "Kiinteistö Oy Mäkikatu",
      location: "Helsinki, Finland",
      buildingType: "Office",
      status: ProjectStatus.ACTIVE,
      responsibleUserId: pmId,
      startDate: new Date("2024-01-15"),
      targetDate: new Date("2025-06-30"),
    },
  });

  console.log(`  ✓ Project ${project.projectNumber} — ${project.name}`);
  return project;
}

// ─────────────────────────────────────────────
// 8  PROJECT DISCIPLINES
// ─────────────────────────────────────────────

async function seedProjectDisciplines(
  projectId: string,
  designerId: string,
  disciplineMap: Record<string, { id: string }>,
) {
  console.log("Seeding project disciplines…");

  const assignments: { code: string; designerId?: string }[] = [
    { code: "ARK", designerId },   // designer assigned
    { code: "RAK", designerId },   // designer assigned
    { code: "LVI", designerId },   // designer assigned
    { code: "SAH" },               // unassigned
    { code: "GEO" },               // unassigned
  ];

  for (const a of assignments) {
    const disc = disciplineMap[a.code];
    if (!disc) continue;

    await prisma.projectDiscipline.upsert({
      where: {
        projectId_disciplineId: {
          projectId,
          disciplineId: disc.id,
        },
      },
      update: {},
      create: {
        projectId,
        disciplineId: disc.id,
        designerId: a.designerId ?? null,
      },
    });
  }

  console.log(`  ✓ ${assignments.length} disciplines assigned to project`);
}

// ─────────────────────────────────────────────
// 9  FIVE DEMO TASKS
// ─────────────────────────────────────────────

async function seedTasks(
  projectId: string,
  createdByUserId: string,
  assignedUserId: string,
  disciplineMap: Record<string, { id: string }>,
) {
  console.log("Seeding demo tasks…");

  const tasks = [
    {
      title: "Review architectural floor plans — revision 3",
      description:
        "Check all room dimensions and exit routes against the building permit drawings. Mark discrepancies as sub-tasks.",
      status: TaskStatus.IN_PROGRESS,
      priority: TaskPriority.HIGH,
      disciplineCode: "ARK",
      assignedUserId,
      dueDate: new Date("2024-09-15"),
    },
    {
      title: "Confirm structural beam sizes for floor 3",
      description:
        "RAK designer to verify that the steel beam cross-sections in the revised layout match the load calculations.",
      status: TaskStatus.OPEN,
      priority: TaskPriority.NORMAL,
      disciplineCode: "RAK",
      assignedUserId,
      dueDate: new Date("2024-09-30"),
    },
    {
      title: "HVAC shaft locations — coordination clash",
      description:
        "LVI and ARK shafts overlap on floors 2–4. Coordinate with both designers and update the IFC model.",
      status: TaskStatus.WAITING_FOR_OTHER_DISCIPLINE,
      priority: TaskPriority.CRITICAL,
      disciplineCode: "LVI",
      assignedUserId,
      dueDate: new Date("2024-08-31"),
    },
    {
      title: "Upload approved sprinkler drawings",
      description: "Rev B drawings approved by the fire authority on 2024-07-10. Upload to project files.",
      status: TaskStatus.RESOLVED,
      priority: TaskPriority.LOW,
      disciplineCode: "SPR",
      assignedUserId: null,
      dueDate: null,
    },
    {
      title: "Energy certificate — pre-application review",
      description:
        "Prepare the preliminary energy certificate for client review before the official submission.",
      status: TaskStatus.OPEN,
      priority: TaskPriority.NORMAL,
      disciplineCode: "ENE",
      assignedUserId,
      dueDate: new Date("2024-10-31"),
    },
  ];

  const created = [];

  for (const t of tasks) {
    const disc = disciplineMap[t.disciplineCode];

    const task = await prisma.task.create({
      data: {
        projectId,
        disciplineId: disc?.id ?? null,
        title: t.title,
        description: t.description,
        status: t.status,
        priority: t.priority,
        assignedUserId: t.assignedUserId ?? null,
        createdByUserId,
        dueDate: t.dueDate,
        visibility: Visibility.PROJECT_TEAM,
      },
    });

    created.push(task);
  }

  console.log(`  ✓ ${created.length} tasks created`);
  return created;
}

// ─────────────────────────────────────────────
// 10  COMMENTS ON TWO TASKS
// ─────────────────────────────────────────────

async function seedComments(
  tasks: { id: string }[],
  authorId: string,
  designerId: string,
  projectId: string,
) {
  console.log("Seeding comments…");

  const task1 = tasks[0];
  const task2 = tasks[2];

  if (!task1 || !task2) return;

  // Task 1: two-reply thread
  const rootComment = await prisma.comment.create({
    data: {
      taskId: task1.id,
      projectId,
      authorId,
      text: "Floor plan rev 3 looks good overall. The north exit is 10 cm too narrow — needs to be at least 120 cm per building code §32.",
      targetType: CommentTargetType.TASK,
      status: "OPEN",
      visibility: Visibility.PROJECT_TEAM,
    },
  });

  await prisma.comment.create({
    data: {
      taskId: task1.id,
      projectId,
      authorId: designerId,
      parentId: rootComment.id,
      text: "Noted. I'll widen the exit to 125 cm and upload rev 4 by Friday.",
      targetType: CommentTargetType.TASK,
      status: "OPEN",
      visibility: Visibility.PROJECT_TEAM,
    },
  });

  // Task 3 (HVAC clash): annotation comment with PDF position data
  await prisma.comment.create({
    data: {
      taskId: task2.id,
      projectId,
      authorId,
      text: "Clash visible on floor 3 drawing, sheet M-301, grid C4. LVI shaft overlaps ARK corridor by ~40 cm.",
      targetType: CommentTargetType.PDF_POSITION,
      targetData: {
        sheet: "M-301",
        page: 1,
        x: 342,
        y: 215,
        note: "Grid C4 — shaft overlap",
      },
      status: "OPEN",
      visibility: Visibility.PROJECT_TEAM,
    },
  });

  console.log("  ✓ 3 comments created (1 thread + 1 PDF annotation)");
}

// ─────────────────────────────────────────────
// 11  TWO DEMO FILES
// ─────────────────────────────────────────────

async function seedFiles(
  projectId: string,
  disciplineMap: Record<string, { id: string }>,
) {
  console.log("Seeding demo files…");

  const arkDisc = disciplineMap["ARK"];
  const lviDisc = disciplineMap["LVI"];

  const file1 = await prisma.file.create({
    data: {
      projectId,
      disciplineId: arkDisc?.id ?? null,
      name: "ARK-floor-plans-rev3.pdf",
      description: "Architectural floor plans — revision 3, all floors",
      fileType: FileType.PDF,
      status: FileStatus.IN_REVIEW,
      driveFileId: "1A2B3C4D5E6F_PLACEHOLDER",
      driveViewUrl: "https://drive.google.com/file/d/1A2B3C4D5E6F_PLACEHOLDER/view",
      visibility: Visibility.PROJECT_TEAM,
    },
  });

  // Add a version record for file1
  const version1 = await prisma.fileVersion.create({
    data: {
      fileId: file1.id,
      versionNumber: 3,
      label: "Rev C — issued for coordination",
      driveFileId: "1A2B3C4D5E6F_PLACEHOLDER",
      driveViewUrl: "https://drive.google.com/file/d/1A2B3C4D5E6F_PLACEHOLDER/view",
      fileSize: 4_250_000,
      notes: "Updated stairwell dimensions, widened north exit",
    },
  });

  // Patch currentVersionId
  await prisma.file.update({
    where: { id: file1.id },
    data: { currentVersionId: version1.id },
  });

  const file2 = await prisma.file.create({
    data: {
      projectId,
      disciplineId: lviDisc?.id ?? null,
      name: "LVI-HVAC-shafts-coordination.ifc",
      description: "IFC model for HVAC shaft coordination — floors 2–4",
      fileType: FileType.IFC,
      status: FileStatus.DRAFT,
      driveFileId: "7G8H9I0J_PLACEHOLDER",
      driveViewUrl: "https://drive.google.com/file/d/7G8H9I0J_PLACEHOLDER/view",
      visibility: Visibility.INTERNAL,
    },
  });

  const version2 = await prisma.fileVersion.create({
    data: {
      fileId: file2.id,
      versionNumber: 1,
      label: "Draft — initial export",
      driveFileId: "7G8H9I0J_PLACEHOLDER",
      fileSize: 12_800_000,
    },
  });

  await prisma.file.update({
    where: { id: file2.id },
    data: { currentVersionId: version2.id },
  });

  console.log(`  ✓ 2 files created (${file1.name}, ${file2.name})`);
  return [file1, file2];
}

// ─────────────────────────────────────────────
// 12  ONE DEMO DECISION
// ─────────────────────────────────────────────

async function seedDecision(projectId: string, createdById: string) {
  console.log("Seeding demo decision…");

  const decision = await prisma.decision.create({
    data: {
      projectId,
      title: "Facade material — brick vs. composite panel",
      description:
        "Client has requested cost comparison between traditional brick facade and modern composite panel system. Decision required before ARK can finalise the exterior drawings.",
      status: DecisionStatus.OPEN,
      createdById,
      dueDate: new Date("2024-09-01"),
      visibility: Visibility.PROJECT_TEAM,
    },
  });

  console.log(`  ✓ Decision: "${decision.title}"`);
  return decision;
}

// ─────────────────────────────────────────────
// VERIFY
// ─────────────────────────────────────────────

async function verifyDemoProject() {
  console.log("\nVerifying demo project query…");

  const project = await prisma.project.findUnique({
    where: { projectNumber: "2024-001" },
    include: {
      responsibleUser: { select: { name: true, role: true } },
      disciplines: {
        include: {
          discipline: { select: { displayCode: true, nameFi: true } },
          designer: { select: { name: true } },
        },
        orderBy: { discipline: { sortOrder: "asc" } },
      },
      tasks: {
        select: { title: true, status: true, priority: true },
        orderBy: { createdAt: "asc" },
      },
      files: {
        select: { name: true, fileType: true, status: true },
      },
      decisions: {
        select: { title: true, status: true },
      },
    },
  });

  if (!project) throw new Error("Demo project not found!");

  console.log(`\n  Project: ${project.projectNumber} — ${project.name}`);
  console.log(`  Status:  ${project.status}`);
  console.log(`  PM:      ${project.responsibleUser?.name ?? "—"}`);
  console.log(`\n  Disciplines (${project.disciplines.length}):`);
  for (const pd of project.disciplines) {
    console.log(
      `    ${pd.discipline.displayCode.padEnd(6)} ${pd.discipline.nameFi.padEnd(30)} designer: ${pd.designer?.name ?? "—"}`,
    );
  }
  console.log(`\n  Tasks (${project.tasks.length}):`);
  for (const t of project.tasks) {
    console.log(`    [${t.priority.padEnd(8)}] [${t.status.padEnd(30)}] ${t.title}`);
  }
  console.log(`\n  Files (${project.files.length}):`);
  for (const f of project.files) {
    console.log(`    ${f.fileType.padEnd(6)} ${f.status.padEnd(12)} ${f.name}`);
  }
  console.log(`\n  Decisions (${project.decisions.length}):`);
  for (const d of project.decisions) {
    console.log(`    [${d.status}] ${d.title}`);
  }
}

// ─────────────────────────────────────────────
// MAIN
// ─────────────────────────────────────────────

async function main() {
  console.log("\nDesignHub — database seed\n");

  const { pm, designer } = await seedUsers();
  const disciplineMap = await seedDisciplines();
  const project = await seedProject(pm.id);
  await seedProjectDisciplines(project.id, designer.id, disciplineMap);
  const tasks = await seedTasks(project.id, pm.id, designer.id, disciplineMap);
  await seedComments(tasks, pm.id, designer.id, project.id);
  await seedFiles(project.id, disciplineMap);
  await seedDecision(project.id, pm.id);

  await verifyDemoProject();

  console.log("\n✓ Seed complete\n");
}

main()
  .catch((error) => {
    console.error("\nSeed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
