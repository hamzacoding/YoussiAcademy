import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-utils";
import CoursePlayer from "@/components/CoursePlayer";

export default async function LearnPage({ params }: { params: { slug: string } }) {
  const user = await requireAuth();

  // Get course
  const course = await prisma.course.findUnique({
    where: { slug: params.slug },
    include: {
      instructor: {
        select: {
          name: true,
          image: true,
        },
      },
      modules: {
        orderBy: { order: "asc" },
        include: {
          lessons: {
            orderBy: { order: "asc" },
          },
        },
      },
    },
  });

  if (!course) {
    notFound();
  }

  // Check if user is enrolled
  const enrollment = await prisma.enrollment.findUnique({
    where: {
      userId_courseId: {
        userId: user.id,
        courseId: course.id,
      },
    },
  });

  if (!enrollment) {
    // Not enrolled - redirect to course page
    redirect(`/courses/${params.slug}`);
  }

  // Get user's progress for all lessons
  const progress = await prisma.lessonProgress.findMany({
    where: {
      userId: user.id,
      lesson: {
        module: {
          courseId: course.id,
        },
      },
    },
  });

  const progressMap = progress.reduce((acc, p) => {
    acc[p.lessonId] = p;
    return acc;
  }, {} as Record<string, any>);

  return (
    <CoursePlayer
      course={course}
      progressMap={progressMap}
      enrollmentId={enrollment.id}
    />
  );
}
