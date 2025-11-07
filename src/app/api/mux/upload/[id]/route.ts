import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

const MUX_TOKEN_ID = process.env.NEXT_PUBLIC_MUX_TOKEN_ID;
const MUX_TOKEN_SECRET = process.env.NEXT_PUBLIC_MUX_TOKEN_SECRET;
const MUX_API_BASE = "https://api.mux.com";

// GET /api/mux/upload/[id] - Get upload status and asset ID
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
    }

    if (!MUX_TOKEN_ID || !MUX_TOKEN_SECRET) {
      return NextResponse.json(
        { error: "Mux non configuré" },
        { status: 500 }
      );
    }

    const credentials = Buffer.from(
      `${MUX_TOKEN_ID}:${MUX_TOKEN_SECRET}`
    ).toString("base64");

    const response = await fetch(
      `${MUX_API_BASE}/video/v1/uploads/${params.id}`,
      {
        headers: {
          Authorization: `Basic ${credentials}`,
        },
      }
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(`Mux upload fetch failed: ${JSON.stringify(error)}`);
    }

    const data = await response.json();

    return NextResponse.json({
      uploadId: data.data.id,
      status: data.data.status,
      assetId: data.data.asset_id,
    });
  } catch (error: any) {
    console.error("Error fetching Mux upload:", error);
    return NextResponse.json(
      { error: error.message || "Erreur lors de la récupération de l'upload" },
      { status: 500 }
    );
  }
}
