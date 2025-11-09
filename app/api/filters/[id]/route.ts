import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { withAuth, JWTPayload } from "@/lib/auth";

const prisma = new PrismaClient();

/**
 * PATCH /api/filters/[id] - Update a saved filter
 */
async function patchHandler(
  request: NextRequest,
  user: JWTPayload,
  { params }: { params: { id: string } }
): Promise<NextResponse> {
  try {
    const { name, description, filterData, isDefault } =
      await request.json();
    const filterId = params.id;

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

    // Update filter
    const updatedFilter = await prisma.savedFilter.update({
      where: { id: filterId },
      data: {
        name: name !== undefined ? name.trim() : filter.name,
        description:
          description !== undefined ? description.trim() : filter.description,
        filterData: filterData !== undefined ? JSON.stringify(filterData) : filter.filterData,
        isDefault: isDefault !== undefined ? isDefault : filter.isDefault,
      },
    });

    return NextResponse.json(
      {
        message: "Filter updated successfully",
        filter: {
          ...updatedFilter,
          filterData: JSON.parse(updatedFilter.filterData),
          createdAt: updatedFilter.createdAt.getTime(),
          updatedAt: updatedFilter.updatedAt.getTime(),
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Update filter error:", error);
    return NextResponse.json(
      { error: "Failed to update filter" },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

/**
 * DELETE /api/filters/[id] - Delete a saved filter
 */
async function deleteHandler(
  request: NextRequest,
  user: JWTPayload,
  { params }: { params: { id: string } }
): Promise<NextResponse> {
  try {
    const filterId = params.id;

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

    // Delete filter (cascades to FilterShare records)
    await prisma.savedFilter.delete({
      where: { id: filterId },
    });

    return NextResponse.json(
      { message: "Filter deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Delete filter error:", error);
    return NextResponse.json(
      { error: "Failed to delete filter" },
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
