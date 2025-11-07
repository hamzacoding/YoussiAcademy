import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getMuxAsset, deleteMuxAsset } from "@/lib/mux";

// GET /api/mux/asset/[id] - Get Mux asset details
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
    }

    const asset = await getMuxAsset(params.id);

    return NextResponse.json(asset);
  } catch (error: any) {
    console.error("Error fetching Mux asset:", error);
    return NextResponse.json(
      { error: error.message || "Erreur lors de la récupération de la vidéo" },
      { status: 500 }
    );
  }
}

// DELETE /api/mux/asset/[id] - Delete Mux asset
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
    }

    await deleteMuxAsset(params.id);

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Error deleting Mux asset:", error);
    return NextResponse.json(
      { error: error.message || "Erreur lors de la suppression de la vidéo" },
      { status: 500 }
    );
  }
}
