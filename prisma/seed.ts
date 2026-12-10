import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const categories = [
    'Ruang Kelas',
    'Elektronik',
    'Toilet',
    'Laboratorium',
    'Infrastruktur',
    'Kebersihan',
    'Jaringan Internet',
    'Fasilitas Umum',
  ];

  for (const name of categories) {
    await prisma.reportCategory.upsert({
      where: { name },
      update: {},
      create: { name },
    });
  }

  console.log('Kategori SIGAP berhasil ditambahkan!');
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
