import { NextRequest, NextResponse } from "next/server";
import { exportWaitlistSignups, type WaitlistSignup } from "@/lib/database";
import { handleError, withAdmin } from "@/lib/middleware";

// One quoted CSV cell. Text starting with = + - @ (or their full-width forms), a tab or a line break
// gets a leading apostrophe, so a spreadsheet shows it instead of running it as a formula.
function csvCell(value: unknown): string {
  const text = value === null || value === undefined ? "" : String(value);
  const inert = /^[=+\-@\t\r\n\uFF1D\uFF0B\uFF0D\uFF20]/.test(text) ? `'${text}` : text;
  return `"${inert.replace(/"/g, '""')}"`;
}

// Convert waitlist signups to CSV format
function convertToCSV(signups: WaitlistSignup[]): string {
  const headers = [
    "ID",
    "Email",
    "Estimated Volume",
    "Current Provider",
    "Referral Source",
    "User Agent",
    "IP Address",
    "UTM Source",
    "UTM Medium",
    "UTM Campaign",
    "Created At",
    "Updated At",
  ];

  const csvRows = [
    headers.join(","),
    ...signups.map((signup) =>
      [
        signup.id,
        signup.email,
        signup.estimated_volume,
        signup.current_provider,
        signup.referral_source,
        signup.user_agent,
        signup.ip_address,
        signup.utm_source,
        signup.utm_medium,
        signup.utm_campaign,
        signup.created_at,
        signup.updated_at,
      ]
        .map(csvCell)
        .join(",")
    ),
  ];

  return csvRows.join("\n");
}

// GET /api/waitlist/export - Export waitlist as CSV (admin only)
async function handleGet(): Promise<NextResponse> {
  try {
    // Get all waitlist signups
    const signups = await exportWaitlistSignups();

    // Convert to CSV
    const csvContent = convertToCSV(signups);

    // Generate filename with current date
    const currentDate = new Date().toISOString().split("T")[0];
    const filename = `waitlist-export-${currentDate}.csv`;

    // Return CSV file
    return new NextResponse(csvContent, {
      status: 200,
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization",
      },
    });
  } catch (error) {
    return handleError(error);
  }
}

export async function GET(req: NextRequest) {
  return withAdmin(handleGet)(req);
}

// Handle OPTIONS for CORS
export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
    },
  });
}