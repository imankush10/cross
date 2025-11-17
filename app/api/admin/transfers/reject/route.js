import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

export async function POST(request) {
  try {
    const { documentId, universityId, reason } = await request.json();

    if (!documentId || !universityId) {
      return NextResponse.json(
        { error: "documentId and universityId are required" },
        { status: 400 }
      );
    }

    const { data, error } = await supabaseAdmin
      .from("documents")
      .update({
        status: "rejected",
        verified_by: universityId,
        verified_at: new Date().toISOString(),
        rejection_reason: reason?.trim() || "No reason provided",
      })
      .eq("id", documentId)
      .or(
        `previous_college_id.eq.${universityId},new_college_id.eq.${universityId}`
      )
      .eq("status", "pending")
      .select()
      .single();

    if (error) {
      console.error("Supabase rejectTransfer error", error);
      return NextResponse.json(
        { error: error.message || "Failed to reject transfer" },
        { status: 500 }
      );
    }

    if (!data) {
      return NextResponse.json(
        { error: "Transfer not found or already processed" },
        { status: 404 }
      );
    }

    return NextResponse.json({ data });
  } catch (error) {
    console.error("Reject transfer handler error", error);
    return NextResponse.json(
      { error: error.message || "Unexpected error" },
      { status: 500 }
    );
  }
}
