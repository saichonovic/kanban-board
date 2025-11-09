import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { withAuth, JWTPayload } from "@/lib/auth";

const prisma = new PrismaClient();

/**
 * GET /api/cards/search - Search cards with filters
 * Query parameters:
 *   - boardId: Board ID to search in
 *   - q: Search query for text search
 *   - priority: Comma-separated priority levels (low,medium,high)
 *   - assigneeId: Assignee user ID
 *   - labels: Comma-separated labels
 *   - columnIds: Comma-separated column IDs for status filter
 *   - dueDateRange: Date range type (today,thisWeek,nextWeek,thisMonth,nextMonth,overdue)
 */
async function getHandler(
  request: NextRequest,
  user: JWTPayload
): Promise<NextResponse> {
  try {
    const { searchParams } = new URL(request.url);
    const boardId = searchParams.get("boardId");
    const searchQuery = searchParams.get("q")?.toLowerCase() || "";
    const prioritiesParam = searchParams.get("priority");
    const assigneeId = searchParams.get("assigneeId");
    const labelsParam = searchParams.get("labels");
    const columnIdsParam = searchParams.get("columnIds");
    const dueDateRange = searchParams.get("dueDateRange") || "all";

    if (!boardId) {
      return NextResponse.json(
        { error: "Board ID is required" },
        { status: 400 }
      );
    }

    // Verify board exists and user owns it
    const board = await prisma.board.findUnique({
      where: { id: boardId },
      include: {
        columns: {
          include: {
            cards: {
              include: {
                notes: true,
                assignee: true,
              },
            },
          },
        },
      },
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

    // Flatten all cards from columns
    let cards = board.columns.flatMap((col) => col.cards);

    // Apply text search filter
    if (searchQuery) {
      cards = cards.filter(
        (card) =>
          card.title.toLowerCase().includes(searchQuery) ||
          card.description?.toLowerCase().includes(searchQuery) ||
          card.notes.some((note) =>
            note.content.toLowerCase().includes(searchQuery)
          )
      );
    }

    // Apply priority filter
    if (prioritiesParam) {
      const priorities = prioritiesParam.split(",");
      cards = cards.filter((card) => priorities.includes(card.priority));
    }

    // Apply assignee filter
    if (assigneeId) {
      cards = cards.filter((card) => card.assigneeId === assigneeId);
    }

    // Apply labels filter
    if (labelsParam) {
      const requiredLabels = labelsParam.split(",");
      cards = cards.filter((card) =>
        requiredLabels.some((label) => card.labels.includes(label))
      );
    }

    // Apply column/status filter
    if (columnIdsParam) {
      const columnIds = columnIdsParam.split(",");
      cards = cards.filter((card) => columnIds.includes(card.columnId));
    }

    // Apply due date filter
    if (dueDateRange !== "all") {
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const todayTime = today.getTime();
      let startDate = todayTime;
      let endDate = todayTime + 24 * 60 * 60 * 1000 - 1;

      switch (dueDateRange) {
        case "today":
          break;
        case "thisWeek": {
          const firstDay =
            todayTime - now.getDay() * 24 * 60 * 60 * 1000;
          const lastDay = firstDay + 6 * 24 * 60 * 60 * 1000;
          startDate = firstDay;
          endDate = lastDay + 24 * 60 * 60 * 1000 - 1;
          break;
        }
        case "nextWeek": {
          const nextWeekStart =
            todayTime + (7 - now.getDay()) * 24 * 60 * 60 * 1000;
          const nextWeekEnd = nextWeekStart + 6 * 24 * 60 * 60 * 1000;
          startDate = nextWeekStart;
          endDate = nextWeekEnd + 24 * 60 * 60 * 1000 - 1;
          break;
        }
        case "overdue": {
          startDate = 0;
          endDate = todayTime - 1;
          break;
        }
      }

      cards = cards.filter(
        (card) =>
          card.dueDate &&
          card.dueDate >= startDate &&
          card.dueDate <= endDate
      );
    }

    // Format response
    const results = cards.map((card) => ({
      ...card,
      dueDate: card.dueDate ? card.dueDate.getTime() : null,
      createdAt: card.createdAt.getTime(),
      updatedAt: card.updatedAt.getTime(),
      assignee: card.assignee
        ? {
            id: card.assignee.id,
            username: card.assignee.username,
            email: card.assignee.email,
          }
        : null,
      notes: card.notes.map((note) => ({
        ...note,
        createdAt: note.createdAt.getTime(),
        updatedAt: note.updatedAt.getTime(),
      })),
    }));

    return NextResponse.json(
      { cards: results, count: results.length },
      { status: 200 }
    );
  } catch (error) {
    console.error("Search cards error:", error);
    return NextResponse.json(
      { error: "Failed to search cards" },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

export async function GET(request: NextRequest) {
  return withAuth(request, getHandler);
}
