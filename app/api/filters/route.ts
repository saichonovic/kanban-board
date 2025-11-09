import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { withAuth, JWTPayload } from "@/lib/auth";

const prisma = new PrismaClient();

/**
 * GET /api/filters - Get all saved filters for a board
 * Query parameters:
 *   - boardId: Board ID
 */
async function getHandler(
  request: NextRequest,
  user: JWTPayload
): Promise<NextResponse> {
  try {
    const { searchParams } = new URL(request.url);
    const boardId = searchParams.get("boardId");

    if (!boardId) {
      return NextResponse.json(
        { error: "Board ID is required" },
        { status: 400 }
      );
    }

    // Verify board exists and user owns it
    const board = await prisma.board.findUnique({
      where: { id: boardId },
    });

    if (!board) {
      return NextResponse.json(
        { error: "Board not found" },
        { status: 404 }
      );
    }

    if (board.userId !== user.userId) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 403 }
      );
    }

    // Get all saved filters for this board
    const filters = await prisma.savedFilter.findMany({
      where: { boardId },
      orderBy: { createdAt: "desc" },
    });

    const formattedFilters = filters.map((filter) => ({
      ...filter,
      filterData: JSON.parse(filter.filterData),
      createdAt: filter.createdAt.getTime(),
      updatedAt: filter.updatedAt.getTime(),
    }));

    return NextResponse.json(
      { filters: formattedFilters },
      { status: 200 }
    );
  } catch (error) {
    console.error("Get filters error:", error);
    return NextResponse.json(
      { error: "Failed to get filters" },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

/**
 * POST /api/filters - Create a new saved filter
 */
async function postHandler(
  request: NextRequest,
  user: JWTPayload
): Promise<NextResponse> {
  try {
    const { name, description, boardId, filterData, isDefault } =
      await request.json();

    if (!name || name.trim().length === 0) {
      return NextResponse.json(
        { error: "Filter name is required" },
        { status: 400 }
      );
    }

    if (!boardId) {
      return NextResponse.json(
        { error: "Board ID is required" },
        { status: 400 }
      );
    }

    // Verify board exists and user owns it
    const board = await prisma.board.findUnique({
      where: { id: boardId },
    });

    if (!board) {
      return NextResponse.json(
        { error: "Board not found" },
        { status: 404 }
      );
    }

    if (board.userId !== user.userId) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 403 }
      );
    }

    // Create filter
    const filter = await prisma.savedFilter.create({
      data: {
        name: name.trim(),
        description: description?.trim(),
        boardId,
        userId: user.userId,
        filterData: JSON.stringify(filterData),
        isDefault: isDefault || false,
      },
    });

    return NextResponse.json(
      {
        message: "Filter created successfully",
        filter: {
          ...filter,
          filterData: JSON.parse(filter.filterData),
          createdAt: filter.createdAt.getTime(),
          updatedAt: filter.updatedAt.getTime(),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create filter error:", error);
    return NextResponse.json(
      { error: "Failed to create filter" },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

export async function GET(request: NextRequest) {
  return withAuth(request, getHandler);
}

export async function POST(request: NextRequest) {
  return withAuth(request, postHandler);
}
