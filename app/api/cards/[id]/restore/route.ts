import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { withAuth, JWTPayload } from "@/lib/auth";

const prisma = new PrismaClient();

/**
 * POST /api/cards/[id]/restore - Restore a soft-deleted card
 */
async function postHandler(
  request: NextRequest,
  user: JWTPayload,
  { params }: { params: { id: string } }
): Promise<NextResponse> {
  try {
    const { id } = await Promise.resolve(params);

    // Get the deleted card and verify ownership
    const card = await prisma.card.findUnique({
      where: { id },
      include: {
        column: {
          include: {
            board: true,
          },
        },
      },
    });

    if (!card) {
      return NextResponse.json({ error: "Card not found" }, { status: 404 });
    }

    if (!card.deletedAt) {
      return NextResponse.json(
        { error: "Card is not deleted" },
        { status: 400 }
      );
    }

    if (card.column.board.userId !== user.userId) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 403 }
      );
    }

    // Check if the original column still exists
    const originalColumn = await prisma.column.findUnique({
      where: { id: card.columnId },
    });

    if (!originalColumn) {
      return NextResponse.json(
        {
          error: "Original column no longer exists",
          code: "COLUMN_NOT_FOUND",
        },
        { status: 400 }
      );
    }

    // Restore the card by clearing the deletedAt timestamp
    const restoredCard = await prisma.card.update({
      where: { id },
      data: {
        deletedAt: null,
      },
      include: {
        column: {
          include: {
            board: true,
          },
        },
        notes: true,
      },
    });

    return NextResponse.json(
      { message: "Card restored successfully", card: restoredCard },
      { status: 200 }
    );
  } catch (error) {
    console.error("Restore card error:", error);
    return NextResponse.json(
      { error: "Failed to restore card" },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  return withAuth(request, (req, user) => postHandler(req, user, { params }));
}
