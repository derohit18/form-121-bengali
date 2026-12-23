/* ============================================================
   Official Form No. 121 PDF Generator (First 2 Pages ONLY)
   Based verbatim on Income Tax Department Form No. 121
   [See rule 211] Declaration under section 393(6) —
   Page 1: PART A (Details of the declarant & Details of income)
   Page 2: DECLARATION (Clauses (i)–(v), Place, Date, Signature)
   ============================================================ */

(function (global) {
  "use strict";

  const NATURE_LABELS = {
    a: "(a) Payment of accumulated balance due to an employee participating in a recognized provident fund",
    b: "(b) Insurance commission for soliciting or procuring insurance business (including continuance, renewal or revival of policies)",
    c: "(c) Rent from a specified person",
    d: "(d) Income in respect of units of a mutual fund / specified undertaking / specified company",
    e: "(e) Interest on securities / interest other than interest on securities by a banking company, co-operative society carrying on banking business, post office deposit scheme, or specified person",
    f: "(f) Payment in respect of life insurance policy including the sum allocated as bonus on such policy",
    g: "(g) Dividend (including dividend on preference shares) declared by a domestic company"
  };

  function formatINR(num) {
    const n = Number(num);
    if (!Number.isFinite(n) || num === "" || num === null || num === undefined) return "0";
    return n.toLocaleString("en-IN", { maximumFractionDigits: 2 });
  }

  function formatAmountPdf(num) {
    if (num === "" || num === null || num === undefined) return "-";
    return "Rs. " + formatINR(num);
  }

  function formatDateDisplay(isoDate) {
    if (!isoDate) return "";
    const parts = String(isoDate).split("-");
    if (parts.length !== 3) return isoDate;
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }

  function safePdfText(val) {
    if (val === null || val === undefined) return "";
    // Standard jsPDF Helvetica/Times fonts only support ASCII/WinAnsi cleanly.
    // Keep clean printable text and replace rupee symbol with "Rs." for crisp PDF rendering.
    return String(val)
      .replace(/₹/g, "Rs. ")
      .replace(/[\u2013\u2014]/g, "-")
      .replace(/[\u2018\u2019]/g, "'")
      .replace(/[\u201C\u201D]/g, '"')
      .trim();
  }

  function formatAddress(data) {
    const parts = [];
    if (data.flat) parts.push(`Flat/Door/Building: ${data.flat}`);
    if (data.road) parts.push(`Road/Street/Block/Sector: ${data.road}`);
    if (data.area) parts.push(`Area/Locality: ${data.area}`);
    if (data.postOffice) parts.push(`Post Office: ${data.postOffice}`);
    if (data.district) parts.push(`District: ${data.district}`);
    if (data.state) parts.push(`State: ${data.state}`);
    if (data.pin) parts.push(`PIN/ZIP Code: ${data.pin}`);
    if (data.country) parts.push(`Country/Region: ${data.country}`);
    return parts.join(", ");
  }

  function getNatureText(codes) {
    if (!Array.isArray(codes) || codes.length === 0) return "-";
    return codes.map((c) => NATURE_LABELS[c] || c).join("\n");
  }

  function generateForm121PDF(data) {
    const jsPDFCtor = global.jspdf && global.jspdf.jsPDF;
    if (!jsPDFCtor) {
      throw new Error("PDF library (jsPDF) failed to load.");
    }

    const doc = new jsPDFCtor({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
      compress: true
    });

    const pageW = 210;
    const pageH = 297;
    const marginL = 13;
    const marginR = 13;
    const tableW = pageW - marginL - marginR; // 184 mm
    const col1W = 14;
    const col2W = 79;
    const col3W = tableW - col1W - col2W; // 91 mm

    const col10 = Number(data.estimatedIncome) || 0;
    const col11b = data.filedEarlier === "Yes" ? (Number(data.earlierAmount) || 0) : 0;
    const col12 = col10 + col11b;
    const col13 = Number(data.totalIncome) || 0;

    // Color palette matching crisp official Income Tax form print
    const borderCol = [40, 40, 40];
    const headerBg = [238, 238, 238];
    const inkBlack = [17, 17, 17];
    const inkBlue = [12, 34, 72];
    const inkMuted = [85, 85, 85];

    doc.setDrawColor(...borderCol);
    doc.setLineWidth(0.28);

    // Helper to draw one 3-column table row with automatic height wrapping
    function drawRow(y, slNo, label, noteText, valueText, opts = {}) {
      const fontSizeL = opts.fontSizeL || 8.05;
      const fontSizeV = opts.fontSizeV || 8.35;
      const padX = 2.1;
      const padY = opts.padY || 1.45;
      const lineH = opts.lineH || 3.15;

      doc.setFont("times", "normal");
      doc.setFontSize(fontSizeL);
      const labelLines = doc.splitTextToSize(safePdfText(label), col2W - padX * 2);

      let noteLines = [];
      if (noteText) {
        doc.setFont("times", "italic");
        doc.setFontSize(6.9);
        noteLines = doc.splitTextToSize(safePdfText(noteText), col2W - padX * 2);
      }

      doc.setFont("helvetica", opts.boldValue ? "bold" : "normal");
      doc.setFontSize(fontSizeV);
      const valLines = doc.splitTextToSize(safePdfText(valueText || "-"), col3W - padX * 2);

      const leftH = labelLines.length * lineH + (noteLines.length ? noteLines.length * 2.65 + 0.4 : 0);
      const rightH = valLines.length * (lineH + 0.05);
      const minH = opts.minH || 5.8;
      const rowH = Math.max(minH, leftH + padY * 2, rightH + padY * 2);

      // Cell outlines
      doc.rect(marginL, y, col1W, rowH);
      doc.rect(marginL + col1W, y, col2W, rowH);
      doc.rect(marginL + col1W + col2W, y, col3W, rowH);

      // Sl. No.
      doc.setFont("times", "bold");
      doc.setFontSize(8.2);
      doc.setTextColor(...inkBlack);
      doc.text(safePdfText(slNo), marginL + col1W / 2, y + padY + 2.75, { align: "center" });

      // Label + optional note
      doc.setFont("times", "normal");
      doc.setFontSize(fontSizeL);
      doc.setTextColor(...inkBlack);
      doc.text(labelLines, marginL + col1W + padX, y + padY + 2.65);

      if (noteLines.length) {
        doc.setFont("times", "italic");
        doc.setFontSize(6.9);
        doc.setTextColor(...inkMuted);
        doc.text(noteLines, marginL + col1W + padX, y + padY + 2.65 + labelLines.length * lineH + 0.3);
      }

      // Value
      doc.setFont("helvetica", opts.boldValue ? "bold" : "normal");
      doc.setFontSize(fontSizeV);
      doc.setTextColor(...inkBlue);
      doc.text(valLines, marginL + col1W + col2W + padX, y + padY + 2.65);

      return y + rowH;
    }

    function drawSectionHeader(y, text) {
      const h = 6.0;
      doc.setFillColor(...headerBg);
      doc.rect(marginL, y, tableW, h, "FD");
      doc.setFont("times", "bold");
      doc.setFontSize(8.8);
      doc.setTextColor(...inkBlack);
      doc.text(safePdfText(text), marginL + 2.5, y + 4.15);
      return y + h;
    }

    /* ============================================================
       PAGE 1: FORM NO. 121 — PART A
       ============================================================ */
    let y = 11.5;

    // Top Official Title Block
    doc.setFont("times", "bold");
    doc.setFontSize(13.2);
    doc.setTextColor(...inkBlack);
    doc.text("FORM NO. 121", pageW / 2, y, { align: "center" });
    y += 4.3;

    doc.setFont("times", "normal");
    doc.setFontSize(9.2);
    doc.text("[See rule 211]", pageW / 2, y, { align: "center" });
    y += 4.6;

    doc.setFont("times", "bold");
    doc.setFontSize(9.8);
    doc.text(
      "Declaration under section 393(6) for receipt of certain incomes without deduction of tax",
      pageW / 2,
      y,
      { align: "center" }
    );
    y += 4.6;

    // PART A Band
    doc.setFillColor(246, 246, 246);
    doc.setLineWidth(0.35);
    doc.rect(marginL, y, tableW, 9.6, "FD");
    doc.setLineWidth(0.28);

    doc.setFont("times", "bold");
    doc.setFontSize(9.5);
    doc.text("PART A", pageW / 2, y + 3.8, { align: "center" });

    doc.setFont("times", "italic");
    doc.setFontSize(8.0);
    doc.text(
      "[To be Filled by the person for receipt of certain incomes without deduction of tax]",
      pageW / 2,
      y + 7.6,
      { align: "center" }
    );
    y += 11.6;

    // Section 1: Details of the declarant
    y = drawSectionHeader(y, "Details of the declarant");
    y = drawRow(y, "1.", "Name", "(refer Note 1)", data.fullName, { boldValue: true });
    y = drawRow(y, "2.", "Address", "(refer Note 2)", formatAddress(data), { minH: 11.5, fontSizeV: 7.85, lineH: 3.0 });
    y = drawRow(y, "3.", "Permanent Account Number", "", (data.pan || "").toUpperCase(), { boldValue: true });
    y = drawRow(y, "4.", "Status", "(refer Note 3)", data.status);
    y = drawRow(y, "5.", "Residential status", "(refer Note 4)", data.residentialStatus);

    const ageApplicable = data.status === "Individual" && data.residentialStatus === "Resident";
    const ageDisplay = ageApplicable ? (data.seniorCitizen || "-") : "Not Applicable";
    y = drawRow(
      y,
      "5(a).",
      "If resident individual, whether age is 60 years or more at any time during the tax year",
      "(Yes/No)",
      ageDisplay
    );
    y = drawRow(y, "6.", "Email id", "", data.email);

    // Row 7: Contact number with split Country Code / Number sub-boxes
    {
      const rowH = 11.2;
      doc.rect(marginL, y, col1W, rowH);
      doc.rect(marginL + col1W, y, col2W, rowH);
      doc.rect(marginL + col1W + col2W, y, col3W, rowH);

      doc.setFont("times", "bold");
      doc.setFontSize(8.4);
      doc.setTextColor(...inkBlack);
      doc.text("7.", marginL + col1W / 2, y + 6.5, { align: "center" });

      doc.setFont("times", "normal");
      doc.text("Contact number", marginL + col1W + 2.2, y + 6.5);

      const ccW = 24;
      const numW = col3W - ccW;
      const rx = marginL + col1W + col2W;

      doc.line(rx + ccW, y, rx + ccW, y + rowH);
      doc.line(rx, y + 4.8, rx + col3W, y + 4.8);

      doc.setFont("times", "bold");
      doc.setFontSize(7.6);
      doc.setTextColor(...inkMuted);
      doc.text("Country Code", rx + ccW / 2, y + 3.4, { align: "center" });
      doc.text("Number", rx + ccW + numW / 2, y + 3.4, { align: "center" });

      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.7);
      doc.setTextColor(...inkBlue);
      doc.text(safePdfText(data.countryCode || "+91"), rx + ccW / 2, y + 8.9, { align: "center" });
      doc.text(safePdfText(data.phone || "-"), rx + ccW + numW / 2, y + 8.9, { align: "center" });

      y += rowH;
    }

    y = drawRow(y, "8.", "Tax Year (for which declaration is made)", "", data.taxYear, { boldValue: true });

    // Section 2: Details of income
    y += 1.2;
    y = drawSectionHeader(y, "Details of income");
    const manyNatures = Array.isArray(data.incomeNatures) && data.incomeNatures.length > 3;
    y = drawRow(
      y,
      "9.",
      "Nature of income",
      "(refer Note 5)",
      getNatureText(data.incomeNatures),
      {
        minH: 11.5,
        fontSizeV: manyNatures ? 6.5 : 7.55,
        lineH: manyNatures ? 2.6 : 3.05,
        padY: manyNatures ? 1.25 : 1.5
      }
    );
    y = drawRow(
      y,
      "10.",
      "Estimated income for which declaration is made",
      "",
      formatAmountPdf(col10),
      { boldValue: true }
    );
    y = drawRow(
      y,
      "11.",
      "Details of Form No. 121 other than this form filed during the tax year, if any",
      "(refer Note 6) (Yes/No)",
      data.filedEarlier || "No"
    );
    y = drawRow(
      y,
      "11(a).",
      "Total number of Form No. 121 filed earlier",
      "",
      data.filedEarlier === "Yes" ? String(data.earlierCount || 0) : "0"
    );
    y = drawRow(
      y,
      "11(b).",
      "Aggregate amount of income for which Form No. 121 were filed",
      "",
      data.filedEarlier === "Yes" ? formatAmountPdf(col11b) : "Rs. 0"
    );
    y = drawRow(
      y,
      "12.",
      "Aggregate amount of income for which declaration is made during the tax year [sum of column 10 and 11(b)]",
      "",
      formatAmountPdf(col12),
      { boldValue: true }
    );
    y = drawRow(
      y,
      "13.",
      "Estimated total income of the tax year including the income mentioned in column 12",
      "(refer Note 7)",
      formatAmountPdf(col13),
      { boldValue: true }
    );

    // Row 14: ITR table for previous two tax years
    {
      const headH = 7.4;
      const subHeadH = 7.2;
      const dataRowH = 6.8;

      doc.setFillColor(...headerBg);
      doc.rect(marginL, y, col1W, headH, "FD");
      doc.setFillColor(...headerBg);
      doc.rect(marginL + col1W, y, tableW - col1W, headH, "FD");

      doc.setFont("times", "bold");
      doc.setFontSize(8.2);
      doc.setTextColor(...inkBlack);
      doc.text("14.", marginL + col1W / 2, y + 4.8, { align: "center" });
      doc.text(
        "Details of last of the ITR filed for previous two tax years",
        marginL + col1W + 2.2,
        y + 4.8
      );
      y += headH;

      const tCols = [14, 38, 76, tableW - 14 - 38 - 76]; // 14, 38, 76, 56
      const headers = ["Sl. No.", "Tax Year", "Acknowledgment Number", "Return Income"];
      let tx = marginL;
      tCols.forEach((w, idx) => {
        // Must reset fill color before each FD rect because doc.text() alters fill state
        doc.setFillColor(246, 246, 246);
        doc.rect(tx, y, w, subHeadH, "FD");
        doc.setFont("times", "bold");
        doc.setFontSize(7.9);
        doc.setTextColor(...inkBlack);
        doc.text(headers[idx], tx + w / 2, y + 4.6, { align: "center" });
        tx += w;
      });
      y += subHeadH;

      const itrRows = data.filedITR === "Yes"
        ? [
            {
              sl: "1.",
              yr: data.itr1Year || "2025-26",
              ack: data.itr1Ack || "-",
              inc: data.itr1Income !== "" && data.itr1Income !== undefined ? formatAmountPdf(data.itr1Income) : "-"
            },
            {
              sl: "2.",
              yr: data.itr2Year || "2024-25",
              ack: data.itr2Ack || "-",
              inc: data.itr2Income !== "" && data.itr2Income !== undefined ? formatAmountPdf(data.itr2Income) : "-"
            }
          ]
        : [
            { sl: "1.", yr: "N/A", ack: "-", inc: "-" },
            { sl: "2.", yr: "N/A", ack: "-", inc: "-" }
          ];

      itrRows.forEach((row) => {
        let rx = marginL;
        const vals = [row.sl, row.yr, row.ack, row.inc];
        tCols.forEach((w, idx) => {
          doc.rect(rx, y, w, dataRowH);
          doc.setFont(idx === 0 ? "times" : "helvetica", idx === 0 ? "bold" : "normal");
          doc.setFontSize(8.2);
          doc.setTextColor(...(idx === 0 ? inkBlack : inkBlue));
          doc.text(safePdfText(vals[idx]), rx + w / 2, y + 4.9, { align: "center" });
          rx += w;
        });
        y += dataRowH;
      });
    }

    // Amount unit note (matches Note 14 gently)
    y += 4.5;
    if (y < pageH - 18) {
      doc.setFont("times", "italic");
      doc.setFontSize(7.4);
      doc.setTextColor(...inkMuted);
      doc.text("Note: All monetary amounts are shown in Indian Rupees (INR / Rs.).", marginL, y);
    }

    // Page 1 Footer
    doc.setDrawColor(190, 190, 190);
    doc.line(marginL, pageH - 13, pageW - marginR, pageH - 13);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(100, 100, 100);
    doc.text("FORM NO. 121 (Part A) - Income-tax Rules, 2026", marginL, pageH - 8.5);
    doc.text("Page 1 of 2", pageW - marginR, pageH - 8.5, { align: "right" });

    /* ============================================================
       PAGE 2: DECLARATION
       ============================================================ */
    doc.addPage("a4", "portrait");
    doc.setDrawColor(...borderCol);
    doc.setLineWidth(0.28);

    // Subtle outer border frame on Page 2 for crisp official printed look
    doc.rect(marginL, 14, tableW, pageH - 36);

    let py = 28;
    doc.setFont("times", "bold");
    doc.setFontSize(11);
    doc.setTextColor(...inkMuted);
    doc.text("FORM NO. 121 - PART A (Continued)", pageW / 2, py, { align: "center" });
    py += 11;

    doc.setFont("times", "bold");
    doc.setFontSize(15);
    doc.setTextColor(...inkBlack);
    doc.text("DECLARATION", pageW / 2, py, { align: "center" });
    // Underline DECLARATION
    const titleW = doc.getTextWidth("DECLARATION");
    doc.setLineWidth(0.45);
    doc.line(pageW / 2 - titleW / 2, py + 1.2, pageW / 2 + titleW / 2, py + 1.2);
    doc.setLineWidth(0.28);
    py += 16;

    const innerL = marginL + 11;
    const innerW = tableW - 22;

    // Opening declaration sentence with filled Name and PAN
    const fullName = safePdfText(data.fullName || "................................................");
    const pan = safePdfText((data.pan || "....................").toUpperCase());
    const taxYear = safePdfText(data.taxYear || "2026-27");

    doc.setFont("times", "normal");
    doc.setFontSize(11.0);
    doc.setTextColor(...inkBlack);
    const intro = `I,  ${fullName},  having Permanent Account Number  ${pan},  do hereby declare that -`;
    const introLines = doc.splitTextToSize(intro, innerW);
    doc.text(introLines, innerL, py, { lineHeightFactor: 1.55 });
    py += introLines.length * 6.4 + 8;

    const clauses = [
      {
        num: "(i)",
        text: "to the best of my knowledge and belief what is stated above is correct, complete and is truly stated."
      },
      {
        num: "(ii)",
        text: "the incomes referred to in this form are not includible in the total income of any other person under sections 96 to 99."
      },
      {
        num: "(iii)",
        text: `tax on my estimated total income as referred to in column 13 of Part A (including the income referred to in column 12 of Part A) for tax year ${taxYear} will be nil.`
      },
      {
        num: "(iv)",
        text: `my income as referred to in column 12 of Part A does not exceed the maximum amount not chargeable to tax for tax year ${taxYear} (not to be applicable in case of resident individual of age of sixty years or more at any time during the tax year).`
      },
      {
        num: "(v)",
        text: "in case this declaration is found to be false, I shall be liable to prosecution/penalty under the Act."
      }
    ];

    clauses.forEach((clause) => {
      doc.setFont("times", "bold");
      doc.setFontSize(10.8);
      doc.setTextColor(...inkBlack);
      doc.text(clause.num, innerL, py);

      doc.setFont("times", "normal");
      doc.setFontSize(10.8);
      const lines = doc.splitTextToSize(safePdfText(clause.text), innerW - 12);
      doc.text(lines, innerL + 12, py, { lineHeightFactor: 1.55 });
      py += lines.length * 6.1 + 7.5;
    });

    // Summary Reference Box (helpful for declarant & bank clerk verifying Page 2)
    py += 6;
    doc.setFillColor(248, 248, 248);
    doc.setDrawColor(180, 180, 180);
    doc.rect(innerL, py, innerW, 20, "FD");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.8);
    doc.setTextColor(...inkMuted);
    doc.text("KEY DECLARATION SUMMARY (FROM PART A)", innerL + 4, py + 5.6);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.8);
    doc.setTextColor(...inkBlue);
    doc.text(`Tax Year: ${taxYear}`, innerL + 4, py + 11.4);
    doc.text(`Col. 12 Income: ${formatAmountPdf(col12)}`, innerL + 52, py + 11.4);
    doc.text(`Col. 13 Total Income: ${formatAmountPdf(col13)}`, innerL + 106, py + 11.4);
    doc.text(
      `Age 60+ Resident: ${ageApplicable ? data.seniorCitizen : "Not Applicable"}`,
      innerL + 4,
      py + 16.6
    );
    doc.text(`Status: ${safePdfText(data.status || "-")}`, innerL + 52, py + 16.6);
    doc.setDrawColor(...borderCol);

    // Signature Block
    py += 44;
    const leftX = innerL;
    const rightX = innerL + innerW - 68;

    doc.setFont("times", "normal");
    doc.setFontSize(11);
    doc.setTextColor(...inkBlack);
    doc.text("Place:", leftX, py);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(...inkBlue);
    doc.text(safePdfText(data.place || "Kolkata"), leftX + 16, py);
    doc.setDrawColor(120, 120, 120);
    doc.line(leftX + 14, py + 1.2, leftX + 68, py + 1.2);

    doc.setFont("times", "normal");
    doc.setTextColor(...inkBlack);
    doc.text("Date:", leftX, py + 12);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(...inkBlue);
    doc.text(safePdfText(formatDateDisplay(data.date)), leftX + 16, py + 12);
    doc.line(leftX + 14, py + 13.2, leftX + 68, py + 13.2);

    // Optional drawn signature image
    if (data.signatureDataUrl && data.signatureDataUrl.startsWith("data:image/png")) {
      try {
        doc.addImage(data.signatureDataUrl, "PNG", rightX + 6, py - 19, 54, 18);
      } catch (_err) {
        // Leave blank for wet-ink signature if image fails
      }
    }

    doc.setDrawColor(...inkBlack);
    doc.setLineWidth(0.35);
    doc.line(rightX, py + 1, rightX + 66, py + 1);
    doc.setFont("times", "bold");
    doc.setFontSize(10.5);
    doc.setTextColor(...inkBlack);
    doc.text("Signature of the Declarant", rightX + 33, py + 6.5, { align: "center" });

    doc.setFont("times", "normal");
    doc.setFontSize(10.2);
    const sigName = doc.splitTextToSize(`Name: ${fullName}`, 74);
    doc.text(sigName, rightX + 33, py + 14, { align: "center" });

    // Gentle verification note at bottom inside frame
    const noteY = pageH - 36;
    doc.setFont("times", "italic");
    doc.setFontSize(8.0);
    doc.setTextColor(...inkMuted);
    const verifyNote = doc.splitTextToSize(
      "Note: Before signing, please satisfy yourself that the information furnished above is true, correct and complete in all respects. Making a false statement attracts prosecution under section 482 of the Income-tax Act, 2025.",
      innerW
    );
    doc.text(verifyNote, innerL, noteY);

    // Page 2 Footer
    doc.setDrawColor(190, 190, 190);
    doc.setLineWidth(0.28);
    doc.line(marginL, pageH - 13, pageW - marginR, pageH - 13);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(100, 100, 100);
    doc.text("FORM NO. 121 (Declaration) - Income-tax Rules, 2026", marginL, pageH - 8.5);
    doc.text("Page 2 of 2", pageW - marginR, pageH - 8.5, { align: "right" });

    return doc;
  }

  global.Form121PDF = {
    generate: generateForm121PDF,
    NATURE_LABELS,
    formatINR,
    formatAmountPdf,
    formatDateDisplay,
    formatAddress,
    getNatureText
  };
})(window);
