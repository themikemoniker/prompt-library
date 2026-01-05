import { PromptVisibility } from "@prisma/client";

import { prisma } from "@/lib/prisma";

async function main() {
  const existing = await prisma.prompt.count();
  if (existing > 0) {
    console.log("Database already seeded");
    return;
  }

  const admin = await prisma.user.create({
    data: {
      email: "demo@example.com",
      name: "Demo Admin",
      role: "ADMIN",
    },
  });

  await prisma.prompt.create({
    data: {
      title: "Getting started with Prompt Library",
      summary: "Example prompt showcasing markdown, tags, and metadata.",
      content:
        "## Welcome\n\nUse this prompt as a starting point. Update it or delete it once the app is configured.",
      visibility: PromptVisibility.PUBLIC,
      ownerId: admin.id,
      modelProvider: "openai",
      modelType: "text",
      modelName: "gpt-4o-mini",
      stats: {
        create: {},
      },
      tags: {
        create: [
          {
            tag: {
              create: {
                name: "welcome",
                slug: "welcome",
                createdById: admin.id,
              },
            },
          },
        ],
      },
    },
  });

  console.log("Seed data created");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
