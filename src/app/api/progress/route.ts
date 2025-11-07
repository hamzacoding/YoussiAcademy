import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// POST /api/progress - Update lesson progress
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { lessonId, isCompleted, watchedSeconds } = body;

    if (!lessonId) {
      return NextResponse.json(
        { error: "Lesson ID is required" },
        { status: 400 }
      );
    }

    // Upsert progress
    const progress = await prisma.lessonProgress.upsert({
      where: {
        userId_lessonId: {
          userId: session.user.id,
          lessonId: lessonId,
        },
      },
      update: {
        isCompleted: isCompleted ?? undefined,
        completedAt: isCompleted ? new Date() : undefined,
        watchedSeconds: watchedSeconds ?? undefined,
      },
      create: {
        userId: session.user.id,
        lessonId: lessonId,
        isCompleted: isCompleted || false,
        completedAt: isCompleted ? new Date() : null,
        watchedSeconds: watchedSeconds || 0,
      },
    });

    // Update enrollment progress
    if (isCompleted) {
      const lesson = await prisma.lesson.findUnique({
        where: { id: lessonId },
        include: {
          module: {
            include: {
              course: {
                include: {
                  modules: {
                    include: {
                      lessons: true,
                    },
                  },
                },
              },
            },
          },
        },
      });

      if (lesson) {
        const course = lesson.module.course;

        // Calculate total progress
        const totalLessons = course.modules.reduce(
          (acc, m) => acc + m.lessons.length,
          0
        );

        const completedLessonsCount = await prisma.lessonProgress.count({
          where: {
            userId: session.user.id,
            isCompleted: true,
            lesson: {
              module: {
                courseId: course.id,
              },
            },
          },
        });

        const progressPercent = Math.round(
          (completedLessonsCount / totalLessons) * 100
        );

        // Update enrollment
        await prisma.enrollment.updateMany({
          where: {
            userId: session.user.id,
            courseId: course.id,
          },
          data: {
            progressPercent,
            completedAt:
              progressPercent === 100 ? new Date() : null,
          },
        });
      }
    }

    return NextResponse.json(progress);
  } catch (error) {
    console.error("Error updating progress:", error);
    return NextResponse.json(
      { error: "Failed to update progress" },
      { status: 500 }
    );
  }
}

// GET /api/progress?courseId=xxx - Get progress for a course
export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const courseId = searchParams.get("courseId");

    if (!courseId) {
      return NextResponse.json(
        { error: "Course ID is required" },
        { status: 400 }
      );
    }

    const progress = await prisma.lessonProgress.findMany({
      where: {
        userId: session.user.id,
        lesson: {
          module: {
            courseId: courseId,
          },
        },
      },
      include: {
        lesson: {
          select: {
            id: true,
            title: true,
            type: true,
          },
        },
      },
    });

    return NextResponse.json(progress);
  } catch (error) {
    console.error("Error fetching progress:", error);
    return NextResponse.json(
      { error: "Failed to fetch progress" },
      { status: 500 }
    );
  }
}
