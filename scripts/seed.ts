import { prisma } from "../lib/db"

async function main() {
  const c = await prisma.course.upsert({
    where: { id: "seed-course" },
    update: {},
    create: {
      id: "seed-course",
      name: "Demo Course",
      tz: "America/New_York",
    },
  })
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const sheet = await prisma.teeSheet.create({
    data: { courseId: c.id, date: today },
  })
  const start = new Date(today)
  start.setHours(7, 0, 0, 0)
  const slots = []
  for (let i = 0; i < (11 * 60) / 10; i++) {
    const t = new Date(start.getTime() + i * 10 * 60 * 1000)
    slots.push({
      teeSheetId: sheet.id,
      startTime: t,
      capacity: 4,
      priceCents: 4500,
      status: "OPEN" as const,
    })
  }
  await prisma.timeSlot.createMany({ data: slots })
  console.log("Seeded", slots.length, "slots")
}

main()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })


