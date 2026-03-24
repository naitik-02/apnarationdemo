import redis from "@/lib/redis";

export async function GET() {
  const cached = await redis.get("product:settings");

  if (cached) {
    return NextResponse.json(JSON.parse(cached));
  }

  const settings = await prisma.productSettings.findUnique({
    where: { id: 1 },
  });

  await redis.set(
    "product:settings",
    JSON.stringify(settings),
    "EX",
    3600
  );

  return NextResponse.json(settings || {});
}
