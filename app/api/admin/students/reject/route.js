import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

export async function POST(request) {
  try {
    const { studentId, universityId } = await request.json();

    if (!studentId || !universityId) {
      return NextResponse.json(
        { error: "studentId and universityId are required" },
        { status: 400 }
      );
    }

    const { data, error } = await supabaseAdmin
      .from("students")
      .update({
        status: "rejected",
        approved_by: universityId,
        approved_at: new Date().toISOString(),
      })
      .eq("id", studentId)
      .eq("current_college_id", universityId)
      .eq("status", "pending")
      .select()
      .single();

    if (error) {
      console.error("Supabase rejectStudent error", error);
      return NextResponse.json(
        { error: error.message || "Failed to reject student" },
        { status: 500 }
      );
    }

    if (!data) {
      return NextResponse.json(
        { error: "Student not found or already processed" },
        { status: 404 }
      );
    }

    return NextResponse.json({ data });
  } catch (error) {
    console.error("Reject student handler error", error);
    return NextResponse.json(
      { error: error.message || "Unexpected error" },
      { status: 500 }
    );
  }
}
