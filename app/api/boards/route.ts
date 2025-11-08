import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { withAuth, JWTPayload } from "@/lib/auth";

const prisma = new PrismaClient();

/**
 * GET /api/boards - List all boards for current user
 */
async function getHandler(
  request: NextRequest,
  user: JWTPayload
): Promise<NextResponse> {
  try {
    const boards = await prisma.board.findMany({
      where: { userId: user.userId },
      include: {
        columns: {
          orderBy: { order: "asc" },
          include: {
            cards: {
              orderBy: { order: "asc" },
              include: {
                notes: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ boards }, { status: 200 });
  } catch (error) {
    console.error("Get boards error:", error);
    return NextResponse.json(
      { error: "Failed to fetch boards" },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

/**
 * POST /api/boards - Create a new board
 */
async function postHandler(
  request: NextRequest,
  user: JWTPayload
): Promise<NextResponse> {
  try {
    const { name } = await request.json();

    if (!name || name.trim().length === 0) {
      return NextResponse.json(
        { error: "Board name is required" },
        { status: 400 }
      );
    }

    // Create board with default columns
    const board = await prisma.board.create({
      data: {
        name: name.trim(),
        userId: user.userId,
        columns: {
          create: [
            { title: "To Do", order: 0 },
            { title: "In Progress", order: 1 },
            { title: "Done", order: 2 },
          ],
        },
      },
      include: {
        columns: {
          orderBy: { order: "asc" },
          include: {
            cards: true,
          },
        },
      },
    });

    return NextResponse.json(
      { message: "Board created successfully", board },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create board error:", error);
    return NextResponse.json(
      { error: "Failed to create board" },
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
