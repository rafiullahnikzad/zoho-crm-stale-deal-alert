// ============================================================
// ZOHO CRM — DELUGE SCRIPT
// Title   : Stale Deal Alert — Notify Manager for Deals With No Activity
// Trigger : Zoho CRM Scheduled Function (runs daily)
// Author  : Rafiullah Nikzad | CloudZ Technologies
// ============================================================
//
// PROBLEM THIS SOLVES:
// Deals sit in the pipeline for weeks with no calls, emails,
// or notes. No one notices until the quarter-end review.
// By then, the deal is already cold and the close date has
// passed. This is silent revenue leakage.
//
// SOLUTION:
// A daily scheduled Deluge function that scans all open deals.
// If a deal has had no activity for more than X days, it
// sends an alert email to the deal owner and their manager.
// ============================================================

void alertStaleDeal()
{
    // ── Config: How many days before a deal is "stale" ───
    staleDaysThreshold = 7; // Change to 5, 10, 14 as needed
    managerEmail = "manager@yourcompany.com"; // Replace with real email

    today = zoho.currentdate;

    // ── Fetch all open deals ──────────────────────────────
    // Get deals not in terminal stages
    allDeals = zoho.crm.searchRecords("Deals",
        "(Stage:not_equal:Closed Won)AND(Stage:not_equal:Closed Lost)",
        1, 200);

    staleDeals = list();

    for each deal in allDeals
    {
        dealId      = deal.get("id").toString();
        dealName    = deal.get("Deal_Name");
        ownerEmail  = deal.get("Owner").get("email");
        ownerName   = deal.get("Owner").get("name");
        modifiedTime = deal.get("Modified_Time");

        if (modifiedTime == null) { continue; }

        // Calculate days since last modification
        modDate   = modifiedTime.toDate();
        daysDiff  = today.diff(modDate);

        if (daysDiff >= staleDaysThreshold)
        {
            staleInfo = map();
            staleInfo.put("name",      dealName);
            staleInfo.put("id",        dealId);
            staleInfo.put("owner",     ownerName);
            staleInfo.put("email",     ownerEmail);
            staleInfo.put("days",      daysDiff.toString());
            staleInfo.put("stage",     deal.get("Stage"));
            staleInfo.put("amount",    deal.get("Amount").toString());
            staleDeals.add(staleInfo);
        }
    }

    if (staleDeals.size() == 0)
    {
        info "No stale deals today. Great job team!";
        return;
    }

    // ── Build email report ────────────────────────────────
    tableRows = "";
    for each sd in staleDeals
    {
        tableRows = tableRows
            + "<tr>"
            + "<td>" + sd.get("name") + "</td>"
            + "<td>$" + sd.get("amount") + "</td>"
            + "<td>" + sd.get("stage") + "</td>"
            + "<td style='color:red;font-weight:bold;'>" + sd.get("days") + " days</td>"
            + "<td>" + sd.get("owner") + "</td>"
            + "</tr>";
    }

    emailBody = "<h2>⚠️ Stale Deals Report — " + today.toString("yyyy-MM-dd") + "</h2>"
              + "<p>The following deals have had <b>no activity for " + staleDaysThreshold + "+ days</b>:</p>"
              + "<table border='1' cellpadding='8' style='border-collapse:collapse;width:100%;'>"
              + "<tr style='background:#312e81;color:white;'>"
              + "<th>Deal Name</th><th>Amount</th><th>Stage</th><th>Days Inactive</th><th>Owner</th>"
              + "</tr>"
              + tableRows
              + "</table>"
              + "<p><b>Action Required:</b> Please review and update these deals in Zoho CRM.</p>";

    sendmail
    [
        from: zoho.adminuserid
        to: managerEmail
        subject: "⚠️ " + staleDeals.size() + " Stale Deals Detected — " + today.toString("MMM dd, yyyy")
        message: emailBody
        ishtml: true
    ];

    info "Stale deal alert sent. Total stale deals: " + staleDeals.size();
}
