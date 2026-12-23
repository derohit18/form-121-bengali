/* ============================================================
   ফর্ম ১২১ সহায়িকা — Interactive Step-by-Step Bengali Wizard
   Natural Kolkata newspaper Bengali (Anandabazar / Ei Samay tone)
   Client-side only • Zero server upload • Mobile-first UX
   ============================================================ */

(function () {
  "use strict";

  const STORAGE_KEY = "form121_bengali_draft_v1";
  const BN_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

  function toBnNum(val) {
    return String(val).replace(/\d/g, (d) => BN_DIGITS[Number(d)]);
  }

  function hasBengaliScript(str) {
    return /[\u0980-\u09FF]/.test(String(str || ""));
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatINR(num) {
    const n = Number(num);
    if (!Number.isFinite(n)) return "0";
    return n.toLocaleString("en-IN", { maximumFractionDigits: 2 });
  }

  // Friendly Indian amount reading in Kolkata Bangla
  function amountInBengaliWords(num) {
    const n = Number(num);
    if (!Number.isFinite(n) || n <= 0) return "";
    if (n >= 10000000) {
      return `প্রায় ${toBnNum((n / 10000000).toFixed(2).replace(/\.00$/, ""))} কোটি টাকা`;
    }
    if (n >= 100000) {
      return `প্রায় ${toBnNum((n / 100000).toFixed(2).replace(/\.00$/, ""))} লক্ষ টাকা`;
    }
    if (n >= 1000) {
      return `প্রায় ${toBnNum((n / 1000).toFixed(2).replace(/\.00$/, ""))} হাজার টাকা`;
    }
    return `${toBnNum(Math.round(n))} টাকা`;
  }

  function todayISO() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function todayBengaliDisplay() {
    const months = [
      "জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন",
      "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর"
    ];
    const now = new Date();
    return `${toBnNum(now.getDate())} ${months[now.getMonth()]}, ${toBnNum(now.getFullYear())}`;
  }

  function defaultState() {
    return {
      fullName: "",
      flat: "",
      road: "",
      pin: "",
      postOffice: "",
      area: "",
      district: "",
      state: "West Bengal",
      country: "India",
      pan: "",
      status: "Individual",
      residentialStatus: "Resident",
      seniorCitizen: "",
      email: "",
      countryCode: "+91",
      phone: "",
      taxYear: "2026-27",
      incomeNatures: ["e"],
      estimatedIncome: "",
      filedEarlier: "No",
      earlierCount: "1",
      earlierAmount: "",
      totalIncome: "",
      filedITR: "No",
      itr1Year: "2025-26",
      itr1Ack: "",
      itr1Income: "",
      itr2Year: "2024-25",
      itr2Ack: "",
      itr2Income: "",
      place: "Kolkata",
      date: todayISO(),
      consentAccepted: false
    };
  }

  const STATUS_OPTIONS = [
    {
      value: "Individual",
      title: "ব্যক্তিগত (Individual)",
      desc: "নিজের নামের ব্যাঙ্ক অ্যাকাউন্ট, FD বা PF-এর জন্য — সবচেয়ে সাধারণ।",
      tag: "সাধারণ"
    },
    {
      value: "HUF",
      title: "অবিভক্ত হিন্দু পরিবার (HUF)",
      desc: "হিন্দু আনডিভাইডেড ফ্যামিলি অ্যাকাউন্টের ক্ষেত্রে।"
    },
    {
      value: "Trust",
      title: "ট্রাস্ট / অছি পরিষদ (Trust)",
      desc: "পাবলিক বা প্রাইভেট ট্রাস্টের জন্য।"
    },
    {
      value: "AOP / BOI",
      title: "AOP / BOI",
      desc: "অ্যাসোসিয়েশন অব পার্সন্স বা বডি অব ইন্ডিভিজুয়ালস।"
    },
    {
      value: "Artificial Juridical Person",
      title: "অন্যান্য অনুমোদিত সংস্থা",
      desc: "কোম্পানি বা ফার্ম ছাড়া অন্যান্য স্বীকৃত প্রতিষ্ঠান (AJP)।"
    },
    {
      value: "Local Authority",
      title: "স্থানীয় কর্তৃপক্ষ",
      desc: "পুরসভা, পঞ্চায়েত বা অনুরূপ স্থানীয় সংস্থা।"
    }
  ];

  const RESIDENTIAL_OPTIONS = [
    {
      value: "Resident",
      title: "ভারতের বাসিন্দা (Resident)",
      desc: "সাধারণত যাঁরা বছরের বেশির ভাগ সময় ভারতে থাকেন।",
      tag: "সাধারণ"
    },
    {
      value: "Resident but not ordinarily resident",
      title: "বাসিন্দা, তবে সাধারণভাবে নয় (RNOR)",
      desc: "বিদেশ থেকে সম্প্রতি ভারতে স্থায়ীভাবে ফিরে এলে প্রযোজ্য হতে পারে।"
    },
    {
      value: "Non-resident",
      title: "প্রবাসী ভারতীয় (Non-resident)",
      desc: "বিদেশে স্থায়ীভাবে বসবাসকারী (ফর্ম ১২১ সাধারণত NRI-দের জন্য প্রযোজ্য নয়)।"
    }
  ];

  const NATURE_OPTIONS = [
    {
      value: "e",
      code: "(e)",
      title: "ব্যাঙ্ক, কো-অপারেটিভ ব্যাঙ্ক বা পোস্ট অফিসের সুদ",
      desc: "FD, RD, সিনিয়র সিটিজেন সেভিংস, বন্ড বা সিকিউরিটির সুদ।",
      tag: "সবচেয়ে সাধারণ"
    },
    {
      value: "a",
      code: "(a)",
      title: "প্রভিডেন্ট ফান্ড (EPF / PF) তোলার টাকা",
      desc: "স্বীকৃত প্রভিডেন্ট ফান্ড থেকে প্রাপ্য সঞ্চিত অর্থ।"
    },
    {
      value: "g",
      code: "(g)",
      title: "ভারতীয় কোম্পানির ডিভিডেন্ড আয়",
      desc: "শেয়ার বা প্রেফারেন্স শেয়ার থেকে প্রাপ্ত লভ্যাংশ।"
    },
    {
      value: "d",
      code: "(d)",
      title: "মিউচুয়াল ফান্ড বা নির্দিষ্ট ইউনিট থেকে আয়",
      desc: "Mutual Fund, Specified Undertaking বা Specified Company-র ইউনিট।"
    },
    {
      value: "f",
      code: "(f)",
      title: "জীবন বিমা পলিসি ও বোনাসের টাকা",
      desc: "ম্যাচিউরিটি বা অন্যান্য করযোগ্য বিমা প্রাপ্তি।"
    },
    {
      value: "c",
      code: "(c)",
      title: "বাড়িভাড়া থেকে আয়",
      desc: "নির্দিষ্ট ব্যক্তির (Specified person) কাছ থেকে পাওয়া ভাড়া।"
    },
    {
      value: "b",
      code: "(b)",
      title: "বিমা কমিশন",
      desc: "পলিসি করানো বা নবীকরণ বাবদ কমিশন।"
    }
  ];

  const WEST_BENGAL_PLACES = ["Kolkata", "Howrah", "Salt Lake", "Siliguri", "Durgapur", "Kalyani"];
  const WB_DISTRICTS = [
    "Kolkata", "North 24 Parganas", "South 24 Parganas", "Howrah",
    "Hooghly", "Paschim Bardhaman", "Purba Bardhaman", "Darjeeling", "Nadia"
  ];

  let state = defaultState();
  let currentView = "welcome"; // "welcome" | "step" | "preview"
  let currentStepId = "name";
  let navDirection = "forward";
  let activePreviewPage = 1;
  let toastTimer = null;
  let hasSavedDraft = false;

  // Load saved draft if present
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object" && (parsed.fullName || parsed.pan || parsed.estimatedIncome)) {
        hasSavedDraft = true;
        state = { ...defaultState(), ...parsed };
      }
    }
  } catch (_err) {
    // Ignore storage errors
  }

  function saveDraft() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      hasSavedDraft = true;
    } catch (_err) {
      // Ignore quota errors (e.g., private mode)
    }
  }

  function clearDraft() {
    state = defaultState();
    hasSavedDraft = false;
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (_err) {
      // Ignore
    }
  }

  function col12Value() {
    const a = Number(state.estimatedIncome) || 0;
    const b = state.filedEarlier === "Yes" ? (Number(state.earlierAmount) || 0) : 0;
    return a + b;
  }

  function suggestStatusFromPan(pan) {
    if (!pan || pan.length < 4) return null;
    const ch = pan[3].toUpperCase();
    const map = {
      P: "Individual",
      H: "HUF",
      T: "Trust",
      A: "AOP / BOI",
      B: "AOP / BOI",
      J: "Artificial Juridical Person",
      L: "Local Authority"
    };
    return map[ch] || null;
  }

  // Dynamic ordered steps based on conditional answers
  function getActiveSteps() {
    const steps = [
      { id: "name", label: "পুরো নাম", section: "ব্যক্তিগত তথ্য", ref: "Part A • Col. 1" },
      { id: "address1", label: "বাড়ি ও রাস্তার ঠিকানা", section: "ব্যক্তিগত তথ্য", ref: "Part A • Col. 2" },
      { id: "address2", label: "পিনকোড, পোস্ট অফিস ও জেলা", section: "ব্যক্তিগত তথ্য", ref: "Part A • Col. 2" },
      { id: "pan", label: "প্যান (PAN) নম্বর", section: "ব্যক্তিগত তথ্য", ref: "Part A • Col. 3" },
      { id: "status", label: "আবেদনকারীর পরিচয়", section: "ব্যক্তিগত তথ্য", ref: "Part A • Col. 4" },
      { id: "residential", label: "আবাসিক মর্যাদা", section: "ব্যক্তিগত তথ্য", ref: "Part A • Col. 5" }
    ];

    if (state.status === "Individual" && state.residentialStatus === "Resident") {
      steps.push({ id: "age", label: "বয়স ৬০+ কি?", section: "ব্যক্তিগত তথ্য", ref: "Part A • Col. 5(a)" });
    }

    steps.push(
      { id: "email", label: "ই-মেইল আইডি", section: "যোগাযোগের তথ্য", ref: "Part A • Col. 6" },
      { id: "phone", label: "মোবাইল নম্বর", section: "যোগাযোগের তথ্য", ref: "Part A • Col. 7" },
      { id: "taxYear", label: "কর বছর", section: "যোগাযোগের তথ্য", ref: "Part A • Col. 8" },
      { id: "nature", label: "আয়ের খাত", section: "আয়ের বিবরণ", ref: "Part A • Col. 9" },
      { id: "estimatedIncome", label: "এই ফর্মের আনুমানিক আয়", section: "আয়ের বিবরণ", ref: "Part A • Col. 10" },
      { id: "earlierCheck", label: "আগে ফর্ম ১২১ দিয়েছেন?", section: "আয়ের বিবরণ", ref: "Part A • Col. 11" }
    );

    if (state.filedEarlier === "Yes") {
      steps.push({ id: "earlierDetails", label: "আগের ফর্ম ১২১-এর হিসাব", section: "আয়ের বিবরণ", ref: "Part A • Col. 11(a)–(b)" });
    }

    steps.push(
      { id: "totalIncome", label: "বছরের আনুমানিক মোট আয়", section: "আয়ের বিবরণ", ref: "Part A • Col. 13" },
      { id: "itrCheck", label: "আগের ২ বছরের ITR", section: "রিটার্ন তথ্য", ref: "Part A • Col. 14" }
    );

    if (state.filedITR === "Yes") {
      steps.push({ id: "itrDetails", label: "ITR-এর বিবরণ", section: "রিটার্ন তথ্য", ref: "Part A • Col. 14" });
    }

    steps.push({ id: "declaration", label: "স্থান, তারিখ ও ঘোষণা", section: "চূড়ান্ত ঘোষণা", ref: "Page 1 • Declaration" });
    return steps;
  }

  // DOM References
  const appMain = document.getElementById("appMain");
  const screenStage = document.getElementById("screenStage");
  const wizardFooter = document.getElementById("wizardFooter");
  const btnBack = document.getElementById("btnBack");
  const btnNext = document.getElementById("btnNext");
  const btnHome = document.getElementById("btnHome");
  const btnJumpMenu = document.getElementById("btnJumpMenu");
  const stepPill = document.getElementById("stepPill");
  const progressFill = document.getElementById("progressFill");
  const jumpDrawer = document.getElementById("jumpDrawer");
  const jumpList = document.getElementById("jumpList");
  const btnCloseDrawer = document.getElementById("btnCloseDrawer");
  const toastEl = document.getElementById("toast");

  function showToast(msg, duration = 3200) {
    toastEl.textContent = msg;
    toastEl.classList.add("is-open");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("is-open");
    }, duration);
  }

  function showError(msg) {
    const el = document.getElementById("stepError");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("is-visible");
    el.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function clearError() {
    const el = document.getElementById("stepError");
    if (el) {
      el.textContent = "";
      el.classList.remove("is-visible");
    }
  }

  function updateHeaderAndFooter() {
    const steps = getActiveSteps();
    if (currentView === "welcome") {
      appMain.classList.remove("is-preview");
      wizardFooter.classList.add("is-hidden");
      stepPill.hidden = true;
      btnJumpMenu.hidden = true;
      progressFill.style.width = "0%";
      return;
    }

    if (currentView === "preview") {
      appMain.classList.add("is-preview");
      wizardFooter.classList.add("is-hidden");
      stepPill.hidden = false;
      stepPill.textContent = "সম্পূর্ণ ✓";
      btnJumpMenu.hidden = false;
      progressFill.style.width = "100%";
      return;
    }

    appMain.classList.remove("is-preview");
    wizardFooter.classList.remove("is-hidden");
    const idx = Math.max(0, steps.findIndex((s) => s.id === currentStepId));
    stepPill.hidden = false;
    stepPill.textContent = `ধাপ ${toBnNum(idx + 1)} / ${toBnNum(steps.length)}`;
    btnJumpMenu.hidden = false;
    progressFill.style.width = `${Math.round(((idx + 1) / steps.length) * 100)}%`;

    btnBack.textContent = idx === 0 ? "← শুরু" : "← পেছনে";
    btnNext.textContent = idx === steps.length - 1 ? "ফর্ম তৈরি করুন ✓" : "পরের ধাপ →";
  }

  function render() {
    updateHeaderAndFooter();

    let html = "";
    if (currentView === "welcome") {
      html = renderWelcome();
    } else if (currentView === "preview") {
      html = renderPreview();
    } else {
      html = renderStep(currentStepId);
    }

    const animClass = currentView === "step"
      ? (navDirection === "back" ? "step-enter-back" : "step-enter")
      : "step-enter";

    screenStage.innerHTML = `<div class="${animClass}">${html}</div>`;
    bindViewEvents();
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  /* ============================================================
     Welcome Screen
     ============================================================ */
  function renderWelcome() {
    const draftHtml = hasSavedDraft
      ? `
        <div class="draft-banner">
          <span>আপনার আগের অসম্পূর্ণ তথ্য সেভ করা আছে।</span>
          <button type="button" id="btnResumeDraft">এগিয়ে যান</button>
        </div>
      `
      : "";

    return `
      <section class="welcome-card">
        <div class="welcome-masthead">
          <span class="masthead-kicker">বাংলায় সহজ আয়কর সহায়িকা</span>
          <span class="masthead-date">${todayBengaliDisplay()}</span>
        </div>
        <div class="welcome-body">
          <h1 class="welcome-title">মাত্র ২ মিনিটে তৈরি করুন আপনার ফর্ম ১২১</h1>
          <p class="welcome-lead">
            এক-এক করে সহজ বাংলা প্রশ্নের উত্তর দিন। উত্তর দিলেই তৈরি হয়ে যাবে আয়কর দপ্তরের আসল
            <strong>ফর্ম ১২১-এর দু’টি পাতা — Part A ও Part B (Notes ছাড়া)</strong> — সরাসরি প্রিন্ট বা হোয়াটসঅ্যাপে পাঠানোর জন্য।
          </p>

          ${draftHtml}

          <div class="feature-list">
            <div class="feature-item">
              <div class="feature-icon" aria-hidden="true">১</div>
              <div>
                <strong>পুরোনো 15G ও 15H-এর নতুন রূপ</strong>
                <span>১ এপ্রিল ২০২৬ থেকে সব TDS ছাড়ের ঘোষণাপত্রই এখন একটাই ‘ফর্ম ১২১’।</span>
              </div>
            </div>
            <div class="feature-item">
              <div class="feature-icon" aria-hidden="true">২</div>
              <div>
                <strong>প্রশ্ন বাংলায়, ফর্ম সরকারি ইংরেজিতে</strong>
                <span>ব্যাঙ্ক, পোস্ট অফিস ও PF দপ্তরে সরাসরি জমা দেওয়ার উপযোগী A4 ফর্ম্যাট।</span>
              </div>
            </div>
            <div class="feature-item">
              <div class="feature-icon" aria-hidden="true">৩</div>
              <div>
                <strong>সম্পূর্ণ নিরাপদ — কোনো ডেটা বাইরে যায় না</strong>
                <span>আপনার PAN বা আয়ের তথ্য কোনো সার্ভারে সেভ হয় না, আপনার ফোনেই PDF তৈরি হয়।</span>
              </div>
            </div>
          </div>

          <div class="welcome-cta-stack">
            <button type="button" class="btn btn-primary" id="btnStartNew">
              ${hasSavedDraft ? "আগের তথ্য থেকেই এগোন →" : "ফর্ম পূরণ শুরু করুন →"}
            </button>
            ${hasSavedDraft ? `<button type="button" class="btn btn-secondary" id="btnFreshStart">নতুন করে সব মুছে শুরু করুন</button>` : ""}
            <button type="button" class="btn btn-ghost" id="btnLoadDemo" style="min-height:42px; font-size:14px;">
              আগে একটি নমুনা (Demo) ফর্ম দেখে নিন
            </button>
          </div>

          <details class="info-accordion">
            <summary>ফর্ম ১২১ কারা এবং কেন জমা দেবেন?</summary>
            <p>
              যদি ২০২৬-২৭ কর বছরে আপনার মোট করযোগ্য আয়ের উপর প্রদেয় আয়কর <strong>শূন্য (Nil)</strong> হয়,
              তাহলে ব্যাঙ্কের ফিক্সড ডিপোজিট (FD), পোস্ট অফিস, মিউচুয়াল ফান্ড, ডিভিডেন্ড বা PF তোলার টাকায়
              অকারণে TDS কাটা আটকাতে এই ঘোষণাপত্র জমা দিতে হয়। ৬০ বছরের কম বয়সীদের ক্ষেত্রে ঘোষিত নির্দিষ্ট আয়ের
              সমষ্টি (Column 12) করমুক্ত সীমার মধ্যে থাকতে হবে। ৬০ বা তার বেশি বয়সী প্রবীণ নাগরিকদের ক্ষেত্রে
              মোট প্রদেয় কর শূন্য হলেই চলবে।
            </p>
          </details>
        </div>
      </section>
      <p class="privacy-footnote">আয়কর দপ্তরের সরকারি Form No. 121 (Rule 211, Sec 393(6)) — Part A ও Part B (Notes ছাড়া) অনুসারে প্রস্তুত</p>
    `;
  }

  /* ============================================================
     Individual Question Screens
     ============================================================ */
  function renderStep(id) {
    const steps = getActiveSteps();
    const meta = steps.find((s) => s.id === id) || steps[0];
    const header = `
      <div class="q-meta">
        <span class="q-section">${escapeHtml(meta.section)}</span>
        <span class="q-form-ref">${escapeHtml(meta.ref)}</span>
      </div>
    `;

    let body = "";

    switch (id) {
      case "name":
        body = `
          <h1 class="q-title">আপনার পুরো নাম কী?</h1>
          <p class="q-helper">প্যান কার্ডে যেমন আছে, ঠিক তেমনভাবে <strong>ইংরেজিতে</strong> পুরো নাম লিখুন। সংক্ষিপ্ত রূপ (যেমন S. Roy) ব্যবহার করবেন না।</p>
          <div class="field-group">
            <label class="field-label" for="inpFullName">পুরো নাম <span class="en-sub">First, Middle &amp; Last Name</span></label>
            <input id="inpFullName" class="text-input" type="text" autocomplete="name" autocapitalize="words"
              placeholder="যেমন: Subir Kumar Chattopadhyay" value="${escapeHtml(state.fullName)}" />
            <div class="live-hint ${hasBengaliScript(state.fullName) ? "is-warn" : ""}" id="hintName">
              ${hasBengaliScript(state.fullName) ? "ব্যাঙ্কের সুবিধার জন্য নামটি ইংরেজিতে লিখলে ভালো হয়।" : ""}
            </div>
          </div>
        `;
        break;

      case "address1":
        body = `
          <h1 class="q-title">বর্তমানে কোথায় থাকেন? বাড়ি বা ফ্ল্যাটের ঠিকানা লিখুন।</h1>
          <p class="q-helper">সরকারি ফর্মে সম্পূর্ণ ঠিকানা দিতে হয়। প্রথমে বাড়ি/ফ্ল্যাট নম্বর ও রাস্তার নাম ইংরেজিতে লিখুন।</p>
          <div class="field-stack">
            <div class="field-group">
              <label class="field-label" for="inpFlat">ফ্ল্যাট / বাড়ি / বিল্ডিং নম্বর <span class="en-sub">Flat/Door/Building</span></label>
              <input id="inpFlat" class="text-input" type="text" autocapitalize="words"
                placeholder="যেমন: 14B, Shyambazar Apartment" value="${escapeHtml(state.flat)}" />
            </div>
            <div class="field-group">
              <label class="field-label" for="inpRoad">রাস্তা / লেন / ব্লক / সেক্টর <span class="en-sub">Road/Street/Block</span></label>
              <input id="inpRoad" class="text-input" type="text" autocapitalize="words"
                placeholder="যেমন: Bhupen Bose Avenue" value="${escapeHtml(state.road)}" />
            </div>
          </div>
          <div class="live-hint is-warn" id="hintAddr1">
            ${(hasBengaliScript(state.flat) || hasBengaliScript(state.road)) ? "মূল PDF ইংরেজিতে তৈরি হবে — তাই ঠিকানা ইংরেজিতে লিখুন।" : ""}
          </div>
        `;
        break;

      case "address2":
        body = `
          <h1 class="q-title">এলাকা, পোস্ট অফিস ও পিনকোড জানান</h1>
          <p class="q-helper">চিঠিপত্র ও ব্যাঙ্কের রেকর্ডের সঙ্গে মিলিয়ে নিচের ঘরগুলি পূরণ করুন। দেশ হিসেবে <strong>India</strong> আগে থেকেই দেওয়া আছে।</p>
          <div class="field-stack">
            <div class="field-row-2">
              <div class="field-group">
                <label class="field-label" for="inpPin">পিনকোড <span class="en-sub">PIN Code</span></label>
                <input id="inpPin" class="text-input" type="text" inputmode="numeric" maxlength="6"
                  placeholder="700004" value="${escapeHtml(state.pin)}" />
              </div>
              <div class="field-group">
                <label class="field-label" for="inpPO">পোস্ট অফিস <span class="en-sub">Post Office</span></label>
                <input id="inpPO" class="text-input" type="text" autocapitalize="words"
                  placeholder="Shyambazar" value="${escapeHtml(state.postOffice)}" />
              </div>
            </div>
            <div class="field-group">
              <label class="field-label" for="inpArea">এলাকা / পাড়া <span class="en-sub">Area/Locality</span></label>
              <input id="inpArea" class="text-input" type="text" autocapitalize="words"
                placeholder="Hatibagan" value="${escapeHtml(state.area)}" />
            </div>
            <div class="field-group">
              <label class="field-label" for="inpDistrict">জেলা <span class="en-sub">District</span></label>
              <input id="inpDistrict" class="text-input" type="text" autocapitalize="words"
                placeholder="Kolkata" value="${escapeHtml(state.district)}" />
              <div class="chip-row">
                ${WB_DISTRICTS.slice(0, 6).map((d) => `
                  <button type="button" class="preset-chip ${state.district === d ? "is-active" : ""}" data-district="${d}">${d}</button>
                `).join("")}
              </div>
            </div>
            <div class="field-row-2">
              <div class="field-group">
                <label class="field-label" for="inpState">রাজ্য <span class="en-sub">State</span></label>
                <input id="inpState" class="text-input" type="text" autocapitalize="words"
                  placeholder="West Bengal" value="${escapeHtml(state.state)}" />
              </div>
              <div class="field-group">
                <label class="field-label" for="inpCountry">দেশ <span class="en-sub">Country</span></label>
                <input id="inpCountry" class="text-input" type="text" autocapitalize="words"
                  placeholder="India" value="${escapeHtml(state.country)}" />
              </div>
            </div>
          </div>
        `;
        break;

      case "pan": {
        const panClean = (state.pan || "").toUpperCase();
        const panValid = /^[A-Z]{5}[0-9]{4}[A-Z]$/.test(panClean);
        const suggested = panValid ? suggestStatusFromPan(panClean) : null;
        body = `
          <h1 class="q-title">আপনার প্যান (PAN) নম্বরটি লিখুন</h1>
          <p class="q-helper">১০ অক্ষরের ইংরেজি বর্ণ ও সংখ্যা মিলিয়ে নম্বরটি দিন। ভুল হলে ব্যাঙ্ক ফর্মটি গ্রহণ করবে না।</p>
          <div class="field-group">
            <label class="field-label" for="inpPan">PAN নম্বর <span class="en-sub" id="panCount">${panClean.length}/10</span></label>
            <input id="inpPan" class="text-input is-upper" type="text" maxlength="10"
              autocapitalize="characters" autocomplete="off" spellcheck="false"
              placeholder="ABCDE1234F" value="${escapeHtml(panClean)}" />
            <div class="live-hint ${panValid ? "is-ok" : ""}" id="hintPan">
              ${panValid ? `✓ সঠিক প্যান নম্বর${suggested ? ` (সম্ভবত: ${suggested})` : ""}` : "উদাহরণ: ABCDE1234F (৫ অক্ষর + ৪ সংখ্যা + ১ অক্ষর)"}
            </div>
          </div>
        `;
        break;
      }

      case "status":
        body = `
          <h1 class="q-title">আবেদনকারী হিসেবে আপনার পরিচয় কী?</h1>
          <p class="q-helper">সাধারণ ব্যক্তিগত অ্যাকাউন্ট হলে <strong>‘ব্যক্তিগত (Individual)’</strong> বেছে নিন।</p>
          <div class="option-list">
            ${STATUS_OPTIONS.map((opt) => `
              <button type="button" class="option-card ${state.status === opt.value ? "is-selected" : ""}" data-status="${escapeHtml(opt.value)}">
                <div class="option-main">
                  <span class="option-title">
                    ${escapeHtml(opt.title)}
                    ${opt.tag ? `<span class="option-tag">${escapeHtml(opt.tag)}</span>` : ""}
                  </span>
                  <span class="option-desc">${escapeHtml(opt.desc)}</span>
                </div>
                <span class="option-check" aria-hidden="true">✓</span>
              </button>
            `).join("")}
          </div>
          <div class="notice-box is-info">
            <strong>মনে রাখবেন:</strong> কোনো কোম্পানি (Company) বা পার্টনারশিপ ফার্ম (Firm) ফর্ম ১২১ জমা দিতে পারে না।
          </div>
        `;
        break;

      case "residential":
        body = `
          <h1 class="q-title">আপনার আবাসিক মর্যাদা কী?</h1>
          <p class="q-helper">আয়কর দপ্তরের নিয়মে সাধারণত ভারতের স্থায়ী বাসিন্দারা ‘Resident’ হন।</p>
          <div class="option-list">
            ${RESIDENTIAL_OPTIONS.map((opt) => `
              <button type="button" class="option-card ${state.residentialStatus === opt.value ? "is-selected" : ""}" data-residential="${escapeHtml(opt.value)}">
                <div class="option-main">
                  <span class="option-title">
                    ${escapeHtml(opt.title)}
                    ${opt.tag ? `<span class="option-tag">${escapeHtml(opt.tag)}</span>` : ""}
                  </span>
                  <span class="option-desc">${escapeHtml(opt.desc)}</span>
                </div>
                <span class="option-check" aria-hidden="true">✓</span>
              </button>
            `).join("")}
          </div>
          ${state.residentialStatus === "Non-resident" ? `
            <div class="notice-box is-warn">
              <strong>সতর্কতা:</strong> ধারা ৩৯৩(৬) অনুযায়ী প্রবাসী ভারতীয়দের (Non-resident) জন্য সাধারণত ফর্ম ১২১ প্রযোজ্য নয়। তবুও প্রয়োজনে আপনার CA বা ব্যাঙ্কের সঙ্গে কথা বলে নিন।
            </div>
          ` : ""}
        `;
        break;

      case "age":
        body = `
          <h1 class="q-title">চলতি কর বছরে আপনার বয়স কি ৬০ বছর বা তার বেশি?</h1>
          <p class="q-helper"><strong>২০২৬-২৭</strong> কর বছরের যে কোনো দিন ৬০ বছর পূর্ণ হলেও <strong>‘হ্যাঁ’</strong> বেছে নিন। এতে আগের 15H-এর মতো বাড়তি ছাড়ের সুবিধা পাবেন।</p>
          <div class="yn-grid">
            <button type="button" class="option-card ${state.seniorCitizen === "Yes" ? "is-selected" : ""}" data-senior="Yes">
              <span class="option-check" aria-hidden="true">✓</span>
              <div class="option-main">
                <span class="option-title">হ্যাঁ</span>
                <span class="option-desc">৬০ বছর বা তার বেশি (প্রবীণ নাগরিক)</span>
              </div>
            </button>
            <button type="button" class="option-card ${state.seniorCitizen === "No" ? "is-selected" : ""}" data-senior="No">
              <span class="option-check" aria-hidden="true">✓</span>
              <div class="option-main">
                <span class="option-title">না</span>
                <span class="option-desc">৬০ বছরের কম বয়স</span>
              </div>
            </button>
          </div>
        `;
        break;

      case "email":
        body = `
          <h1 class="q-title">আপনার ই-মেইল আইডিটি লিখুন</h1>
          <p class="q-helper">ব্যাঙ্ক বা আয়কর দপ্তর থেকে কোনো জরুরি তথ্য বা প্রাপ্তিস্বীকার এই ই-মেইলেই পাঠানো হয়।</p>
          <div class="field-group">
            <label class="field-label" for="inpEmail">ই-মেইল <span class="en-sub">Email ID</span></label>
            <input id="inpEmail" class="text-input" type="email" inputmode="email" autocomplete="email"
              placeholder="যেমন: name@gmail.com" value="${escapeHtml(state.email)}" />
          </div>
        `;
        break;

      case "phone":
        body = `
          <h1 class="q-title">আপনার মোবাইল নম্বরটি দিন</h1>
          <p class="q-helper">দেশের কোড হিসেবে <strong>+91</strong> আগে থেকেই দেওয়া আছে। ১০ অঙ্কের সচল নম্বরটি লিখুন।</p>
          <div class="field-group">
            <label class="field-label" for="inpPhone">যোগাযোগের নম্বর <span class="en-sub">Country Code &amp; Mobile</span></label>
            <div class="phone-group">
              <input id="inpCC" class="text-input" type="text" inputmode="tel" maxlength="5"
                value="${escapeHtml(state.countryCode || "+91")}" aria-label="Country Code" />
              <input id="inpPhone" class="text-input" type="tel" inputmode="numeric" maxlength="12"
                autocomplete="tel-national" placeholder="9830012345" value="${escapeHtml(state.phone)}" />
            </div>
          </div>
        `;
        break;

      case "taxYear":
        body = `
          <h1 class="q-title">কোন কর বছরের জন্য ফর্ম ১২১ দিচ্ছেন?</h1>
          <p class="q-helper">১ এপ্রিল ২০২৬ থেকে ৩১ মার্চ ২০২৭-এর আয়ের জন্য <strong>2026-27</strong> বেছে নিন।</p>
          <div class="field-group">
            <label class="field-label" for="inpTaxYear">কর বছর <span class="en-sub">Tax Year</span></label>
            <input id="inpTaxYear" class="text-input" type="text" placeholder="2026-27" value="${escapeHtml(state.taxYear)}" />
            <div class="chip-row">
              <button type="button" class="preset-chip ${state.taxYear === "2026-27" ? "is-active" : ""}" data-taxyear="2026-27">2026-27 (বর্তমান বছর)</button>
              <button type="button" class="preset-chip ${state.taxYear === "2027-28" ? "is-active" : ""}" data-taxyear="2027-28">2027-28</button>
            </div>
          </div>
        `;
        break;

      case "nature":
        body = `
          <h1 class="q-title">কোন খাতের আয়ের জন্য TDS কাটা আটকাতে চান?</h1>
          <p class="q-helper">প্রযোজ্য খাতটি বেছে নিন। প্রয়োজনে একের বেশি খাতও নির্বাচন করতে পারেন।</p>
          <div class="option-list">
            ${NATURE_OPTIONS.map((opt) => {
              const selected = state.incomeNatures.includes(opt.value);
              return `
                <button type="button" class="option-card is-multi ${selected ? "is-selected" : ""}" data-nature="${opt.value}">
                  <div class="option-main">
                    <span class="option-title">
                      <span class="option-code">${opt.code}</span>
                      ${escapeHtml(opt.title)}
                      ${opt.tag ? `<span class="option-tag">${escapeHtml(opt.tag)}</span>` : ""}
                    </span>
                    <span class="option-desc">${escapeHtml(opt.desc)}</span>
                  </div>
                  <span class="option-check" aria-hidden="true">✓</span>
                </button>
              `;
            }).join("")}
          </div>
        `;
        break;

      case "estimatedIncome": {
        const words = amountInBengaliWords(state.estimatedIncome);
        body = `
          <h1 class="q-title">এই ফর্মটি ঠিক কত টাকার আয়ের জন্য দিচ্ছেন?</h1>
          <p class="q-helper">যে ব্যাঙ্ক, পোস্ট অফিস বা সংস্থায় এই ফর্মটি জমা দেবেন, সেখান থেকে চলতি কর বছরে <strong>আনুমানিক মোট কত টাকা সুদ বা আয়</strong> পাবেন, তা লিখুন।</p>
          <div class="field-group">
            <label class="field-label" for="inpEstIncome">আনুমানিক আয় (টাকায়) <span class="en-sub">Column 10 • INR</span></label>
            <div class="input-wrap">
              <span class="input-prefix">₹</span>
              <input id="inpEstIncome" class="text-input has-prefix is-amount" type="number" inputmode="decimal" min="1" step="1"
                placeholder="যেমন: 45000" value="${escapeHtml(state.estimatedIncome)}" />
            </div>
            <div class="live-hint is-ok" id="hintEst">${words ? `₹${formatINR(state.estimatedIncome)} (${words})` : ""}</div>
          </div>
        `;
        break;
      }

      case "earlierCheck":
        body = `
          <h1 class="q-title">চলতি কর বছরে এর আগে আরও কোনো ফর্ম ১২১ জমা দিয়েছেন কি?</h1>
          <p class="q-helper">অন্য কোনো ব্যাঙ্ক, পোস্ট অফিস বা কোম্পানিতে এই বছরে আগেই ফর্ম ১২১ জমা দিয়ে থাকলে ‘হ্যাঁ’ বেছে নিন।</p>
          <div class="yn-grid">
            <button type="button" class="option-card ${state.filedEarlier === "No" ? "is-selected" : ""}" data-earlier="No">
              <span class="option-check" aria-hidden="true">✓</span>
              <div class="option-main">
                <span class="option-title">না</span>
                <span class="option-desc">এটাই আমার প্রথম ফর্ম</span>
              </div>
            </button>
            <button type="button" class="option-card ${state.filedEarlier === "Yes" ? "is-selected" : ""}" data-earlier="Yes">
              <span class="option-check" aria-hidden="true">✓</span>
              <div class="option-main">
                <span class="option-title">হ্যাঁ</span>
                <span class="option-desc">আগেও জমা দিয়েছি</span>
              </div>
            </button>
          </div>
        `;
        break;

      case "earlierDetails": {
        const c12 = col12Value();
        const words = amountInBengaliWords(state.earlierAmount);
        body = `
          <h1 class="q-title">আগে জমা দেওয়া ফর্ম ১২১-এর হিসাব দিন</h1>
          <p class="q-helper">আগের ফর্মগুলি মিলিয়ে ক’টি ফর্ম দিয়েছিলেন এবং তাতে মোট কত টাকা আয় দেখিয়েছিলেন, তা লিখুন।</p>
          <div class="field-stack">
            <div class="field-group">
              <label class="field-label" for="inpEarlierCount">আগে মোট ক’টি ফর্ম ১২১ দিয়েছেন? <span class="en-sub">Col. 11(a)</span></label>
              <div class="stepper">
                <button type="button" id="btnCountMinus" aria-label="কমান">−</button>
                <input id="inpEarlierCount" type="number" inputmode="numeric" min="1" value="${escapeHtml(state.earlierCount || "1")}" />
                <button type="button" id="btnCountPlus" aria-label="বাড়ান">+</button>
              </div>
            </div>
            <div class="field-group">
              <label class="field-label" for="inpEarlierAmt">আগের ফর্মগুলিতে দেখানো মোট আয় <span class="en-sub">Col. 11(b)</span></label>
              <div class="input-wrap">
                <span class="input-prefix">₹</span>
                <input id="inpEarlierAmt" class="text-input has-prefix is-amount" type="number" inputmode="decimal" min="0" step="1"
                  placeholder="যেমন: 30000" value="${escapeHtml(state.earlierAmount)}" />
              </div>
              <div class="live-hint is-ok" id="hintEarlier">${words ? `₹${formatINR(state.earlierAmount)} (${words})` : ""}</div>
            </div>
          </div>
          <div class="calc-card">
            <div class="calc-label">
              মোট ঘোষিত আয় (স্বয়ংক্রিয় হিসাব)
              <small>Column 12 = Col. 10 + Col. 11(b)</small>
            </div>
            <div class="calc-value" id="liveCol12">₹${formatINR(c12)}</div>
          </div>
        `;
        break;
      }

      case "totalIncome": {
        const c12 = col12Value();
        const words = amountInBengaliWords(state.totalIncome);
        const isSenior = state.status === "Individual" && state.residentialStatus === "Resident" && state.seniorCitizen === "Yes";
        body = `
          <h1 class="q-title">সারা বছরে আপনার আনুমানিক মোট আয় কত?</h1>
          <p class="q-helper">
            ওপরের <strong>₹${formatINR(c12)}</strong> সহ পেনশন, বেতন, ব্যবসা, বাড়িভাড়া বা অন্যান্য সুদ —
            সব কিছু মিলিয়ে সারা কর বছরের আনুমানিক মোট আয় লিখুন।
          </p>
          <div class="field-group">
            <label class="field-label" for="inpTotalInc">সারা বছরের আনুমানিক মোট আয় <span class="en-sub">Column 13 • INR</span></label>
            <div class="input-wrap">
              <span class="input-prefix">₹</span>
              <input id="inpTotalInc" class="text-input has-prefix is-amount" type="number" inputmode="decimal" min="0" step="1"
                placeholder="কমপক্ষে ${c12}" value="${escapeHtml(state.totalIncome)}" />
            </div>
            <div class="live-hint is-ok" id="hintTotal">${words ? `₹${formatINR(state.totalIncome)} (${words})` : ""}</div>
          </div>
          <div class="calc-card">
            <div class="calc-label">
              ফর্ম ১২১-এ ঘোষিত আয় (Column 12)
              <small>${state.filedEarlier === "Yes" ? "এই ফর্ম + আগের ফর্ম মিলিয়ে" : "শুধু এই ফর্মের আয়"}</small>
            </div>
            <div class="calc-value">₹${formatINR(c12)}</div>
          </div>
          <div class="notice-box ${isSenior ? "is-success" : "is-info"}">
            ${isSenior
              ? "<strong>প্রবীণ নাগরিক সুবিধা:</strong> আপনার বয়স ৬০+ হওয়ায় মোট আনুমানিক আয়ের উপর চূড়ান্ত কর শূন্য (Nil) হলেই আপনি ফর্ম ১২১ জমা দিতে পারবেন।"
              : "<strong>জরুরি শর্ত:</strong> ফর্ম ১২১ কেবল তখনই বৈধ হবে, যখন এই মোট আয়ের উপর প্রদেয় কর শূন্য (Nil) এবং Column 12-এর অঙ্ক করমুক্ত সীমার বেশি নয়।"}
          </div>
        `;
        break;
      }

      case "itrCheck":
        body = `
          <h1 class="q-title">গত দু’টি কর বছরের মধ্যে আয়কর রিটার্ন (ITR) ফাইল করেছিলেন কি?</h1>
          <p class="q-helper">রিটার্ন ফাইল না করে থাকলে অনায়াসে <strong>‘না’</strong> বেছে এগিয়ে যান। ফাইল করে থাকলে শেষ দু’টি বছরের বিবরণ দিতে পারেন।</p>
          <div class="yn-grid">
            <button type="button" class="option-card ${state.filedITR === "No" ? "is-selected" : ""}" data-itr="No">
              <span class="option-check" aria-hidden="true">✓</span>
              <div class="option-main">
                <span class="option-title">না</span>
                <span class="option-desc">ফাইল করিনি / দিতে চাই না</span>
              </div>
            </button>
            <button type="button" class="option-card ${state.filedITR === "Yes" ? "is-selected" : ""}" data-itr="Yes">
              <span class="option-check" aria-hidden="true">✓</span>
              <div class="option-main">
                <span class="option-title">হ্যাঁ</span>
                <span class="option-desc">বিবরণ দিতে চাই</span>
              </div>
            </button>
          </div>
        `;
        break;

      case "itrDetails":
        body = `
          <h1 class="q-title">গত দু’টি বছরের ITR-এর বিবরণ লিখুন</h1>
          <p class="q-helper">ITR-V অ্যাকনলেজমেন্ট কাগজে থাকা নম্বর ও মোট আয় লিখুন। কোনো একটি বছর ফাইল না করে থাকলে সেই ঘরটি ফাঁকা রাখতে পারেন।</p>
          <div class="field-stack">
            <div class="itr-block">
              <div class="itr-block-title"><span>সর্বশেষ রিটার্ন (১)</span></div>
              <div class="field-row-2">
                <div class="field-group">
                  <label class="field-label" for="inpItr1Yr">কর বছর</label>
                  <input id="inpItr1Yr" class="text-input" type="text" value="${escapeHtml(state.itr1Year)}" placeholder="2025-26" />
                </div>
                <div class="field-group">
                  <label class="field-label" for="inpItr1Inc">মোট আয় (₹)</label>
                  <input id="inpItr1Inc" class="text-input" type="number" inputmode="decimal" value="${escapeHtml(state.itr1Income)}" placeholder="যেমন: 320000" />
                </div>
              </div>
              <div class="field-group">
                <label class="field-label" for="inpItr1Ack">অ্যাকনলেজমেন্ট নম্বর <span class="en-sub">Ack. Number</span></label>
                <input id="inpItr1Ack" class="text-input" type="text" inputmode="numeric" value="${escapeHtml(state.itr1Ack)}" placeholder="১৫ সংখ্যার নম্বর" />
              </div>
            </div>

            <div class="itr-block">
              <div class="itr-block-title"><span>তার আগের রিটার্ন (২ — ঐচ্ছিক)</span></div>
              <div class="field-row-2">
                <div class="field-group">
                  <label class="field-label" for="inpItr2Yr">কর বছর</label>
                  <input id="inpItr2Yr" class="text-input" type="text" value="${escapeHtml(state.itr2Year)}" placeholder="2024-25" />
                </div>
                <div class="field-group">
                  <label class="field-label" for="inpItr2Inc">মোট আয় (₹)</label>
                  <input id="inpItr2Inc" class="text-input" type="number" inputmode="decimal" value="${escapeHtml(state.itr2Income)}" placeholder="ঐচ্ছিক" />
                </div>
              </div>
              <div class="field-group">
                <label class="field-label" for="inpItr2Ack">অ্যাকনলেজমেন্ট নম্বর <span class="en-sub">Ack. Number</span></label>
                <input id="inpItr2Ack" class="text-input" type="text" inputmode="numeric" value="${escapeHtml(state.itr2Ack)}" placeholder="ঐচ্ছিক" />
              </div>
            </div>
          </div>
        `;
        break;

      case "declaration":
        body = `
          <h1 class="q-title">শেষ ধাপ — স্থান ও তারিখ নিশ্চিত করুন</h1>
          <p class="q-helper">ফর্মটি অফলাইনে জমা দেওয়ার জন্য প্রিন্ট বের করে প্রথম পাতায় (Part A) নির্ধারিত জায়গায় <strong>কলমে সই</strong> করবেন।</p>
          <div class="field-stack">
            <div class="field-group">
              <label class="field-label" for="inpPlace">স্থান <span class="en-sub">Place</span></label>
              <input id="inpPlace" class="text-input" type="text" autocapitalize="words" placeholder="Kolkata" value="${escapeHtml(state.place)}" />
              <div class="chip-row">
                ${WEST_BENGAL_PLACES.map((p) => `
                  <button type="button" class="preset-chip ${state.place === p ? "is-active" : ""}" data-place="${p}">${p}</button>
                `).join("")}
              </div>
            </div>

            <div class="field-group">
              <label class="field-label" for="inpDate">তারিখ <span class="en-sub">Date</span></label>
              <input id="inpDate" class="text-input" type="date" value="${escapeHtml(state.date || todayISO())}" />
            </div>
          </div>

          <label class="consent-box ${state.consentAccepted ? "is-checked" : ""}" id="consentWrap">
            <input type="checkbox" id="chkConsent" ${state.consentAccepted ? "checked" : ""} />
            <span class="consent-text">
              আমি ঘোষণা করছি যে, উপরে দেওয়া সব তথ্য আমার জ্ঞান ও বিশ্বাসমতো সত্য ও সম্পূর্ণ এবং
              <strong>${escapeHtml(state.taxYear || "2026-27")}</strong> কর বছরে আমার মোট আয়ের উপর প্রদেয় কর শূন্য (Nil)।
              অসত্য তথ্য দিলে আয়কর আইনের ধারা ৪৮২ অনুযায়ী শাস্তিযোগ্য হবে।
            </span>
          </label>
        `;
        break;
    }

    return `
      <section class="question-card">
        ${header}
        ${body}
        <div class="error-msg" id="stepError" role="alert"></div>
      </section>
    `;
  }

  /* ============================================================
     Preview & Export Screen (Download PDF / WhatsApp / Print)
     ============================================================ */
  function renderPreview() {
    const c10 = Number(state.estimatedIncome) || 0;
    const c11b = state.filedEarlier === "Yes" ? (Number(state.earlierAmount) || 0) : 0;
    const c12 = c10 + c11b;
    const c13 = Number(state.totalIncome) || 0;
    const ageApplicable = state.status === "Individual" && state.residentialStatus === "Resident";
    const fullAddr = window.Form121PDF.formatAddress(state) || "-";
    const natureHtml = (state.incomeNatures || [])
      .map((code) => escapeHtml(window.Form121PDF.NATURE_LABELS[code] || code))
      .join("<br />") || "-";
    const dispDate = window.Form121PDF.formatDateDisplay(state.date);
    const itrRows = state.filedITR === "Yes"
      ? [
          { sl: "1.", yr: state.itr1Year || "2025-26", ack: state.itr1Ack || "-", inc: state.itr1Income ? `₹${formatINR(state.itr1Income)}` : "-" },
          { sl: "2.", yr: state.itr2Year || "2024-25", ack: state.itr2Ack || "-", inc: state.itr2Income ? `₹${formatINR(state.itr2Income)}` : "-" }
        ]
      : [
          { sl: "1.", yr: "N/A", ack: "-", inc: "-" },
          { sl: "2.", yr: "N/A", ack: "-", inc: "-" }
        ];

    return `
      <section class="done-banner">
        <div class="done-badge">✓ সফলভাবে তৈরি হয়েছে</div>
        <h1 class="done-title">আপনার ফর্ম ১২১ এখন তৈরি!</h1>
        <p class="done-sub">
          <strong>${escapeHtml(state.fullName)}</strong> (${escapeHtml((state.pan || "").toUpperCase())})-এর জন্য সরকারি নিয়ম মেনে
          <strong>Part A ও Part B (Notes ছাড়া)</strong> সহ ২ পাতার A4 PDF প্রস্তুত।
        </p>

        <div class="export-grid">
          <button type="button" class="btn btn-primary" id="btnDownloadPdf">
            ⬇ PDF ডাউনলোড করুন
          </button>
          <button type="button" class="btn btn-whatsapp" id="btnShareWhatsApp">
            💬 হোয়াটসঅ্যাপে পাঠান
          </button>
          <button type="button" class="btn btn-secondary" id="btnPrintForm">
            🖨 প্রিন্ট করুন
          </button>
        </div>

        <p class="export-note">
          <strong>টিপস:</strong> মোবাইলে ‘হোয়াটসঅ্যাপে পাঠান’ বোতামে চাপলে সরাসরি PDF ফাইলটাই হোয়াটসঅ্যাপে পাঠানো যাবে।
          ডেস্কটপে বা পুরোনো ব্রাউজারে PDF আগে ডাউনলোড হবে, তারপর হোয়াটসঅ্যাপ খুলে ফাইলটি attach করে পাঠিয়ে দিন।
        </p>
      </section>

      <div class="secondary-actions">
        <button type="button" class="btn btn-secondary" id="btnEditAnswers" style="min-height:44px; font-size:14.5px;">
          ✎ কোনো তথ্য বদলান
        </button>
        <button type="button" class="btn btn-ghost" id="btnStartOver" style="min-height:44px; font-size:14.5px;">
          নতুন ফর্ম তৈরি করুন
        </button>
      </div>

      <div class="preview-controls">
        <div class="preview-tabs" role="tablist" aria-label="ফর্মের পাতা">
          <button type="button" class="preview-tab ${activePreviewPage === 1 ? "is-active" : ""}" data-page="1" role="tab">পাতা ১ (Part A)</button>
          <button type="button" class="preview-tab ${activePreviewPage === 2 ? "is-active" : ""}" data-page="2" role="tab">পাতা ২ (Part B)</button>
        </div>
        <span class="preview-caption">মোট ২ পাতা • Part A ও Part B (Notes ছাড়া)</span>
      </div>

      <div class="form-sheet-scroll">
        <!-- PAGE 1 MIRROR: COMPLETE PART A (1–14 + DECLARATION) -->
        <article class="form-sheet page-1 ${activePreviewPage !== 1 ? "is-hidden-mobile" : ""}">
          <div class="fs-head">
            <h2>FORM NO. 121</h2>
            <div class="fs-rule">[See rule 211]</div>
            <div class="fs-title">Declaration under section 393(6) for receipt of certain incomes without deduction of tax</div>
          </div>

          <div class="fs-part">
            <strong>PART A</strong>
            <span>[To be Filled by the person for receipt of certain incomes without deduction of tax]</span>
          </div>

          <table class="fs-table">
            <thead>
              <tr><th colspan="3" class="fs-sec-hd">Details of the declarant</th></tr>
            </thead>
            <tbody>
              <tr>
                <td class="fs-num">1.</td>
                <td class="fs-label">Name</td>
                <td class="fs-val">${escapeHtml(state.fullName || "-")}</td>
              </tr>
              <tr>
                <td class="fs-num">2.</td>
                <td class="fs-label">Address</td>
                <td class="fs-val">${escapeHtml(fullAddr)}</td>
              </tr>
              <tr>
                <td class="fs-num">3.</td>
                <td class="fs-label">Permanent Account Number</td>
                <td class="fs-val">${escapeHtml((state.pan || "-").toUpperCase())}</td>
              </tr>
              <tr>
                <td class="fs-num">4.</td>
                <td class="fs-label">Status</td>
                <td class="fs-val">${escapeHtml(state.status || "-")}</td>
              </tr>
              <tr>
                <td class="fs-num">5.</td>
                <td class="fs-label">Residential status</td>
                <td class="fs-val">${escapeHtml(state.residentialStatus || "-")}</td>
              </tr>
              <tr>
                <td class="fs-num">5(a).</td>
                <td class="fs-label">If resident individual, whether age is 60 years or more at any time during the tax year (Yes/No)</td>
                <td class="fs-val">${escapeHtml(ageApplicable ? (state.seniorCitizen || "-") : "Not Applicable")}</td>
              </tr>
              <tr>
                <td class="fs-num">6.</td>
                <td class="fs-label">Email id</td>
                <td class="fs-val">${escapeHtml(state.email || "-")}</td>
              </tr>
              <tr>
                <td class="fs-num">7.</td>
                <td class="fs-label">Contact number</td>
                <td style="padding:0;">
                  <table class="fs-inner-grid" style="margin:0; border:none;">
                    <thead>
                      <tr>
                        <th style="width:34%; border-top:none; border-left:none;">Country Code</th>
                        <th style="border-top:none; border-right:none;">Number</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td class="fs-val" style="border-bottom:none; border-left:none; text-align:center;">${escapeHtml(state.countryCode || "+91")}</td>
                        <td class="fs-val" style="border-bottom:none; border-right:none; text-align:center;">${escapeHtml(state.phone || "-")}</td>
                      </tr>
                    </tbody>
                  </table>
                </td>
              </tr>
              <tr>
                <td class="fs-num">8.</td>
                <td class="fs-label">Tax Year (for which declaration is made)</td>
                <td class="fs-val">${escapeHtml(state.taxYear || "2026-27")}</td>
              </tr>
            </tbody>
          </table>

          <table class="fs-table">
            <thead>
              <tr><th colspan="3" class="fs-sec-hd">Details of income</th></tr>
            </thead>
            <tbody>
              <tr>
                <td class="fs-num">9.</td>
                <td class="fs-label">Nature of income</td>
                <td class="fs-val" style="font-size:10.5px; line-height:1.38;">${natureHtml}</td>
              </tr>
              <tr>
                <td class="fs-num">10.</td>
                <td class="fs-label">Estimated income for which declaration is made</td>
                <td class="fs-val">₹ ${formatINR(c10)}</td>
              </tr>
              <tr>
                <td class="fs-num">11.</td>
                <td class="fs-label">Details of Form No. 121 other than this form filed during the tax year, if any (Yes/No)</td>
                <td class="fs-val">${escapeHtml(state.filedEarlier || "No")}</td>
              </tr>
              <tr>
                <td class="fs-num">11(a).</td>
                <td class="fs-label">Total number of Form No. 121 filed earlier</td>
                <td class="fs-val">${state.filedEarlier === "Yes" ? escapeHtml(state.earlierCount || "0") : "0"}</td>
              </tr>
              <tr>
                <td class="fs-num">11(b).</td>
                <td class="fs-label">Aggregate amount of income for which Form No. 121 were filed</td>
                <td class="fs-val">₹ ${formatINR(c11b)}</td>
              </tr>
              <tr>
                <td class="fs-num">12.</td>
                <td class="fs-label">Aggregate amount of income for which declaration is made during the tax year [sum of column 10 and 11(b)]</td>
                <td class="fs-val">₹ ${formatINR(c12)}</td>
              </tr>
              <tr>
                <td class="fs-num">13.</td>
                <td class="fs-label">Estimated total income of the tax year including the income mentioned in column 12</td>
                <td class="fs-val">₹ ${formatINR(c13)}</td>
              </tr>
              <tr>
                <td class="fs-num">14.</td>
                <td colspan="2" style="padding:0;">
                  <div style="padding:5px 8px; font-weight:700; background:#F0F0F0; border-bottom:1px solid #222;">
                    Details of last of the ITR filed for previous two tax years
                  </div>
                  <table class="fs-inner-grid" style="margin:0; border:none;">
                    <thead>
                      <tr>
                        <th style="width:12%; border-top:none; border-left:none; text-align:center;">Sl. No.</th>
                        <th style="width:22%; border-top:none; text-align:center;">Tax Year</th>
                        <th style="width:38%; border-top:none; text-align:center;">Acknowledgment Number</th>
                        <th style="width:28%; border-top:none; border-right:none; text-align:center;">Return Income</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${itrRows.map((r) => `
                        <tr>
                          <td style="border-left:none; text-align:center; font-weight:700;">${r.sl}</td>
                          <td class="fs-val" style="text-align:center;">${escapeHtml(r.yr)}</td>
                          <td class="fs-val" style="text-align:center;">${escapeHtml(r.ack)}</td>
                          <td class="fs-val" style="border-right:none; text-align:center;">${escapeHtml(r.inc)}</td>
                        </tr>
                      `).join("")}
                    </tbody>
                  </table>
                </td>
              </tr>
            </tbody>
          </table>

          <div class="fs-decl-box">
            <div class="fs-decl-box-hd">DECLARATION</div>
            <div class="fs-decl-box-body">
              <p class="fs-decl-intro">
                I, <span class="fs-fill-line">${escapeHtml(state.fullName || "")}</span>,
                having Permanent Account Number <span class="fs-fill-line">${escapeHtml((state.pan || "").toUpperCase())}</span>,
                do hereby declare that -
              </p>

              <ul class="fs-decl-list">
                <li><strong>(i)</strong><span>to the best of my knowledge and belief what is stated above is correct, complete and is truly stated.</span></li>
                <li><strong>(ii)</strong><span>the incomes referred to in this form are not includible in the total income of any other person under sections 96 to 99.</span></li>
                <li><strong>(iii)</strong><span>tax on my estimated total income as referred to in column 13 of Part A (including the income referred to in column 12 of Part A) for tax year <strong>${escapeHtml(state.taxYear || "2026-27")}</strong> will be nil.</span></li>
                <li><strong>(iv)</strong><span>my income as referred to in column 12 of Part A does not exceed the maximum amount not chargeable to tax for tax year <strong>${escapeHtml(state.taxYear || "2026-27")}</strong> (not to be applicable in case of resident individual of age of sixty years or more at any time during the tax year).</span></li>
                <li><strong>(v)</strong><span>in case this declaration is found to be false, I shall be liable to prosecution/penalty under the Act.</span></li>
              </ul>

              <div class="fs-sig-row">
                <div class="fs-sig-left">
                  <p>Place: <span class="fs-fill-line">${escapeHtml(state.place || "Kolkata")}</span></p>
                  <p>Date: <span class="fs-fill-line">${escapeHtml(dispDate)}</span></p>
                </div>
                <div class="fs-sig-right">
                  <div class="fs-sig-space" style="height:38px;"></div>
                  <div class="fs-sig-line">Signature of the Declarant</div>
                  <div style="margin-top:4px; font-size:11.5px;">Name: <strong>${escapeHtml(state.fullName || "")}</strong></div>
                </div>
              </div>
            </div>
          </div>

          <div class="fs-footer">
            <span>FORM NO. 121 (Part A) - Income-tax Rules, 2026</span>
            <span>Page 1 of 2</span>
          </div>
        </article>

        <!-- PAGE 2 MIRROR: COMPLETE PART B (Verification by payer / deductor, NO Notes) -->
        <article class="form-sheet page-2 ${activePreviewPage !== 2 ? "is-hidden-mobile" : ""}">
          <div class="fs-head">
            <h2>FORM NO. 121</h2>
          </div>

          <div class="fs-part">
            <strong>PART B</strong>
            <span>[Verification by the person who has received declaration(s) in Part-A from the declarant(s) and responsible for paying the income in respect of which this declaration is made]</span>
          </div>

          <div class="fs-decl-box" style="margin-top:0; margin-bottom:12px;">
            <div class="fs-decl-box-hd">DECLARATION</div>
            <div class="fs-decl-box-body">
              <p class="fs-partb-intro">
                I (name of authorized person) .....................................................
                having Permanent Account Number ..................................
                hereby certify that the information pertaining to the declarant(s) above has been duly furnished.
              </p>
            </div>
          </div>

          <table class="fs-table">
            <thead>
              <tr><th colspan="3" class="fs-sec-hd">Details of the person responsible for paying income</th></tr>
            </thead>
            <tbody>
              <tr>
                <td class="fs-num">1.</td>
                <td class="fs-label">Name</td>
                <td class="fs-val fs-blank-cell"></td>
              </tr>
              <tr>
                <td class="fs-num">2.</td>
                <td class="fs-label">Address</td>
                <td class="fs-val fs-blank-cell-tall"></td>
              </tr>
              <tr>
                <td class="fs-num">3.</td>
                <td class="fs-label">Tax Deduction and Collection Account Number</td>
                <td class="fs-val fs-blank-cell"></td>
              </tr>
              <tr>
                <td class="fs-num">4.</td>
                <td class="fs-label">Permanent Account Number</td>
                <td class="fs-val fs-blank-cell"></td>
              </tr>
              <tr>
                <td class="fs-num">5.</td>
                <td class="fs-label">Email id</td>
                <td class="fs-val fs-blank-cell"></td>
              </tr>
              <tr>
                <td class="fs-num">6.</td>
                <td class="fs-label">Contact number</td>
                <td style="padding:0;">
                  <table class="fs-inner-grid" style="margin:0; border:none;">
                    <thead>
                      <tr>
                        <th style="width:34%; border-top:none; border-left:none;">Country Code</th>
                        <th style="border-top:none; border-right:none;">Number</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td class="fs-val fs-blank-cell" style="border-bottom:none; border-left:none; height:22px;"></td>
                        <td class="fs-val fs-blank-cell" style="border-bottom:none; border-right:none; height:22px;"></td>
                      </tr>
                    </tbody>
                  </table>
                </td>
              </tr>
              <tr>
                <td class="fs-num">7.</td>
                <td class="fs-label">Tax Year</td>
                <td class="fs-val">${escapeHtml(state.taxYear || "2026-27")}</td>
              </tr>
            </tbody>
          </table>

          <table class="fs-table">
            <thead>
              <tr><th colspan="3" class="fs-sec-hd">Details of the declarant and the declarations received</th></tr>
            </thead>
            <tbody>
              <tr>
                <td class="fs-num">8.</td>
                <td class="fs-label">Name of the declarant</td>
                <td class="fs-val">${escapeHtml(state.fullName || "-")}</td>
              </tr>
              <tr>
                <td class="fs-num">9.</td>
                <td class="fs-label">Permanent Account Number</td>
                <td class="fs-val">${escapeHtml((state.pan || "-").toUpperCase())}</td>
              </tr>
              <tr>
                <td class="fs-num">10.</td>
                <td class="fs-label">Unique Identification Number</td>
                <td class="fs-val fs-blank-cell"></td>
              </tr>
              <tr>
                <td class="fs-num">11.</td>
                <td class="fs-label">Date of Birth/Incorporation (dd/mm/yyyy)</td>
                <td class="fs-val fs-blank-cell"></td>
              </tr>
              <tr>
                <td class="fs-num">12.</td>
                <td class="fs-label">Address</td>
                <td class="fs-val">${escapeHtml(fullAddr)}</td>
              </tr>
              <tr>
                <td class="fs-num">13.</td>
                <td class="fs-label">Email id</td>
                <td class="fs-val">${escapeHtml(state.email || "-")}</td>
              </tr>
              <tr>
                <td class="fs-num">14.</td>
                <td class="fs-label">Contact number</td>
                <td style="padding:0;">
                  <table class="fs-inner-grid" style="margin:0; border:none;">
                    <thead>
                      <tr>
                        <th style="width:34%; border-top:none; border-left:none;">Country Code</th>
                        <th style="border-top:none; border-right:none;">Number</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td class="fs-val" style="border-bottom:none; border-left:none; text-align:center;">${escapeHtml(state.countryCode || "+91")}</td>
                        <td class="fs-val" style="border-bottom:none; border-right:none; text-align:center;">${escapeHtml(state.phone || "-")}</td>
                      </tr>
                    </tbody>
                  </table>
                </td>
              </tr>
              <tr>
                <td class="fs-num">15.</td>
                <td class="fs-label">Estimated income for which declaration is made (as per column 10 of Part A)</td>
                <td class="fs-val">₹ ${formatINR(c10)}</td>
              </tr>
              <tr>
                <td class="fs-num">16.</td>
                <td class="fs-label">Estimated total income of the tax year of the declarant (as per column 13 of Part A)</td>
                <td class="fs-val">₹ ${formatINR(c13)}</td>
              </tr>
              <tr>
                <td class="fs-num">17.</td>
                <td class="fs-label">Aggregate amount of income for which declaration is made during the tax year (as per column 12 of Part A)</td>
                <td class="fs-val">₹ ${formatINR(c12)}</td>
              </tr>
              <tr>
                <td class="fs-num">18.</td>
                <td class="fs-label">Date on which declaration is received (dd/mm/yyyy)</td>
                <td class="fs-val fs-blank-cell"></td>
              </tr>
            </tbody>
          </table>

          <div class="fs-sig-row" style="margin-top:34px;">
            <div class="fs-sig-left">
              <p>Place: <span class="fs-fill-blank"></span></p>
              <p>Date: <span class="fs-fill-blank"></span></p>
            </div>
            <div class="fs-sig-right">
              <div class="fs-sig-space" style="height:48px;"></div>
              <div class="fs-sig-line">Signature of the authorized person</div>
              <div style="margin-top:6px; font-size:12px;">Name: ..............................................</div>
            </div>
          </div>

          <div class="fs-footer" style="margin-top:30px;">
            <span>FORM NO. 121 (Part B) - Income-tax Rules, 2026</span>
            <span>Page 2 of 2</span>
          </div>
        </article>
      </div>
    `;
  }

  /* ============================================================
     Event Binding & Validation
     ============================================================ */
  function bindViewEvents() {
    if (currentView === "welcome") {
      const btnStart = document.getElementById("btnStartNew");
      const btnResume = document.getElementById("btnResumeDraft");
      const btnFresh = document.getElementById("btnFreshStart");
      const btnDemo = document.getElementById("btnLoadDemo");

      if (btnStart) {
        btnStart.addEventListener("click", () => {
          currentView = "step";
          currentStepId = "name";
          navDirection = "forward";
          render();
        });
      }
      if (btnResume) {
        btnResume.addEventListener("click", () => {
          currentView = "step";
          currentStepId = "name";
          navDirection = "forward";
          render();
        });
      }
      if (btnFresh) {
        btnFresh.addEventListener("click", () => {
          clearDraft();
          currentView = "step";
          currentStepId = "name";
          navDirection = "forward";
          render();
          showToast("নতুন করে শুরু করা হলো");
        });
      }
      if (btnDemo) {
        btnDemo.addEventListener("click", () => {
          state = {
            ...defaultState(),
            fullName: "Subir Kumar Roy",
            flat: "14B, Shrachi Apartments",
            road: "Bhupen Bose Avenue",
            pin: "700004",
            postOffice: "Shyambazar",
            area: "Hatibagan",
            district: "Kolkata",
            state: "West Bengal",
            country: "India",
            pan: "ABCPR1234K",
            status: "Individual",
            residentialStatus: "Resident",
            seniorCitizen: "Yes",
            email: "subir.roy@example.com",
            countryCode: "+91",
            phone: "9830012345",
            taxYear: "2026-27",
            incomeNatures: ["e"],
            estimatedIncome: "68000",
            filedEarlier: "Yes",
            earlierCount: "1",
            earlierAmount: "22000",
            totalIncome: "385000",
            filedITR: "No",
            place: "Kolkata",
            date: todayISO(),
            consentAccepted: true
          };
          currentView = "preview";
          activePreviewPage = 1;
          render();
          showToast("নমুনা (Demo) ফর্ম দেখানো হচ্ছে — নিজের তথ্য দিতে ‘কোনো তথ্য বদলান’ চাপুন");
        });
      }
      return;
    }

    if (currentView === "preview") {
      document.querySelectorAll(".preview-tab").forEach((tab) => {
        tab.addEventListener("click", () => {
          activePreviewPage = Number(tab.dataset.page);
          document.querySelectorAll(".preview-tab").forEach((t) => t.classList.toggle("is-active", Number(t.dataset.page) === activePreviewPage));
          const p1 = document.querySelector(".form-sheet.page-1");
          const p2 = document.querySelector(".form-sheet.page-2");
          if (p1 && p2) {
            p1.classList.toggle("is-hidden-mobile", activePreviewPage !== 1);
            p2.classList.toggle("is-hidden-mobile", activePreviewPage !== 2);
          }
        });
      });

      document.getElementById("btnDownloadPdf").addEventListener("click", handleDownloadPDF);
      document.getElementById("btnShareWhatsApp").addEventListener("click", handleShareWhatsApp);
      document.getElementById("btnPrintForm").addEventListener("click", () => window.print());
      document.getElementById("btnEditAnswers").addEventListener("click", openJumpDrawer);
      document.getElementById("btnStartOver").addEventListener("click", () => {
        if (confirm("সব তথ্য মুছে নতুন একটি ফর্ম ১২১ শুরু করবেন কি?")) {
          clearDraft();
          currentView = "welcome";
          render();
        }
      });
      return;
    }

    // Step-specific bindings
    switch (currentStepId) {
      case "name": {
        const inp = document.getElementById("inpFullName");
        const hint = document.getElementById("hintName");
        inp.addEventListener("input", () => {
          state.fullName = inp.value;
          saveDraft();
          clearError();
          if (hasBengaliScript(inp.value)) {
            hint.textContent = "ব্যাঙ্কের সুবিধার জন্য নামটি ইংরেজিতে লিখলে ভালো হয়।";
            hint.className = "live-hint is-warn";
          } else {
            hint.textContent = "";
          }
        });
        inp.focus();
        break;
      }

      case "address1": {
        const f = document.getElementById("inpFlat");
        const r = document.getElementById("inpRoad");
        const hint = document.getElementById("hintAddr1");
        const onInput = () => {
          state.flat = f.value;
          state.road = r.value;
          saveDraft();
          clearError();
          hint.textContent = (hasBengaliScript(f.value) || hasBengaliScript(r.value))
            ? "মূল PDF ইংরেজিতে তৈরি হবে — তাই ঠিকানা ইংরেজিতে লিখুন।"
            : "";
        };
        f.addEventListener("input", onInput);
        r.addEventListener("input", onInput);
        f.focus();
        break;
      }

      case "address2": {
        const bind = (id, key, cleanFn) => {
          const el = document.getElementById(id);
          el.addEventListener("input", () => {
            if (cleanFn) el.value = cleanFn(el.value);
            state[key] = el.value;
            saveDraft();
            clearError();
          });
        };
        bind("inpPin", "pin", (v) => v.replace(/\D/g, "").slice(0, 6));
        bind("inpPO", "postOffice");
        bind("inpArea", "area");
        bind("inpDistrict", "district");
        bind("inpState", "state");
        bind("inpCountry", "country");

        document.querySelectorAll("[data-district]").forEach((chip) => {
          chip.addEventListener("click", () => {
            state.district = chip.dataset.district;
            document.getElementById("inpDistrict").value = state.district;
            document.querySelectorAll("[data-district]").forEach((c) => c.classList.toggle("is-active", c.dataset.district === state.district));
            saveDraft();
            clearError();
          });
        });
        document.getElementById("inpPin").focus();
        break;
      }

      case "pan": {
        const inp = document.getElementById("inpPan");
        const count = document.getElementById("panCount");
        const hint = document.getElementById("hintPan");
        inp.addEventListener("input", () => {
          const clean = inp.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 10);
          inp.value = clean;
          state.pan = clean;
          count.textContent = `${clean.length}/10`;
          clearError();
          const valid = /^[A-Z]{5}[0-9]{4}[A-Z]$/.test(clean);
          if (valid) {
            const sug = suggestStatusFromPan(clean);
            if (sug) state.status = sug;
            hint.textContent = `✓ সঠিক প্যান নম্বর${sug ? ` (পরিচয়: ${sug})` : ""}`;
            hint.className = "live-hint is-ok";
          } else {
            hint.textContent = "উদাহরণ: ABCDE1234F (৫ অক্ষর + ৪ সংখ্যা + ১ অক্ষর)";
            hint.className = "live-hint";
          }
          saveDraft();
        });
        inp.focus();
        break;
      }

      case "status":
        document.querySelectorAll("[data-status]").forEach((btn) => {
          btn.addEventListener("click", () => {
            state.status = btn.dataset.status;
            saveDraft();
            document.querySelectorAll("[data-status]").forEach((b) => b.classList.toggle("is-selected", b === btn));
            clearError();
          });
        });
        break;

      case "residential":
        document.querySelectorAll("[data-residential]").forEach((btn) => {
          btn.addEventListener("click", () => {
            state.residentialStatus = btn.dataset.residential;
            saveDraft();
            render();
          });
        });
        break;

      case "age":
        document.querySelectorAll("[data-senior]").forEach((btn) => {
          btn.addEventListener("click", () => {
            state.seniorCitizen = btn.dataset.senior;
            saveDraft();
            document.querySelectorAll("[data-senior]").forEach((b) => b.classList.toggle("is-selected", b === btn));
            clearError();
          });
        });
        break;

      case "email": {
        const inp = document.getElementById("inpEmail");
        inp.addEventListener("input", () => {
          state.email = inp.value.trim();
          saveDraft();
          clearError();
        });
        inp.focus();
        break;
      }

      case "phone": {
        const cc = document.getElementById("inpCC");
        const ph = document.getElementById("inpPhone");
        cc.addEventListener("input", () => {
          state.countryCode = cc.value.trim();
          saveDraft();
        });
        ph.addEventListener("input", () => {
          ph.value = ph.value.replace(/\D/g, "").slice(0, 12);
          state.phone = ph.value;
          saveDraft();
          clearError();
        });
        ph.focus();
        break;
      }

      case "taxYear": {
        const inp = document.getElementById("inpTaxYear");
        inp.addEventListener("input", () => {
          state.taxYear = inp.value.trim();
          saveDraft();
          clearError();
        });
        document.querySelectorAll("[data-taxyear]").forEach((chip) => {
          chip.addEventListener("click", () => {
            state.taxYear = chip.dataset.taxyear;
            inp.value = state.taxYear;
            document.querySelectorAll("[data-taxyear]").forEach((c) => c.classList.toggle("is-active", c.dataset.taxyear === state.taxYear));
            saveDraft();
            clearError();
          });
        });
        break;
      }

      case "nature":
        document.querySelectorAll("[data-nature]").forEach((btn) => {
          btn.addEventListener("click", () => {
            const val = btn.dataset.nature;
            const list = new Set(state.incomeNatures || []);
            if (list.has(val)) {
              list.delete(val);
            } else {
              list.add(val);
            }
            state.incomeNatures = Array.from(list);
            btn.classList.toggle("is-selected", list.has(val));
            saveDraft();
            clearError();
          });
        });
        break;

      case "estimatedIncome": {
        const inp = document.getElementById("inpEstIncome");
        const hint = document.getElementById("hintEst");
        inp.addEventListener("input", () => {
          state.estimatedIncome = inp.value;
          const w = amountInBengaliWords(inp.value);
          hint.textContent = w ? `₹${formatINR(inp.value)} (${w})` : "";
          saveDraft();
          clearError();
        });
        inp.focus();
        break;
      }

      case "earlierCheck":
        document.querySelectorAll("[data-earlier]").forEach((btn) => {
          btn.addEventListener("click", () => {
            state.filedEarlier = btn.dataset.earlier;
            if (state.filedEarlier === "No") {
              state.earlierAmount = "";
            }
            saveDraft();
            document.querySelectorAll("[data-earlier]").forEach((b) => b.classList.toggle("is-selected", b === btn));
            clearError();
          });
        });
        break;

      case "earlierDetails": {
        const cnt = document.getElementById("inpEarlierCount");
        const amt = document.getElementById("inpEarlierAmt");
        const hint = document.getElementById("hintEarlier");
        const live12 = document.getElementById("liveCol12");

        const updateCalc = () => {
          live12.textContent = `₹${formatINR(col12Value())}`;
          const w = amountInBengaliWords(amt.value);
          hint.textContent = w ? `₹${formatINR(amt.value)} (${w})` : "";
        };

        document.getElementById("btnCountMinus").addEventListener("click", () => {
          const v = Math.max(1, (Number(cnt.value) || 1) - 1);
          cnt.value = String(v);
          state.earlierCount = String(v);
          saveDraft();
        });
        document.getElementById("btnCountPlus").addEventListener("click", () => {
          const v = (Number(cnt.value) || 0) + 1;
          cnt.value = String(v);
          state.earlierCount = String(v);
          saveDraft();
        });
        cnt.addEventListener("input", () => {
          state.earlierCount = cnt.value;
          saveDraft();
        });
        amt.addEventListener("input", () => {
          state.earlierAmount = amt.value;
          updateCalc();
          saveDraft();
          clearError();
        });
        amt.focus();
        break;
      }

      case "totalIncome": {
        const inp = document.getElementById("inpTotalInc");
        const hint = document.getElementById("hintTotal");
        inp.addEventListener("input", () => {
          state.totalIncome = inp.value;
          const w = amountInBengaliWords(inp.value);
          hint.textContent = w ? `₹${formatINR(inp.value)} (${w})` : "";
          saveDraft();
          clearError();
        });
        inp.focus();
        break;
      }

      case "itrCheck":
        document.querySelectorAll("[data-itr]").forEach((btn) => {
          btn.addEventListener("click", () => {
            state.filedITR = btn.dataset.itr;
            saveDraft();
            document.querySelectorAll("[data-itr]").forEach((b) => b.classList.toggle("is-selected", b === btn));
            clearError();
          });
        });
        break;

      case "itrDetails": {
        const bind = (id, key) => {
          const el = document.getElementById(id);
          el.addEventListener("input", () => {
            state[key] = el.value.trim();
            saveDraft();
          });
        };
        bind("inpItr1Yr", "itr1Year");
        bind("inpItr1Ack", "itr1Ack");
        bind("inpItr1Inc", "itr1Income");
        bind("inpItr2Yr", "itr2Year");
        bind("inpItr2Ack", "itr2Ack");
        bind("inpItr2Inc", "itr2Income");
        break;
      }

      case "declaration": {
        const place = document.getElementById("inpPlace");
        const dt = document.getElementById("inpDate");
        const chk = document.getElementById("chkConsent");
        const wrap = document.getElementById("consentWrap");

        place.addEventListener("input", () => {
          state.place = place.value;
          saveDraft();
          clearError();
        });
        document.querySelectorAll("[data-place]").forEach((chip) => {
          chip.addEventListener("click", () => {
            state.place = chip.dataset.place;
            place.value = state.place;
            document.querySelectorAll("[data-place]").forEach((c) => c.classList.toggle("is-active", c.dataset.place === state.place));
            saveDraft();
          });
        });
        dt.addEventListener("input", () => {
          state.date = dt.value;
          saveDraft();
        });
        chk.addEventListener("change", () => {
          state.consentAccepted = chk.checked;
          wrap.classList.toggle("is-checked", chk.checked);
          saveDraft();
          clearError();
        });

        break;
      }
    }

    // Press Enter on text inputs to smoothly advance
    screenStage.querySelectorAll("input.text-input").forEach((inp) => {
      inp.addEventListener("keydown", (ev) => {
        if (ev.key === "Enter") {
          ev.preventDefault();
          handleNext();
        }
      });
    });
  }

  function validateCurrentStep() {
    switch (currentStepId) {
      case "name":
        if (!state.fullName.trim() || state.fullName.trim().length < 2) {
          showError("অনুগ্রহ করে আপনার পুরো নাম লিখুন।");
          return false;
        }
        return true;

      case "address1":
        if (!state.flat.trim() && !state.road.trim()) {
          showError("বাড়ি/ফ্ল্যাট নম্বর অথবা রাস্তার নাম অন্তত একটি লিখুন।");
          return false;
        }
        return true;

      case "address2":
        if (!/^\d{6}$/.test(state.pin.trim())) {
          showError("সঠিক ৬ সংখ্যার পিনকোড লিখুন (যেমন: 700004)।");
          return false;
        }
        if (!state.district.trim()) {
          showError("অনুগ্রহ করে জেলার নাম লিখুন বা নিচের তালিকা থেকে বেছে নিন।");
          return false;
        }
        if (!state.state.trim()) {
          showError("অনুগ্রহ করে রাজ্যের নাম লিখুন।");
          return false;
        }
        return true;

      case "pan":
        if (!/^[A-Z]{5}[0-9]{4}[A-Z]$/.test((state.pan || "").toUpperCase())) {
          showError("প্যান নম্বরটি ঠিকমতো হয়নি। ৫টি ইংরেজি অক্ষর, ৪টি সংখ্যা ও শেষে ১টি অক্ষর দিন (যেমন: ABCDE1234F)।");
          return false;
        }
        return true;

      case "status":
        if (!state.status) {
          showError("একটি পরিচয় নির্বাচন করুন।");
          return false;
        }
        return true;

      case "residential":
        if (!state.residentialStatus) {
          showError("আপনার আবাসিক মর্যাদা বেছে নিন।");
          return false;
        }
        return true;

      case "age":
        if (!state.seniorCitizen) {
          showError("অনুগ্রহ করে ‘হ্যাঁ’ অথবা ‘না’ বেছে নিন।");
          return false;
        }
        return true;

      case "email":
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(state.email.trim())) {
          showError("সঠিক ই-মেইল আইডি লিখুন (যেমন: name@gmail.com)।");
          return false;
        }
        return true;

      case "phone":
        if (!/^\d{10,12}$/.test(state.phone.trim())) {
          showError("সঠিক ১০ সংখ্যার মোবাইল নম্বরটি লিখুন।");
          return false;
        }
        return true;

      case "taxYear":
        if (!state.taxYear.trim()) {
          showError("অনুগ্রহ করে কর বছর লিখুন (যেমন: 2026-27)।");
          return false;
        }
        return true;

      case "nature":
        if (!state.incomeNatures || state.incomeNatures.length === 0) {
          showError("অন্তত একটি আয়ের খাত বেছে নিন।");
          return false;
        }
        return true;

      case "estimatedIncome": {
        const val = Number(state.estimatedIncome);
        if (!Number.isFinite(val) || val <= 0) {
          showError("০-এর বেশি একটি আনুমানিক আয়ের অঙ্ক লিখুন।");
          return false;
        }
        return true;
      }

      case "earlierDetails": {
        if ((Number(state.earlierCount) || 0) < 1) {
          showError("আগে জমা দেওয়া ফর্মের সংখ্যা কমপক্ষে ১ লিখুন।");
          return false;
        }
        const amt = Number(state.earlierAmount);
        if (!Number.isFinite(amt) || amt < 0 || state.earlierAmount === "") {
          showError("আগের ফর্মগুলিতে দেখানো মোট আয়ের অঙ্ক লিখুন।");
          return false;
        }
        return true;
      }

      case "totalIncome": {
        const total = Number(state.totalIncome);
        const c12 = col12Value();
        if (state.totalIncome === "" || !Number.isFinite(total) || total < 0) {
          showError("সারা বছরের আনুমানিক মোট আয় লিখুন।");
          return false;
        }
        if (total < c12) {
          showError(`মোট আয় (Column 13) কমপক্ষে ₹${formatINR(c12)} হতে হবে, কারণ এর মধ্যে এই ফর্মের ঘোষিত আয়ও যুক্ত থাকে।`);
          return false;
        }
        return true;
      }

      case "declaration":
        if (!state.place.trim()) {
          showError("অনুগ্রহ করে স্থানের নাম লিখুন (যেমন: Kolkata)।");
          return false;
        }
        if (!state.date) {
          showError("অনুগ্রহ করে তারিখ বেছে নিন।");
          return false;
        }
        if (!state.consentAccepted) {
          showError("ফর্ম তৈরি করতে নিচের ঘোষণার বাক্সে টিক (✓) দিন।");
          return false;
        }
        return true;

      default:
        return true;
    }
  }

  function handleNext() {
    if (!validateCurrentStep()) return;
    const steps = getActiveSteps();
    const idx = steps.findIndex((s) => s.id === currentStepId);
    if (idx === -1 || idx === steps.length - 1) {
      currentView = "preview";
      activePreviewPage = 1;
      render();
      return;
    }
    navDirection = "forward";
    currentStepId = steps[idx + 1].id;
    render();
  }

  function handleBack() {
    const steps = getActiveSteps();
    const idx = steps.findIndex((s) => s.id === currentStepId);
    if (idx <= 0) {
      currentView = "welcome";
      render();
      return;
    }
    navDirection = "back";
    currentStepId = steps[idx - 1].id;
    render();
  }

  /* ============================================================
     Quick Jump Bottom Sheet
     ============================================================ */
  function openJumpDrawer() {
    const steps = getActiveSteps();
    jumpList.innerHTML = steps.map((s, idx) => `
      <button type="button" class="jump-item" data-jump="${s.id}">
        <div>
          <strong>${toBnNum(idx + 1)}. ${escapeHtml(s.label)}</strong>
          <span>${escapeHtml(s.ref)}</span>
        </div>
        <span style="color:var(--accent); font-weight:700;">যান →</span>
      </button>
    `).join("");

    jumpList.querySelectorAll("[data-jump]").forEach((btn) => {
      btn.addEventListener("click", () => {
        currentView = "step";
        currentStepId = btn.dataset.jump;
        navDirection = "forward";
        closeJumpDrawer();
        render();
      });
    });

    jumpDrawer.classList.add("is-open");
  }

  function closeJumpDrawer() {
    jumpDrawer.classList.remove("is-open");
  }

  /* ============================================================
     PDF Export & WhatsApp Sharing
     ============================================================ */
  function buildPdfFilename() {
    const pan = (state.pan || "DRAFT").toUpperCase().replace(/[^A-Z0-9]/g, "");
    const ty = (state.taxYear || "2026-27").replace(/[^0-9-]/g, "");
    return `Form-121_${pan}_${ty}.pdf`;
  }

  function buildWhatsAppSummaryText() {
    const c12 = col12Value();
    return [
      `ফর্ম ১২১ (Form No. 121 — Part A & Part B)`,
      `নাম: ${state.fullName}`,
      `PAN: ${(state.pan || "").toUpperCase()}`,
      `কর বছর: ${state.taxYear}`,
      `ঘোষিত আয় (Col 12): ₹${formatINR(c12)}`,
      `মোট আনুমানিক আয় (Col 13): ₹${formatINR(state.totalIncome)}`,
      ``,
      `প্রিন্ট করে সই-সহ জমা দেওয়ার জন্য ২ পাতার PDF ফাইলটি সংযুক্ত করা হলো।`
    ].join("\n");
  }

  function handleDownloadPDF() {
    try {
      const doc = window.Form121PDF.generate(state);
      const filename = buildPdfFilename();
      doc.save(filename);
      showToast(`✓ PDF ডাউনলোড হয়েছে: ${filename}`);
    } catch (err) {
      console.error(err);
      showToast("PDF তৈরি করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।");
    }
  }

  async function handleShareWhatsApp() {
    try {
      const doc = window.Form121PDF.generate(state);
      const filename = buildPdfFilename();
      const blob = doc.output("blob");
      const file = new File([blob], filename, { type: "application/pdf" });
      const text = buildWhatsAppSummaryText();

      // Mobile native share sheet — sends the actual filled PDF file directly to WhatsApp!
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: `Form No. 121 - ${state.fullName}`,
          text,
          files: [file]
        });
        return;
      }

      // Fallback for desktop / browsers without file share API:
      // 1) Save the PDF immediately, 2) Open WhatsApp with Bengali summary text
      doc.save(filename);
      const waUrl = `https://wa.me/?text=${encodeURIComponent(text)}`;
      window.open(waUrl, "_blank", "noopener,noreferrer");
      showToast("PDF ডাউনলোড হয়েছে — হোয়াটসঅ্যাপে ফাইলটি attach করে পাঠিয়ে দিন।", 4800);
    } catch (err) {
      if (err && err.name === "AbortError") return; // User cancelled share sheet
      console.error(err);
      showToast("হোয়াটসঅ্যাপে শেয়ার করা যায়নি। আগে PDF ডাউনলোড করে পাঠান।");
    }
  }

  // Global Listeners
  btnBack.addEventListener("click", handleBack);
  btnNext.addEventListener("click", handleNext);
  btnHome.addEventListener("click", () => {
    currentView = "welcome";
    render();
  });
  btnJumpMenu.addEventListener("click", openJumpDrawer);
  btnCloseDrawer.addEventListener("click", closeJumpDrawer);
  jumpDrawer.addEventListener("click", (e) => {
    if (e.target === jumpDrawer) closeJumpDrawer();
  });

  // Expose minimal debug hook cleanly for verification
  window.Form121App = {
    getState: () => ({ ...state }),
    jumpToPreview: () => {
      currentView = "preview";
      render();
    }
  };

  // Boot!
  render();
})();
