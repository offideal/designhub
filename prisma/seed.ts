/**
 * prisma/seed.ts
 *
 * Seeds:
 *   1. All 12 standard Finnish building disciplines
 *   2. One admin user (for local development only)
 *   3. One sample project with two disciplines assigned
 *
 * Run with:  npm run db:seed
 * Requires:  DATABASE_URL set in .env
 */

import { PrismaClient, UserRole, ProjectStatus } from "@prisma/client";

const prisma = new PrismaClient();

// ─────────────────────────────────────────────
// DISCIPLINE SEED DATA
//
// `code`        = ASCII-safe DB key (used in code, indexes, URLs)
// `displayCode` = human-readable code shown in UI (may contain ä, ö etc.)
// `name`        = English name
// `nameFi`      = Finnish name
// ─────────────────────────────────────────────

const disciplines = [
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
    // Stored as "SAH" in DB to avoid encoding issues in identifiers.
    // Displayed as "SÄH" everywhere in the UI.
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

  for (const d of disciplines) {
    await prisma.discipline.upsert({
      where: { code: d.code },
      update: {
        displayCode: d.displayCode,
        name: d.name,
        nameFi: d.nameFi,
        sortOrder: d.sortOrder,
        isActive: true,
      },
      create: {
        code: d.code,
        displayCode: d.displayCode,
        name: d.name,
        nameFi: d.nameFi,
        sortOrder: d.sortOrder,
        isActive: true,
      },
    });
  }

  console.log(`  ✓ ${disciplines.length} disciplines upserted`);
}

async function seedAdminUser() {
  console.log("Seeding admin user…");

  const admin = await prisma.user.upsert({
    where: { email: "admin@designhub.local" },
    update: {},
    create: {
      email: "admin@designhub.local",
      name: "Admin User",
      role: UserRole.ADMIN,
      isActive: true,
    },
  });

  console.log(`  ✓ Admin user: ${admin.email} (id: ${admin.id})`);
  return admin;
}

async function seedSampleProject(adminId: string) {
  console.log("Seeding sample project…");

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
      responsibleUserId: adminId,
      startDate: new Date("2024-01-15"),
      targetDate: new Date("2025-06-30"),
    },
  });

  console.log(`  ✓ Project: ${project.projectNumber} — ${project.name}`);

  // Assign ARK and RAK disciplines to the sample project
  const arkDiscipline = await prisma.discipline.findUnique({
    where: { code: "ARK" },
  });
  const rakDiscipline = await prisma.discipline.findUnique({
    where: { code: "RAK" },
  });

  if (arkDiscipline) {
    await prisma.projectDiscipline.upsert({
      where: {
        projectId_disciplineId: {
          projectId: project.id,
          disciplineId: arkDiscipline.id,
        },
      },
      update: {},
      create: {
        projectId: project.id,
        disciplineId: arkDiscipline.id,
        designerId: adminId, // admin is placeholder designer for seed
      },
    });
    console.log("  ✓ ARK discipline assigned");
  }

  if (rakDiscipline) {
    await prisma.projectDiscipline.upsert({
      where: {
        projectId_disciplineId: {
          projectId: project.id,
          disciplineId: rakDiscipline.id,
        },
      },
      update: {},
      create: {
        projectId: project.id,
        disciplineId: rakDiscipline.id,
      },
    });
    console.log("  ✓ RAK discipline assigned (no designer yet)");
  }

  return project;
}

async function main() {
  console.log("\nDesignHub — database seed\n");

  await seedDisciplines();
  const admin = await seedAdminUser();
  await seedSampleProject(admin.id);

  console.log("\n✓ Seed complete\n");
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
