import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { UserRole } from "@prisma/client";

// POST /api/modules/[id]/lessons - Create a lesson
export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const moduleId = params.id;

    // Check if module exists and user is the course instructor
    const module = await prisma.module.findUnique({
      where: { id: moduleId },
      include: {
        course: true,
      },
    });

    if (!module) {
      return NextResponse.json({ error: "Module not found" }, { status: 404 });
    }

    const isOwner = session.user.id === module.course.instructorId;
    const isAdmin = session.user.roles.includes(UserRole.ADMIN);

    if (!isOwner && !isAdmin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    const {
      title,
      description,
      type,
      videoUrl,
      content,
      pdfUrl,
      duration,
      isFree,
      order,
    } = body;

    if (!title || !type) {
      return NextResponse.json(
        { error: "Title and type are required" },
        { status: 400 }
      );
    }

    // Get current lesson count to set order
    const lessonCount = await prisma.lesson.count({
      where: { moduleId },
    });

    const lesson = await prisma.lesson.create({
      data: {
        title,
        description,
        type,
        videoUrl,
        content,
        pdfUrl,
        duration,
        isFree: isFree || false,
        order: order ?? lessonCount + 1,
        moduleId,
      },
    });

    return NextResponse.json(lesson, { status: 201 });
  } catch (error) {
    console.error("Error creating lesson:", error);
    return NextResponse.json(
      { error: "Failed to create lesson" },
      { status: 500 }
    );
  }
}
