import { NextRequest, NextResponse } from "next/server";
import { withAuth, JWTPayload } from "@/lib/auth";
import { NotificationService } from "@/lib/notification-service";

/**
 * GET /api/notifications/preferences - Get user's notification preferences
 */
async function getHandler(
  request: NextRequest,
  user: JWTPayload
): Promise<NextResponse> {
  try {
    const prefs = await NotificationService.getNotificationPreference(
      user.userId
    );

    return NextResponse.json(
      { message: "Preferences retrieved successfully", preferences: prefs },
      { status: 200 }
    );
  } catch (error) {
    console.error("Get preferences error:", error);
    return NextResponse.json(
      { error: "Failed to get preferences" },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/notifications/preferences - Update user's notification preferences
 */
async function patchHandler(
  request: NextRequest,
  user: JWTPayload
): Promise<NextResponse> {
  try {
    const { emailNotifications, inAppNotifications, reminderTimings } =
      await request.json();

    const prefs = await NotificationService.updateNotificationPreference(
      user.userId,
      {
        emailNotifications,
        inAppNotifications,
        reminderTimings,
      }
    );

    return NextResponse.json(
      { message: "Preferences updated successfully", preferences: prefs },
      { status: 200 }
    );
  } catch (error) {
    console.error("Update preferences error:", error);
    return NextResponse.json(
      { error: "Failed to update preferences" },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  return withAuth(request, getHandler);
}

export async function PATCH(request: NextRequest) {
  return withAuth(request, patchHandler);
}
