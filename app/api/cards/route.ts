import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { withAuth, JWTPayload } from "@/lib/auth";

const prisma = new PrismaClient();

/**
 * POST /api/cards - Create a new card
 */
async function postHandler(
  request: NextRequest,
  user: JWTPayload
): Promise<NextResponse> {
  try {
    const { title, description, columnId, dueDate } = await request.json();

    if (!title || title.trim().length === 0) {
      return NextResponse.json(
        { error: "Card title is required" },
        { status: 400 }
      );
    }

    if (!columnId) {
      return NextResponse.json(
        { error: "Column ID is required" },
        { status: 400 }
      );
    }

    // Verify column exists and user owns the board
    const column = await prisma.column.findUnique({
      where: { id: columnId },
      include: { board: true },
    });

    if (!column) {
      return NextResponse.json(
        { error: "Column not found" },
        { status: 404 }
      );
    }

    if (column.board.userId !== user.userId) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 403 }
      );
    }

    // Get the next order number
    const cardCount = await prisma.card.count({
      where: { columnId },
    });

    // Create card
    const card = await prisma.card.create({
      data: {
        title: title.trim(),
        description: description?.trim(),
        columnId,
        order: cardCount,
        dueDate: dueDate ? new Date(dueDate) : null,
      },
      include: {
        notes: true,
        reminders: true,
      },
    });

    // Create default reminders if dueDate is set
    if (dueDate) {
      const dueDateObj = new Date(dueDate);
      await prisma.reminder.createMany({
        data: [
          {
            cardId: card.id,
            type: "1h_before",
          },
          {
            cardId: card.id,
            type: "1d_before",
          },
        ],
        skipDuplicates: true,
      });
    }

    return NextResponse.json(
      { message: "Card created successfully", card },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create card error:", error);
    return NextResponse.json(
      { error: "Failed to create card" },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

/**
 * PATCH /api/cards - Bulk update cards (for reordering)
 */
async function patchHandler(
  request: NextRequest,
  user: JWTPayload
): Promise<NextResponse> {
  try {
    const { updates } = await request.json();

    if (!Array.isArray(updates) || updates.length === 0) {
      return NextResponse.json(
        { error: "Updates array is required" },
        { status: 400 }
      );
    }

    // Update all cards
    const results = await Promise.all(
      updates.map(async (update: { id: string; columnId?: string; order: number }) => {
        const data: any = { order: update.order };
        if (update.columnId) {
          data.columnId = update.columnId;
        }

        return prisma.card.update({
          where: { id: update.id },
          data,
          include: {
            notes: true,
          },
        });
      })
    );

    return NextResponse.json(
      { message: "Cards updated successfully", cards: results },
      { status: 200 }
    );
  } catch (error) {
    console.error("Bulk update cards error:", error);
    return NextResponse.json(
      { error: "Failed to update cards" },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

export async function POST(request: NextRequest) {
  return withAuth(request, postHandler);
}

export async function PATCH(request: NextRequest) {
  return withAuth(request, patchHandler);
}
