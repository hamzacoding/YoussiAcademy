import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { UserRole } from "@prisma/client";
import { sendCourseStatusNotification } from "@/lib/email";

// GET /api/courses/[id] - Get course details
export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    const courseId = params.id;

    const course = await prisma.course.findUnique({
      where: { id: courseId },
      include: {
        instructor: {
          select: {
            id: true,
            name: true,
            image: true,
            bio: true,
          },
        },
        modules: {
          orderBy: { order: "asc" },
          include: {
            lessons: {
              orderBy: { order: "asc" },
              select: {
                id: true,
                title: true,
                type: true,
                order: true,
                duration: true,
                isFree: true,
              },
            },
          },
        },
        reviews: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                image: true,
              },
            },
          },
          orderBy: { createdAt: "desc" },
          take: 10,
        },
        _count: {
          select: {
            enrollments: true,
            reviews: true,
          },
        },
      },
    });

    if (!course) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }

    // Check access - if course is not published, only instructor and admin can see it
    if (course.status !== "PUBLISHED") {
      if (!session?.user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }

      const isOwner = session.user.id === course.instructorId;
      const isAdmin = session.user.roles.includes(UserRole.ADMIN);

      if (!isOwner && !isAdmin) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
    }

    // Check if user is enrolled (if authenticated)
    let isEnrolled = false;
    if (session?.user) {
      const enrollment = await prisma.enrollment.findUnique({
        where: {
          userId_courseId: {
            userId: session.user.id,
            courseId: course.id,
          },
        },
      });
      isEnrolled = !!enrollment;
    }

    return NextResponse.json({ ...course, isEnrolled });
  } catch (error) {
    console.error("Error fetching course:", error);
    return NextResponse.json(
      { error: "Failed to fetch course" },
      { status: 500 }
    );
  }
}

// PATCH /api/courses/[id] - Update course (instructor/admin only)
export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const courseId = params.id;

    // Find the course
    const existingCourse = await prisma.course.findUnique({
      where: { id: courseId },
    });

    if (!existingCourse) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }

    // Check permissions
    const isOwner = session.user.id === existingCourse.instructorId;
    const isAdmin = session.user.roles.includes(UserRole.ADMIN);

    if (!isOwner && !isAdmin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    const {
      title,
      description,
      shortDesc,
      category,
      level,
      isFree,
      basePrice,
      thumbnail,
      promoVideo,
      tags,
      status,
    } = body;

    const updateData: any = {};
    if (title !== undefined) updateData.title = title;
    if (description !== undefined) updateData.description = description;
    if (shortDesc !== undefined) updateData.shortDesc = shortDesc;
    if (category !== undefined) updateData.category = category;
    if (level !== undefined) updateData.level = level;
    if (isFree !== undefined) {
      updateData.isFree = isFree;
      if (isFree) updateData.basePrice = 0;
    }
    if (basePrice !== undefined && !isFree) updateData.basePrice = basePrice;
    if (thumbnail !== undefined) updateData.thumbnail = thumbnail;
    if (promoVideo !== undefined) updateData.promoVideo = promoVideo;
    if (tags !== undefined) updateData.tags = tags;
    if (status !== undefined) updateData.status = status;

    const course = await prisma.course.update({
      where: { id: courseId },
      data: updateData,
      include: {
        instructor: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
      },
    });

    // Send email notification if status changed to PUBLISHED or PENDING_REVIEW
    if (status && (status === "PUBLISHED" || status === "PENDING_REVIEW") && course.instructor.email) {
      const appUrl = process.env.NEXT_PUBLIC_APP_URL || process.env.NEXTAUTH_URL || "http://localhost:3000";
      const courseUrl = status === "PUBLISHED"
        ? `${appUrl}/courses/${course.slug}`
        : `${appUrl}/dashboard/instructor/courses/${course.id}/edit`;

      sendCourseStatusNotification({
        instructorEmail: course.instructor.email,
        instructorName: course.instructor.name || course.instructor.email,
        courseTitle: course.title,
        status: status as "PUBLISHED" | "PENDING_REVIEW",
        courseUrl,
      }).catch(error => {
        console.error("Failed to send course status email:", error);
      });
    }

    return NextResponse.json(course);
  } catch (error) {
    console.error("Error updating course:", error);
    return NextResponse.json(
      { error: "Failed to update course" },
      { status: 500 }
    );
  }
}

// DELETE /api/courses/[id] - Delete course (instructor/admin only)
export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const courseId = params.id;

    // Find the course
    const existingCourse = await prisma.course.findUnique({
      where: { id: courseId },
    });

    if (!existingCourse) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }

    // Check permissions
    const isOwner = session.user.id === existingCourse.instructorId;
    const isAdmin = session.user.roles.includes(UserRole.ADMIN);

    if (!isOwner && !isAdmin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Delete the course (cascade will handle modules, lessons, etc.)
    await prisma.course.delete({
      where: { id: courseId },
    });

    return NextResponse.json({ message: "Course deleted successfully" });
  } catch (error) {
    console.error("Error deleting course:", error);
    return NextResponse.json(
      { error: "Failed to delete course" },
      { status: 500 }
    );
  }
}
