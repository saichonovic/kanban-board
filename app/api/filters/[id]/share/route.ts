import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { withAuth, JWTPayload } from "@/lib/auth";

const prisma = new PrismaClient();

/**
 * POST /api/filters/[id]/share - Share a filter with other users
 */
async function postHandler(
  request: NextRequest,
  user: JWTPayload,
  { params }: { params: { id: string } }
): Promise<NextResponse> {
  try {
    const { userIds } = await request.json();
    const filterId = params.id;

    if (!Array.isArray(userIds) || userIds.length === 0) {
      return NextResponse.json(
        { error: "User IDs array is required" },
        { status: 400 }
      );
    }

    // Verify filter exists and user owns it
    const filter = await prisma.savedFilter.findUnique({
      where: { id: filterId },
      include: { board: true },
    });

    if (!filter) {
      return NextResponse.json(
        { error: "Filter not found" },
        { status: 404 }
      );
    }

    if (filter.board.userId !== user.userId) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 403 }
      );
    }

    // Verify all users exist
    const usersExist = await prisma.user.findMany({
      where: { id: { in: userIds } },
    });

    if (usersExist.length !== userIds.length) {
      return NextResponse.json(
        { error: "Some users not found" },
        { status: 404 }
      );
    }

    // Create filter shares (upsert to avoid duplicates)
    const shares = await Promise.all(
      userIds.map((userId) =>
        prisma.filterShare.upsert({
          where: {
            filterId_userId: {
              filterId,
              userId,
            },
          },
          update: {},
          create: {
            filterId,
            userId,
          },
        })
      )
    );

    return NextResponse.json(
      {
        message: "Filter shared successfully",
        shares: shares.map((share) => ({
          ...share,
          createdAt: share.createdAt.getTime(),
          updatedAt: share.updatedAt.getTime(),
        })),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Share filter error:", error);
    return NextResponse.json(
      { error: "Failed to share filter" },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

/**
 * DELETE /api/filters/[id]/share - Remove filter share from users
 * Query parameters:
 *   - userIds: Comma-separated user IDs to unshare with
 */
async function deleteHandler(
  request: NextRequest,
  user: JWTPayload,
  { params }: { params: { id: string } }
): Promise<NextResponse> {
  try {
    const { searchParams } = new URL(request.url);
    const userIdsParam = searchParams.get("userIds");
    const filterId = params.id;

    if (!userIdsParam) {
      return NextResponse.json(
        { error: "User IDs are required" },
        { status: 400 }
      );
    }

    const userIds = userIdsParam.split(",");

    // Verify filter exists and user owns it
    const filter = await prisma.savedFilter.findUnique({
      where: { id: filterId },
      include: { board: true },
    });

    if (!filter) {
      return NextResponse.json(
        { error: "Filter not found" },
        { status: 404 }
      );
    }

    if (filter.board.userId !== user.userId) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 403 }
      );
    }

    // Delete filter shares
    await prisma.filterShare.deleteMany({
      where: {
        filterId,
        userId: { in: userIds },
      },
    });

    return NextResponse.json(
      { message: "Filter share removed successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Remove filter share error:", error);
    return NextResponse.json(
      { error: "Failed to remove filter share" },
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

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  return withAuth(request, (req, user) => deleteHandler(req, user, { params }));
}
