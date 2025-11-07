import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { createMuxDirectUpload } from "@/lib/mux";

// POST /api/mux/upload - Create a Mux direct upload URL
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
    }

    // Check if user is instructor
    const { searchParams } = new URL(req.url);

    // Create direct upload URL
    const { uploadUrl, uploadId } = await createMuxDirectUpload();

    return NextResponse.json({
      uploadUrl,
      uploadId,
    });
  } catch (error: any) {
    console.error("Error creating Mux upload:", error);
    return NextResponse.json(
      { error: error.message || "Erreur lors de la création de l'upload" },
      { status: 500 }
    );
  }
}
