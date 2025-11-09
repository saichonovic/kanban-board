import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { withAuth, JWTPayload } from "@/lib/auth";

const prisma = new PrismaClient();

/**
 * GET /api/boards/[id] - Get a specific board
 */
async function getHandler(
  request: NextRequest,
  user: JWTPayload,
  { params }: { params: { id: string } }
): Promise<NextResponse> {
  try {
    const { id } = await Promise.resolve(params);

    const board = await prisma.board.findUnique({
      where: { id },
      include: {
        columns: {
          orderBy: { order: "asc" },
          include: {
            cards: {
              where: { deletedAt: null },
              orderBy: { order: "asc" },
              include: {
                notes: {
                  orderBy: { createdAt: "desc" },
                },
              },
            },
          },
        },
      },
    });

    if (!board) {
      return NextResponse.json({ error: "Board not found" }, { status: 404 });
    }

    // Check if user owns the board
    if (board.userId !== user.userId) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 403 }
      );
    }

    return NextResponse.json({ board }, { status: 200 });
  } catch (error) {
    console.error("Get board error:", error);
    return NextResponse.json(
      { error: "Failed to fetch board" },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

/**
 * PATCH /api/boards/[id] - Update a board
 */
async function patchHandler(
  request: NextRequest,
  user: JWTPayload,
  { params }: { params: { id: string } }
): Promise<NextResponse> {
  try {
    const { id } = await Promise.resolve(params);
    const { name } = await request.json();

    if (!name || name.trim().length === 0) {
      return NextResponse.json(
        { error: "Board name is required" },
        { status: 400 }
      );
    }

    // Verify ownership
    const board = await prisma.board.findUnique({
      where: { id },
    });

    if (!board) {
      return NextResponse.json({ error: "Board not found" }, { status: 404 });
    }

    if (board.userId !== user.userId) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 403 }
      );
    }

    // Update board
    const updatedBoard = await prisma.board.update({
      where: { id },
      data: { name: name.trim() },
      include: {
        columns: {
          orderBy: { order: "asc" },
          include: {
            cards: {
              where: { deletedAt: null },
              orderBy: { order: "asc" },
            },
          },
        },
      },
    });

    return NextResponse.json(
      { message: "Board updated successfully", board: updatedBoard },
      { status: 200 }
    );
  } catch (error) {
    console.error("Update board error:", error);
    return NextResponse.json(
      { error: "Failed to update board" },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

/**
 * DELETE /api/boards/[id] - Delete a board
 */
async function deleteHandler(
  request: NextRequest,
  user: JWTPayload,
  { params }: { params: { id: string } }
): Promise<NextResponse> {
  try {
    const { id } = await Promise.resolve(params);

    // Verify ownership
    const board = await prisma.board.findUnique({
      where: { id },
    });

    if (!board) {
      return NextResponse.json({ error: "Board not found" }, { status: 404 });
    }

    if (board.userId !== user.userId) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 403 }
      );
    }

    // Delete board (cascades to columns, cards, notes)
    await prisma.board.delete({
      where: { id },
    });

    return NextResponse.json(
      { message: "Board deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Delete board error:", error);
    return NextResponse.json(
      { error: "Failed to delete board" },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  return withAuth(request, (req, user) => getHandler(req, user, { params }));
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
