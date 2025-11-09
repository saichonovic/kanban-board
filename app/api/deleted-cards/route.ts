import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { withAuth, JWTPayload } from "@/lib/auth";

const prisma = new PrismaClient();

/**
 * GET /api/deleted-cards - Get all deleted cards for the current user
 */
async function getHandler(
  request: NextRequest,
  user: JWTPayload
): Promise<NextResponse> {
  try {
    // Get all deleted cards for the user's boards
    const deletedCards = await prisma.card.findMany({
      where: {
        deletedAt: { not: null },
        column: {
          board: {
            userId: user.userId,
          },
        },
      },
      include: {
        column: {
          include: {
            board: true,
          },
        },
        notes: {
          orderBy: { createdAt: "desc" },
        },
      },
      orderBy: { deletedAt: "desc" },
    });

    return NextResponse.json({ cards: deletedCards }, { status: 200 });
  } catch (error) {
    console.error("Get deleted cards error:", error);
    return NextResponse.json(
      { error: "Failed to fetch deleted cards" },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

export async function GET(request: NextRequest) {
  return withAuth(request, getHandler);
}
