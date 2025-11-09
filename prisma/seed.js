import prisma from "../src/prismaClient.js";
const main = async () => {
  const roles = ["Admin", "Manager", "Employee"];
  for (const roleName in roles) {
    await prisma.role.upsert({
      where: { name: roleName },
      update: {},
      create: { name: roleName },
    });
  }
  console.log("Role seeded successfully ");
};

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
