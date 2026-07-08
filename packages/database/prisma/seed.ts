import { PrismaClient, StatutUtilisateur, TypeHopital, ClassificationMedecin } from '../src/generated/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding (French version)...');

  // 1. SEED ROLES
  console.log('Seeding Roles...');
  const adminRole = await prisma.role.upsert({
    where: { nom: 'ADMIN' },
    update: {},
    create: {
      nom: 'ADMIN',
      description: 'System Administrator with full master access.',
    },
  });

  const managerRole = await prisma.role.upsert({
    where: { nom: 'MANAGER' },
    update: {},
    create: {
      nom: 'MANAGER',
      description: 'Regional Sales Manager overseeing representatives and territories.',
    },
  });

  const repRole = await prisma.role.upsert({
    where: { nom: 'REPRESENTATIVE' },
    update: {},
    create: {
      nom: 'REPRESENTATIVE',
      description: 'Medical Representative conducting field visits.',
    },
  });

  const auditorRole = await prisma.role.upsert({
    where: { nom: 'AUDITOR' },
    update: {},
    create: {
      nom: 'AUDITOR',
      description: 'Compliance Auditor verifying representative field operations.',
    },
  });

  // 2. SEED PERMISSIONS
  console.log('Seeding Permissions...');
  const permissions = [
    { nom: 'view_dashboard', description: 'Access dashboard analytics.' },
    { nom: 'manage_users', description: 'Create and update system users.' },
    { nom: 'manage_products', description: 'Create and update product catalogs.' },
    { nom: 'manage_visits', description: 'Create, edit, and cancel visits.' },
    { nom: 'perform_audit', description: 'Assign and conduct audit missions.' },
    { nom: 'view_gps_history', description: 'Track representative location history.' },
    { nom: 'view_reports', description: 'Access and download analytics reports.' },
  ];

  const dbPermissions = [];
  for (const perm of permissions) {
    const dbPerm = await prisma.permission.upsert({
      where: { nom: perm.nom },
      update: {},
      create: perm,
    });
    dbPermissions.push(dbPerm);
  }

  // 3. ROLE-PERMISSION BINDINGS
  console.log('Binding Role Permissions...');
  // Bind all permissions to Admin
  for (const perm of dbPermissions) {
    await prisma.rolePermission.upsert({
      where: {
        roleId_permissionId: {
          roleId: adminRole.id,
          permissionId: perm.id,
        },
      },
      update: {},
      create: {
        roleId: adminRole.id,
        permissionId: perm.id,
      },
    });
  }

  // Manager Permissions: Dashboard, Products, Visits, Reports
  const managerPerms = dbPermissions.filter(p => 
    ['view_dashboard', 'manage_products', 'manage_visits', 'view_gps_history', 'view_reports'].includes(p.nom)
  );
  for (const perm of managerPerms) {
    await prisma.rolePermission.upsert({
      where: {
        roleId_permissionId: {
          roleId: managerRole.id,
          permissionId: perm.id,
        },
      },
      update: {},
      create: {
        roleId: managerRole.id,
        permissionId: perm.id,
      },
    });
  }

  // Representative Permissions: Dashboard, Visits
  const repPerms = dbPermissions.filter(p => 
    ['view_dashboard', 'manage_visits'].includes(p.nom)
  );
  for (const perm of repPerms) {
    await prisma.rolePermission.upsert({
      where: {
        roleId_permissionId: {
          roleId: repRole.id,
          permissionId: perm.id,
        },
      },
      update: {},
      create: {
        roleId: repRole.id,
        permissionId: perm.id,
      },
    });
  }

  // Auditor Permissions: Dashboard, Perform Audit
  const auditorPerms = dbPermissions.filter(p => 
    ['view_dashboard', 'perform_audit', 'view_gps_history'].includes(p.nom)
  );
  for (const perm of auditorPerms) {
    await prisma.rolePermission.upsert({
      where: {
        roleId_permissionId: {
          roleId: auditorRole.id,
          permissionId: perm.id,
        },
      },
      update: {},
      create: {
        roleId: auditorRole.id,
        permissionId: perm.id,
      },
    });
  }

  // 4. SEED GEOGRAPHY
  console.log('Seeding Geographical Zones...');
  const regionIDF = await prisma.region.upsert({
    where: { nom: 'Île-de-France' },
    update: {},
    create: {
      nom: 'Île-de-France',
      code: 'IDF',
    },
  });

  const districtParis = await prisma.district.create({
    data: {
      nom: 'Paris District',
      regionId: regionIDF.id,
    },
  });

  const zoneParisCentre = await prisma.zone.create({
    data: {
      nom: 'Paris Centre',
      districtId: districtParis.id,
    },
  });

  // 5. SEED LABORATORIES & CATEGORIES
  console.log('Seeding Laboratories and Categories...');
  const labSanofi = await prisma.laboratoire.upsert({
    where: { nom: 'Sanofi' },
    update: {},
    create: {
      nom: 'Sanofi',
      code: 'SNF',
      infosContact: 'Sanofi global support client assistance.',
    },
  });

  const catCardio = await prisma.categorieProduit.upsert({
    where: { nom: 'Cardiology' },
    update: {},
    create: {
      nom: 'Cardiology',
      description: 'Medication targeting heart disease and hypertension.',
    },
  });

  // 6. SEED PRODUCTS
  console.log('Seeding Products...');
  const prodCardio = await prisma.produit.upsert({
    where: { sku: 'CARD-AP-092' },
    update: {},
    create: {
      nom: 'Aprovel 150mg',
      description: 'Aprovel is used to treat high blood pressure (essential hypertension).',
      sku: 'CARD-AP-092',
      prix: 24.50,
      surOrdonnance: true,
      categorieId: catCardio.id,
      labId: labSanofi.id,
    },
  });

  // 7. SEED USERS
  console.log('Seeding Default Users...');
  // Pre-hashed password for 'password123'
  const defaultPasswordHash = '$2b$10$Ep.mP3wE2U5sBwY1G12345uK8X9hT21234.56789.abcdefghij'; 

  const adminUser = await prisma.utilisateur.upsert({
    where: { email: 'admin@gestd.com' },
    update: {},
    create: {
      email: 'admin@gestd.com',
      motDePasseHash: defaultPasswordHash,
      nom: 'Admin System',
      statut: StatutUtilisateur.ACTIF,
      roleId: adminRole.id,
    },
  });

  const repUser = await prisma.utilisateur.upsert({
    where: { email: 'rep@gestd.com' },
    update: {},
    create: {
      email: 'rep@gestd.com',
      motDePasseHash: defaultPasswordHash,
      nom: 'Jean Representative',
      statut: StatutUtilisateur.ACTIF,
      roleId: repRole.id,
    },
  });

  // 8. SEED STAKEHOLDERS (Hospital, Doctor)
  console.log('Seeding Stakeholders...');
  const hospitalNecker = await prisma.hopital.create({
    data: {
      nom: 'Hôpital Necker - Enfants Malades',
      type: TypeHopital.PUBLIC,
      adresse: '149 Rue de Sèvres, 75015 Paris',
      latitude: 48.8449,
      longitude: 2.3168,
      zoneId: zoneParisCentre.id,
    },
  });

  const drDupont = await prisma.medecin.create({
    data: {
      nom: 'Dr. Marc Dupont',
      specialite: 'Cardiology',
      classification: ClassificationMedecin.A,
      heureVisitePreferee: '14:30',
      email: 'marc.dupont@necker.fr',
      telephone: '+33144494000',
      hopitalId: hospitalNecker.id,
      zoneId: zoneParisCentre.id,
    },
  });

  // 9. SEED GAMIFICATION BADGES
  console.log('Seeding Badges...');
  await prisma.badge.upsert({
    where: { nom: 'First Check-in' },
    update: {},
    create: {
      nom: 'First Check-in',
      description: 'Awarded after performing your first geolocation verified check-in.',
      urlIcone: '/badges/first_checkin.png',
    },
  });

  console.log('🎉 Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
