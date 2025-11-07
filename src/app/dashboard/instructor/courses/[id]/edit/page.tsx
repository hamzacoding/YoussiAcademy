import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireInstructor } from "@/lib/auth-utils";
import CourseEditor from "@/components/CourseEditor";

export default async function EditCoursePage({ params }: { params: { id: string } }) {
  const user = await requireInstructor();

  const course = await prisma.course.findUnique({
    where: { id: params.id },
    include: {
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

  // Check if user is the instructor
  if (course.instructorId !== user.id) {
    redirect("/dashboard/instructor");
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <CourseEditor course={course} />
      </div>
    </div>
  );
}
