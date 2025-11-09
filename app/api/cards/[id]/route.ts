import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { withAuth, JWTPayload } from "@/lib/auth";

const prisma = new PrismaClient();

/**
 * PATCH /api/cards/[id] - Update a card
 */
async function patchHandler(
  request: NextRequest,
  user: JWTPayload,
  { params }: { params: { id: string } }
): Promise<NextResponse> {
  try {
    const { id } = await Promise.resolve(params);
    const { title, description, columnId, order, dueDate } = await request.json();

    // Get card and verify ownership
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

    if (card.column.board.userId !== user.userId) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 403 }
      );
    }

    // Update card
    const updatedCard = await prisma.card.update({
      where: { id },
      data: {
        ...(title && { title: title.trim() }),
        ...(description !== undefined && { description: description?.trim() || null }),
        ...(columnId && { columnId }),
        ...(order !== undefined && { order }),
        ...(dueDate !== undefined && { dueDate: dueDate ? new Date(dueDate) : null }),
      },
      include: {
        notes: true,
        reminders: true,
      },
    });

    // Update reminders if dueDate changed
    if (dueDate !== undefined) {
      if (dueDate) {
        // Create new reminders if they don't exist
        await prisma.reminder.createMany({
          data: [
            {
              cardId: id,
              type: "1h_before",
            },
            {
              cardId: id,
              type: "1d_before",
            },
          ],
          skipDuplicates: true,
        });
      } else {
        // Delete all reminders if dueDate is cleared
        await prisma.reminder.deleteMany({
          where: { cardId: id },
        });
      }
    }

    return NextResponse.json(
      { message: "Card updated successfully", card: updatedCard },
      { status: 200 }
    );
  } catch (error) {
    console.error("Update card error:", error);
    return NextResponse.json(
      { error: "Failed to update card" },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

/**
 * DELETE /api/cards/[id] - Delete a card
 */
async function deleteHandler(
  request: NextRequest,
  user: JWTPayload,
  { params }: { params: { id: string } }
): Promise<NextResponse> {
  try {
    const { id } = await Promise.resolve(params);

    // Get card and verify ownership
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

    if (card.column.board.userId !== user.userId) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 403 }
      );
    }

    // Delete card (cascades to notes)
    await prisma.card.delete({
      where: { id },
    });

    return NextResponse.json(
      { message: "Card deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Delete card error:", error);
    return NextResponse.json(
      { error: "Failed to delete card" },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  return withAuth(request, (req, user) => patchHandler(req, user, { params }));
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  return withAuth(request, (req, user) => deleteHandler(req, user, { params }));
}
