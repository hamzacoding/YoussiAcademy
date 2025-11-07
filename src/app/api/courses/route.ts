import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { CourseStatus, CourseCategory, CourseLevel, UserRole } from "@prisma/client";

// GET /api/courses - List all published courses (public)
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category") as CourseCategory | null;
    const level = searchParams.get("level") as CourseLevel | null;
    const isFree = searchParams.get("isFree");
    const search = searchParams.get("search");

    const where: any = {
      status: CourseStatus.PUBLISHED,
    };

    if (category) where.category = category;
    if (level) where.level = level;
    if (isFree !== null) where.isFree = isFree === "true";
    if (search) {
      where.OR = [
        { title: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
      ];
    }

    const courses = await prisma.course.findMany({
      where,
      include: {
        instructor: {
          select: {
            id: true,
            name: true,
            image: true,
            bio: true,
          },
        },
        _count: {
          select: {
            enrollments: true,
            reviews: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json(courses);
  } catch (error) {
    console.error("Error fetching courses:", error);
    return NextResponse.json(
      { error: "Failed to fetch courses" },
      { status: 500 }
    );
  }
}

// POST /api/courses - Create a new course (instructors only)
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Check if user is an instructor
    if (!session.user.roles.includes(UserRole.INSTRUCTOR)) {
      return NextResponse.json(
        { error: "Only instructors can create courses" },
        { status: 403 }
      );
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
    } = body;

    // Validation
    if (!title || !description || !category) {
      return NextResponse.json(
        { error: "Title, description, and category are required" },
        { status: 400 }
      );
    }

    // Generate slug from title
    const slug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") +
      "-" +
      Date.now();

    const course = await prisma.course.create({
      data: {
        title,
        slug,
        description,
        shortDesc,
        category,
        level: level || CourseLevel.ALL_LEVELS,
        isFree: isFree || false,
        basePrice: isFree ? 0 : basePrice || 0,
        thumbnail,
        promoVideo,
        tags: tags || [],
        instructorId: session.user.id,
        status: CourseStatus.DRAFT,
      },
      include: {
        instructor: {
          select: {
            id: true,
            name: true,
            image: true,
          },
        },
      },
    });

    return NextResponse.json(course, { status: 201 });
  } catch (error) {
    console.error("Error creating course:", error);
    return NextResponse.json(
      { error: "Failed to create course" },
      { status: 500 }
    );
  }
}
