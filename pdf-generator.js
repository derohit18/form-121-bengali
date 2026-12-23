/* ============================================================
   Official Form No. 121 PDF Generator (Exact 2 Pages, NO Notes)
   Based verbatim on Income Tax Department Form No. 121
   [See rule 211] Declaration under section 393(6) —
   Page 1 of 2: PART A (Details of declarant 1–8, income 9–14,
                        AND Declaration clauses (i)–(v) + blank sig)
   Page 2 of 2: PART B (Verification declaration, payer details 1–7,
                        declarant & declaration details 8–18, blank sig)
   Notes section is intentionally excluded.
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
    const marginL = 11.5;
    const marginR = 11.5;
    const tableW = pageW - marginL - marginR; // 187 mm
    const col1W = 12.5;
    const col2W = 79;
    const col3W = tableW - col1W - col2W; // 95.5 mm

    const col10 = Number(data.estimatedIncome) || 0;
    const col11b = data.filedEarlier === "Yes" ? (Number(data.earlierAmount) || 0) : 0;
    const col12 = col10 + col11b;
    const col13 = Number(data.totalIncome) || 0;
    const ageApplicable = data.status === "Individual" && data.residentialStatus === "Resident";
    const ageDisplay = ageApplicable ? (data.seniorCitizen || "-") : "Not Applicable";
    const fullName = safePdfText(data.fullName || "................................................");
    const pan = safePdfText((data.pan || "....................").toUpperCase());
    const taxYear = safePdfText(data.taxYear || "2026-27");
    const fullAddr = formatAddress(data) || "-";
    const cc = safePdfText(data.countryCode || "+91");
    const phone = safePdfText(data.phone || "-");
    const email = safePdfText(data.email || "-");

    const borderCol = [40, 40, 40];
    const headerBg = [238, 238, 238];
    const subHeaderBg = [246, 246, 246];
    const inkBlack = [17, 17, 17];
    const inkBlue = [12, 34, 72];
    const inkMuted = [85, 85, 85];

    doc.setDrawColor(...borderCol);
    doc.setLineWidth(0.26);

    function drawRow(y, slNo, label, valueText, opts = {}) {
      const fontSizeL = opts.fontSizeL || 7.65;
      const fontSizeV = opts.fontSizeV || 7.9;
      const padX = 2.0;
      const padY = opts.padY !== undefined ? opts.padY : 1.1;
      const lineH = opts.lineH || 2.85;
      const valLineH = opts.valLineH || lineH;

      doc.setFont("times", "normal");
      doc.setFontSize(fontSizeL);
      const labelLines = doc.splitTextToSize(safePdfText(label), col2W - padX * 2);

      const hasVal = valueText !== "" && valueText !== null && valueText !== undefined;
      doc.setFont("helvetica", opts.boldValue ? "bold" : "normal");
      doc.setFontSize(fontSizeV);
      const valLines = hasVal ? doc.splitTextToSize(safePdfText(valueText), col3W - padX * 2) : [];

      const actualLabelLineH = Math.max(lineH, fontSizeL * 0.352778 * 1.15);
      const actualValLineH = Math.max(valLineH, fontSizeV * 0.352778 * 1.1);
      const labelBaselineOffset = 2.4;
      const valBaselineOffset = Math.min(2.45, actualValLineH * 0.82);

      const leftH = labelLines.length * actualLabelLineH;
      const rightH = valLines.length * actualValLineH;
      const minH = opts.minH || 5.0;
      const rowH = Math.max(minH, leftH + padY * 2, rightH + padY * 2);

      doc.setDrawColor(...borderCol);
      doc.rect(marginL, y, col1W, rowH);
      doc.rect(marginL + col1W, y, col2W, rowH);
      doc.rect(marginL + col1W + col2W, y, col3W, rowH);

      doc.setFont("times", "bold");
      doc.setFontSize(7.8);
      doc.setTextColor(...inkBlack);
      doc.text(safePdfText(slNo), marginL + col1W / 2, y + padY + 2.45, { align: "center" });

      doc.setFont("times", "normal");
      doc.setFontSize(fontSizeL);
      doc.setTextColor(...inkBlack);
      doc.text(labelLines, marginL + col1W + padX, y + padY + labelBaselineOffset, { lineHeightFactor: 1.15 });

      if (valLines.length) {
        doc.setFont("helvetica", opts.boldValue ? "bold" : "normal");
        doc.setFontSize(fontSizeV);
        doc.setTextColor(...(opts.mutedValue ? inkMuted : inkBlue));
        doc.text(valLines, marginL + col1W + col2W + padX, y + padY + valBaselineOffset, { lineHeightFactor: 1.1 });
      }

      return y + rowH;
    }

    function drawContactRow(y, slNo, countryCodeVal, phoneVal, rowH = 8.8) {
      doc.setDrawColor(...borderCol);
      doc.rect(marginL, y, col1W, rowH);
      doc.rect(marginL + col1W, y, col2W, rowH);
      doc.rect(marginL + col1W + col2W, y, col3W, rowH);

      doc.setFont("times", "bold");
      doc.setFontSize(7.8);
      doc.setTextColor(...inkBlack);
      doc.text(safePdfText(slNo), marginL + col1W / 2, y + rowH / 2 + 1.0, { align: "center" });

      doc.setFont("times", "normal");
      doc.setFontSize(7.65);
      doc.text("Contact number", marginL + col1W + 2.0, y + rowH / 2 + 1.0);

      const ccW = 24;
      const numW = col3W - ccW;
      const rx = marginL + col1W + col2W;

      doc.line(rx + ccW, y, rx + ccW, y + rowH);
      doc.line(rx, y + 3.9, rx + col3W, y + 3.9);

      doc.setFont("times", "bold");
      doc.setFontSize(7.1);
      doc.setTextColor(...inkMuted);
      doc.text("Country Code", rx + ccW / 2, y + 2.8, { align: "center" });
      doc.text("Number", rx + ccW + numW / 2, y + 2.8, { align: "center" });

      if (countryCodeVal || phoneVal) {
        doc.setFont("helvetica", "normal");
        doc.setFontSize(7.9);
        doc.setTextColor(...inkBlue);
        if (countryCodeVal) doc.text(safePdfText(countryCodeVal), rx + ccW / 2, y + rowH - 1.6, { align: "center" });
        if (phoneVal) doc.text(safePdfText(phoneVal), rx + ccW + numW / 2, y + rowH - 1.6, { align: "center" });
      }

      return y + rowH;
    }

    function drawSectionHeader(y, text, h = 5.3) {
      doc.setFillColor(...headerBg);
      doc.setDrawColor(...borderCol);
      doc.rect(marginL, y, tableW, h, "FD");
      doc.setFont("times", "bold");
      doc.setFontSize(8.2);
      doc.setTextColor(...inkBlack);
      doc.text(safePdfText(text), marginL + 2.2, y + h - 1.55);
      return y + h;
    }

    function drawFooter(pageLabel, rightLabel) {
      doc.setDrawColor(190, 190, 190);
      doc.setLineWidth(0.24);
      doc.line(marginL, pageH - 10.5, pageW - marginR, pageH - 10.5);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(7.2);
      doc.setTextColor(100, 100, 100);
      doc.text(pageLabel, marginL, pageH - 6.8);
      doc.text(rightLabel, pageW - marginR, pageH - 6.8, { align: "right" });
      doc.setDrawColor(...borderCol);
      doc.setLineWidth(0.26);
    }

    /* ============================================================
       PAGE 1 OF 2: COMPLETE PART A (Details 1–14 + DECLARATION)
       ============================================================ */
    let y = 10.5;
    doc.setFont("times", "bold");
    doc.setFontSize(12.2);
    doc.setTextColor(...inkBlack);
    doc.text("FORM NO. 121", pageW / 2, y, { align: "center" });
    y += 3.8;

    doc.setFont("times", "normal");
    doc.setFontSize(8.6);
    doc.text("[See rule 211]", pageW / 2, y, { align: "center" });
    y += 4.0;

    doc.setFont("times", "bold");
    doc.setFontSize(9.2);
    doc.text(
      "Declaration under section 393(6) for receipt of certain incomes without deduction of tax",
      pageW / 2,
      y,
      { align: "center" }
    );
    y += 3.6;

    doc.setFillColor(...subHeaderBg);
    doc.setLineWidth(0.32);
    doc.rect(marginL, y, tableW, 8.2, "FD");
    doc.setLineWidth(0.26);
    doc.setFont("times", "bold");
    doc.setFontSize(8.8);
    doc.text("PART A", pageW / 2, y + 3.4, { align: "center" });
    doc.setFont("times", "italic");
    doc.setFontSize(7.5);
    doc.text(
      "[To be Filled by the person for receipt of certain incomes without deduction of tax]",
      pageW / 2,
      y + 6.7,
      { align: "center" }
    );
    y += 9.5;

    // Details of the declarant (1–8)
    y = drawSectionHeader(y, "Details of the declarant");
    y = drawRow(y, "1.", "Name", data.fullName, { boldValue: true });
    y = drawRow(y, "2.", "Address", fullAddr, { minH: 9.2, fontSizeV: 7.45, lineH: 2.7, valLineH: 2.75 });
    y = drawRow(y, "3.", "Permanent Account Number", pan, { boldValue: true });
    y = drawRow(y, "4.", "Status", data.status);
    y = drawRow(y, "5.", "Residential status", data.residentialStatus);
    y = drawRow(
      y,
      "5(a).",
      "If resident individual, whether age is 60 years or more at any time during the tax year (Yes/No)",
      ageDisplay
    );
    y = drawRow(y, "6.", "Email id", email);
    y = drawContactRow(y, "7.", cc, phone, 8.4);
    y = drawRow(y, "8.", "Tax Year (for which declaration is made)", taxYear, { boldValue: true });

    // Details of income (9–14)
    y += 0.8;
    y = drawSectionHeader(y, "Details of income");
    const nCount = Array.isArray(data.incomeNatures) ? data.incomeNatures.length : 0;
    const natureFont = nCount > 4 ? 5.65 : nCount > 2 ? 6.35 : 7.1;
    const natureLineH = nCount > 4 ? 2.15 : nCount > 2 ? 2.4 : 2.65;
    y = drawRow(y, "9.", "Nature of income", getNatureText(data.incomeNatures), {
      minH: 8.6,
      fontSizeV: natureFont,
      valLineH: natureLineH,
      padY: nCount > 4 ? 0.85 : 1.05
    });
    y = drawRow(y, "10.", "Estimated income for which declaration is made", formatAmountPdf(col10), { boldValue: true });
    y = drawRow(
      y,
      "11.",
      "Details of Form No. 121 other than this form filed during the tax year, if any (Yes/No)",
      data.filedEarlier || "No"
    );
    y = drawRow(
      y,
      "11(a).",
      "Total number of Form No. 121 filed earlier",
      data.filedEarlier === "Yes" ? String(data.earlierCount || 0) : "0"
    );
    y = drawRow(
      y,
      "11(b).",
      "Aggregate amount of income for which Form No. 121 were filed",
      data.filedEarlier === "Yes" ? formatAmountPdf(col11b) : "Rs. 0"
    );
    y = drawRow(
      y,
      "12.",
      "Aggregate amount of income for which declaration is made during the tax year [sum of column 10 and 11(b)]",
      formatAmountPdf(col12),
      { boldValue: true }
    );
    y = drawRow(
      y,
      "13.",
      "Estimated total income of the tax year including the income mentioned in column 12",
      formatAmountPdf(col13),
      { boldValue: true }
    );

    // Row 14: ITR table
    {
      const headH = 5.4;
      const subHeadH = 5.5;
      const dataRowH = 5.4;

      doc.setFillColor(...headerBg);
      doc.rect(marginL, y, col1W, headH, "FD");
      doc.setFillColor(...headerBg);
      doc.rect(marginL + col1W, y, tableW - col1W, headH, "FD");
      doc.setFont("times", "bold");
      doc.setFontSize(7.8);
      doc.setTextColor(...inkBlack);
      doc.text("14.", marginL + col1W / 2, y + 3.7, { align: "center" });
      doc.text("Details of last of the ITR filed for previous two tax years", marginL + col1W + 2.0, y + 3.7);
      y += headH;

      const tCols = [12.5, 36, 80.5, tableW - 12.5 - 36 - 80.5];
      const headers = ["Sl. No.", "Tax Year", "Acknowledgment Number", "Return Income"];
      let tx = marginL;
      tCols.forEach((w, idx) => {
        doc.setFillColor(...subHeaderBg);
        doc.rect(tx, y, w, subHeadH, "FD");
        doc.setFont("times", "bold");
        doc.setFontSize(7.5);
        doc.setTextColor(...inkBlack);
        doc.text(headers[idx], tx + w / 2, y + 3.8, { align: "center" });
        tx += w;
      });
      y += subHeadH;

      const itrRows = data.filedITR === "Yes"
        ? [
            ["1.", data.itr1Year || "2025-26", data.itr1Ack || "-", data.itr1Income !== "" && data.itr1Income !== undefined ? formatAmountPdf(data.itr1Income) : "-"],
            ["2.", data.itr2Year || "2024-25", data.itr2Ack || "-", data.itr2Income !== "" && data.itr2Income !== undefined ? formatAmountPdf(data.itr2Income) : "-"]
          ]
        : [
            ["1.", "N/A", "-", "-"],
            ["2.", "N/A", "-", "-"]
          ];

      itrRows.forEach((vals) => {
        let rx = marginL;
        tCols.forEach((w, idx) => {
          doc.setDrawColor(...borderCol);
          doc.rect(rx, y, w, dataRowH);
          doc.setFont(idx === 0 ? "times" : "helvetica", idx === 0 ? "bold" : "normal");
          doc.setFontSize(7.6);
          doc.setTextColor(...(idx === 0 ? inkBlack : inkBlue));
          doc.text(safePdfText(vals[idx]), rx + w / 2, y + 3.7, { align: "center" });
          rx += w;
        });
        y += dataRowH;
      });
    }

    // DECLARATION Box on Page 1 (so ALL of Part A fits on 1 A4 sheet!)
    y += 3.0;
    const declTopY = y;
    const innerL = marginL + 4.0;
    const innerW = tableW - 8.0;

    // Pre-calculate declaration height dynamically so box fits snugly
    const intro = `I, ${fullName}, having Permanent Account Number ${pan}, do hereby declare that -`;
    doc.setFont("times", "normal");
    doc.setFontSize(8.2);
    const introLines = doc.splitTextToSize(intro, innerW);

    const clauses = [
      ["(i)", "to the best of my knowledge and belief what is stated above is correct, complete and is truly stated."],
      ["(ii)", "the incomes referred to in this form are not includible in the total income of any other person under sections 96 to 99."],
      ["(iii)", `tax on my estimated total income as referred to in column 13 of Part A (including the income referred to in column 12 of Part A) for tax year ${taxYear} will be nil.`],
      ["(iv)", `my income as referred to in column 12 of Part A does not exceed the maximum amount not chargeable to tax for tax year ${taxYear} (not to be applicable in case of resident individual of age of sixty years or more at any time during the tax year).`],
      ["(v)", "in case this declaration is found to be false, I shall be liable to prosecution/penalty under the Act."]
    ];

    doc.setFont("times", "normal");
    doc.setFontSize(7.9);
    const clauseWrapped = clauses.map(([num, txt]) => [num, doc.splitTextToSize(safePdfText(txt), innerW - 8.5)]);
    const totalClauseLines = clauseWrapped.reduce((acc, [, ls]) => acc + ls.length, 0);

    const availBottom = pageH - 13.5;
    const maxDeclH = Math.max(40, availBottom - declTopY);
    const lineStep = totalClauseLines > 9 || maxDeclH < 72 ? 3.1 : 3.45;
    const clauseGap = maxDeclH < 70 ? 0.9 : 1.5;

    const neededH = 9.0 + introLines.length * 3.6 + 2.5 + totalClauseLines * lineStep + clauseWrapped.length * clauseGap + 24;
    const declBoxH = Math.min(maxDeclH, Math.max(neededH, 68));

    doc.setDrawColor(...borderCol);
    doc.setLineWidth(0.28);
    doc.rect(marginL, declTopY, tableW, declBoxH);

    // Header band inside Declaration box
    doc.setFillColor(...headerBg);
    doc.rect(marginL, declTopY, tableW, 5.8, "FD");
    doc.setFont("times", "bold");
    doc.setFontSize(8.8);
    doc.setTextColor(...inkBlack);
    doc.text("DECLARATION", pageW / 2, declTopY + 4.1, { align: "center" });

    let dy = declTopY + 9.4;
    doc.setFont("times", "normal");
    doc.setFontSize(8.15);
    doc.setTextColor(...inkBlack);
    doc.text(introLines, innerL, dy, { lineHeightFactor: 1.25 });
    dy += introLines.length * 3.55 + 1.8;

    clauseWrapped.forEach(([num, lines]) => {
      doc.setFont("times", "bold");
      doc.setFontSize(7.9);
      doc.setTextColor(...inkBlack);
      doc.text(num, innerL, dy);

      doc.setFont("times", "normal");
      doc.setFontSize(7.9);
      doc.text(lines, innerL + 8.5, dy, { lineHeightFactor: 1.18 });
      dy += lines.length * lineStep + clauseGap;
    });

    // Place / Date / Blank offline signature line at bottom of Declaration box
    const sigBaseY = declTopY + declBoxH - 11.5;
    doc.setFont("times", "normal");
    doc.setFontSize(8.6);
    doc.setTextColor(...inkBlack);
    doc.text("Place:", innerL, sigBaseY);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(...inkBlue);
    doc.text(safePdfText(data.place || "Kolkata"), innerL + 12, sigBaseY);
    doc.setDrawColor(120, 120, 120);
    doc.line(innerL + 10.5, sigBaseY + 1.0, innerL + 56, sigBaseY + 1.0);

    doc.setFont("times", "normal");
    doc.setTextColor(...inkBlack);
    doc.text("Date:", innerL, sigBaseY + 6.5);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(...inkBlue);
    doc.text(safePdfText(formatDateDisplay(data.date)), innerL + 12, sigBaseY + 6.5);
    doc.line(innerL + 10.5, sigBaseY + 7.5, innerL + 56, sigBaseY + 7.5);

    const sigRightX = marginL + tableW - 64;
    // Blank space above line for wet-ink pen signature when submitted offline
    doc.setDrawColor(...inkBlack);
    doc.setLineWidth(0.32);
    doc.line(sigRightX, sigBaseY + 0.5, sigRightX + 58, sigBaseY + 0.5);
    doc.setFont("times", "bold");
    doc.setFontSize(8.3);
    doc.setTextColor(...inkBlack);
    doc.text("Signature of the Declarant", sigRightX + 29, sigBaseY + 4.4, { align: "center" });
    doc.setFont("times", "normal");
    doc.setFontSize(7.9);
    const sigNameLines = doc.splitTextToSize(`Name: ${fullName}`, 64);
    doc.text(sigNameLines[0], sigRightX + 29, sigBaseY + 8.5, { align: "center" });

    drawFooter("FORM NO. 121 (Part A) - Income-tax Rules, 2026", "Page 1 of 2");

    /* ============================================================
       PAGE 2 OF 2: PART B (Verification by payer / deductor)
       No Notes section included.
       ============================================================ */
    doc.addPage("a4", "portrait");
    doc.setDrawColor(...borderCol);
    doc.setLineWidth(0.26);

    let p2y = 14;
    doc.setFont("times", "bold");
    doc.setFontSize(12.2);
    doc.setTextColor(...inkBlack);
    doc.text("FORM NO. 121", pageW / 2, p2y, { align: "center" });
    p2y += 5.0;

    // PART B Banner
    doc.setFillColor(...subHeaderBg);
    doc.setLineWidth(0.32);
    doc.rect(marginL, p2y, tableW, 13.5, "FD");
    doc.setLineWidth(0.26);
    doc.setFont("times", "bold");
    doc.setFontSize(9.8);
    doc.text("PART B", pageW / 2, p2y + 4.6, { align: "center" });
    doc.setFont("times", "italic");
    doc.setFontSize(7.8);
    const partBSub = doc.splitTextToSize(
      "[Verification by the person who has received declaration(s) in Part-A from the declarant(s) and responsible for paying the income in respect of which this declaration is made]",
      tableW - 10
    );
    doc.text(partBSub, pageW / 2, p2y + 8.4, { align: "center", lineHeightFactor: 1.25 });
    p2y += 16.5;

    // Part B Verification Declaration Box
    doc.setFillColor(...headerBg);
    doc.rect(marginL, p2y, tableW, 5.8, "FD");
    doc.setFont("times", "bold");
    doc.setFontSize(8.8);
    doc.setTextColor(...inkBlack);
    doc.text("DECLARATION", pageW / 2, p2y + 4.1, { align: "center" });
    p2y += 5.8;

    const pbDeclH = 19.5;
    doc.rect(marginL, p2y, tableW, pbDeclH);
    doc.setFont("times", "normal");
    doc.setFontSize(9.4);
    doc.setTextColor(...inkBlack);
    const pbDeclText = doc.splitTextToSize(
      "I (name of authorized person) ..................................................... having Permanent Account Number .................................. hereby certify that the information pertaining to the declarant(s) above has been duly furnished.",
      tableW - 8
    );
    doc.text(pbDeclText, marginL + 4, p2y + 6.5, { lineHeightFactor: 1.55 });
    p2y += pbDeclH + 4.0;

    // Section 1: Details of the person responsible for paying income (1–7, blank for bank/payer)
    p2y = drawSectionHeader(p2y, "Details of the person responsible for paying income", 6.2);
    p2y = drawRow(p2y, "1.", "Name", "", { minH: 8.2 });
    p2y = drawRow(p2y, "2.", "Address", "", { minH: 13.5 });
    p2y = drawRow(p2y, "3.", "Tax Deduction and Collection Account Number", "", { minH: 7.8 });
    p2y = drawRow(p2y, "4.", "Permanent Account Number", "", { minH: 7.8 });
    p2y = drawRow(p2y, "5.", "Email id", "", { minH: 7.8 });
    p2y = drawContactRow(p2y, "6.", "", "", 10.5);
    p2y = drawRow(p2y, "7.", "Tax Year", taxYear, { minH: 7.6, boldValue: true });

    // Section 2: Details of the declarant and the declarations received (8–18)
    p2y += 3.5;
    p2y = drawSectionHeader(p2y, "Details of the declarant and the declarations received", 6.2);
    p2y = drawRow(p2y, "8.", "Name of the declarant", data.fullName, { minH: 7.8, boldValue: true });
    p2y = drawRow(p2y, "9.", "Permanent Account Number", pan, { minH: 7.8, boldValue: true });
    p2y = drawRow(p2y, "10.", "Unique Identification Number", "", { minH: 7.8 });
    p2y = drawRow(p2y, "11.", "Date of Birth/Incorporation (dd/mm/yyyy)", "", { minH: 7.8 });
    p2y = drawRow(p2y, "12.", "Address", fullAddr, { minH: 12.0, fontSizeV: 7.8, valLineH: 3.0 });
    p2y = drawRow(p2y, "13.", "Email id", email, { minH: 7.8 });
    p2y = drawContactRow(p2y, "14.", cc, phone, 10.5);
    p2y = drawRow(
      p2y,
      "15.",
      "Estimated income for which declaration is made (as per column 10 of Part A)",
      formatAmountPdf(col10),
      { minH: 8.6, boldValue: true }
    );
    p2y = drawRow(
      p2y,
      "16.",
      "Estimated total income of the tax year of the declarant (as per column 13 of Part A)",
      formatAmountPdf(col13),
      { minH: 8.6, boldValue: true }
    );
    p2y = drawRow(
      p2y,
      "17.",
      "Aggregate amount of income for which declaration is made during the tax year (as per column 12 of Part A)",
      formatAmountPdf(col12),
      { minH: 9.2, boldValue: true }
    );
    p2y = drawRow(
      p2y,
      "18.",
      "Date on which declaration is received (dd/mm/yyyy)",
      "",
      { minH: 8.2 }
    );

    // Part B Authorized Person Signature Block (Left blank for offline completion)
    p2y += 22.0;
    const pbLeftX = marginL + 4;
    const pbRightX = marginL + tableW - 68;

    doc.setFont("times", "normal");
    doc.setFontSize(9.8);
    doc.setTextColor(...inkBlack);
    doc.text("Place:", pbLeftX, p2y);
    doc.setDrawColor(120, 120, 120);
    doc.line(pbLeftX + 12, p2y + 1.0, pbLeftX + 64, p2y + 1.0);

    doc.text("Date:", pbLeftX, p2y + 10.5);
    doc.line(pbLeftX + 12, p2y + 11.5, pbLeftX + 64, p2y + 11.5);

    doc.setDrawColor(...inkBlack);
    doc.setLineWidth(0.32);
    doc.line(pbRightX, p2y + 0.8, pbRightX + 64, p2y + 0.8);
    doc.setFont("times", "bold");
    doc.setFontSize(9.4);
    doc.text("Signature of the authorized person", pbRightX + 32, p2y + 5.8, { align: "center" });

    doc.setFont("times", "normal");
    doc.setFontSize(9.2);
    doc.text("Name: ..............................................", pbRightX + 32, p2y + 12.2, { align: "center" });

    drawFooter("FORM NO. 121 (Part B) - Income-tax Rules, 2026", "Page 2 of 2");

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
