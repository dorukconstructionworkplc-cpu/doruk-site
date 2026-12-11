/* ==========================================================================
Doruk Construction Work PLC — Main JavaScript
========================================================================== */
(function () {
"use strict";
/* 1. Mobile Navigation Drawer
---------------------------------------------------------------------- */
var menuToggle = document.getElementById("menu-toggle");
var siteNav = document.getElementById("site-nav");
if (menuToggle && siteNav) {
menuToggle.addEventListener("click", function () {
var expanded = menuToggle.getAttribute("aria-expanded") === "true";
menuToggle.setAttribute("aria-expanded", String(!expanded));
siteNav.classList.toggle("is-open", !expanded);
});
siteNav.querySelectorAll("a").forEach(function (link) {
link.addEventListener("click", function () {
menuToggle.setAttribute("aria-expanded", "false");
siteNav.classList.remove("is-open");
});
});
}
/* 2. Scroll Reveal (IntersectionObserver)
---------------------------------------------------------------------- */
var revealEls = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window && revealEls.length) {
var observer = new IntersectionObserver(
function (entries, obs) {
entries.forEach(function (entry) {
if (entry.isIntersecting) {
entry.target.classList.add("is-visible");
obs.unobserve(entry.target);
}
});
},
{ threshold: 0.12 }
);
revealEls.forEach(function (el) {
observer.observe(el);
});
} else {
revealEls.forEach(function (el) {
el.classList.add("is-visible");
});
}
/* 3. Bilingual Toggle (English / Amharic)
---------------------------------------------------------------------- */
var currentLang = "en";
var langToggle = document.getElementById("lang-toggle");
var translations = {
am: {
nav_services: "አገልግሎቶች",
nav_equipment: "ማሽነሪዎች",
nav_projects: "ፕሮጀክቶች",
nav_contact: "ያግኙን",
nav_quote: "ዋጋ ይጠይቁ",
hero_eyebrow: "ደረጃ 5 ጠቅላላ ሥራ ተቋራጭ · አዲስ አበባ",
hero_title: "መንገዶች፣ የአፈር ቁፋሮ እና ድልድዮች በራሳችን ማሽነሪዎች በፍጥነት ይገነባሉ።",
hero_lead: "8 ዓመት ልምድ፣ 12 የራሳችን ከባድ ማሽነሪዎች እና ፈጣን አፈጻጸም — ከመሬት ዝግጅት እስከ ግንባታ ማጠናቀቂያ።",
hero_cta_quote: "የፕሮጀክት ዋጋ ይጠይቁ",
hero_cta_call: "ይደውሉ +251 911 130 828",
stat_grade_val: "ደረጃ 5",
stat_grade_lbl: "ጠቅላላ ሥራ ተቋራጭ",
stat_fleet_lbl: "የራሳችን ማሽነሪዎች",
stat_years_val: "8 ዓመት",
stat_years_lbl: "የሥራ ልምድ",
stat_hq_val: "አዲስ አበባ",
stat_hq_lbl: "ኡራኤል፣ ሁመራ ፕላዛ",
srv_eyebrow: "አቅማችን",
srv_title: "ዋና የግንባታ አገልግሎቶች",
srv_sub: "ለመንግሥት ተቋማት፣ መንግሥታዊ ላልሆኑ ድርጅቶች እና ዋና ሥራ ተቋራጮች የሚቀርቡ የሲቪል እና የአፈር ሥራዎች።",
srv_1_t: "የመንገድ እና የአፈር ሥራዎች",
srv_1_d: "ከሰብግሬድ እስከ ሰብቤዝ የሚደርስ የመንገድ ግንባታ እና ሰፊ የአፈር ቁፋሮና መሙላት ሥራዎች።",
srv_2_t: "መሠረት እና ቁፋሮ",
srv_2_d: "በራሳችን ኤክስካቫተሮች የሚከናወን ጥልቅ ቁፋሮ፣ ቦይ መቆፈር እና የሕንፃ መሠረት ዝግጅት።",
srv_3_t: "የሕንፃ ግንባታ",
srv_3_d: "ከመሠረት እስከ ማጠናቀቂያ የሚከናወኑ ጠቅላላ የሕንፃ ግንባታ ሥራዎች።",
srv_4_t: "የመሬት ማስተካከል እና ዝግጅት",
srv_4_d: "በራሳችን ግሬደሮች የሚከናወን የሳይት ምንጣሮ፣ መሬት ማስተካከል እና የመንገድ ጠረጋ።",
srv_5_t: "የግንባታ ዕቃዎች ማጓጓዝ",
srv_5_d: "8 የራሳችን ገልባጭ መኪኖች ጠጠር፣ አሸዋ እና አፈር ወደ ሳይት ያጓጉዛሉ።",
srv_6_t: "የንዑስ ሥራ ተቋራጭነት (Subcontract)",
srv_6_d: "ለዋና ሥራ ተቋራጮች የሚቀርቡ አስተማማኝ የአፈር ቁፋሮ እና የመሠረት ሥራዎች።",
eq_eyebrow: "የራሳችን ማሽነሪዎች",
eq_title: "12 ለሥራ ዝግጁ የሆኑ ከባድ ማሽነሪዎች",
eq_sub: "የራሳችን ማሽነሪዎች መኖራቸው የኪራይ መዘግየትን በማስቀረት ፕሮጀክቶች በጊዜ እንዲጠናቀቁ ያደርጋል።",
eq_1_t: "ኤክስካቫተሮች (Excavators)",
eq_1_d: "ለከባድ ቁፋሮ፣ ለቦይ እና ለሕንፃ መሠረት ሥራዎች።",
eq_2_t: "ግሬደሮች (Motor Graders)",
eq_2_d: "ለመንገድ ቅርጽ ማውጣት እና ለሳይት መሬት ማስተካከል።",
eq_3_t: "ገልባጭ መኪኖች (Dump Trucks)",
eq_3_d: "ጠጠር፣ ሰብቤዝ እና አፈር በፍጥነት ለማጓጓዝ።",
prj_eyebrow: "የሥራ ልምድ",
prj_title: "የተመረጡ የመሠረተ ልማት ፕሮጀክቶች",
prj_sub: "በተለያዩ የኢትዮጵያ ክልሎች የተከናወኑ እና በመከናወን ላይ ያሉ የመንገድ፣ ድልድይ እና መስኖ ፕሮጀክቶች።",
prj_1_badge: "በሂደት ላይ · 2026",
prj_1_t: "የሮቤ ጋሴራ ጊኒር (RGG) መንገድ ፕሮጀክት",
prj_1_d: "10 ኪ.ሜ መንገድ ከሰብግሬድ እስከ ሰብቤዝ፣ እስከ 200,000 ሜትር ኩብ የአፈር ቁፋሮ እና መሙላት።",
prj_1_m1_l: "የመንገድ ርዝመት",
prj_1_m2_l: "የአፈር ቁፋሮ መጠን",
prj_1_m3_l: "የኮንትራት ዋጋ",
prj_1_m4_l: "የመጀመሪያ አፈጻጸም",
prj_1_m4_v: "15% በ1.5 ወር ውስጥ",
prj_1_prog: "በመጀመሪያው አንድ ወር ተኩል የተጠናቀቀ",
prj_2_badge: "የተጠናቀቀ · 2017 ዓ.ም",
prj_2_spec: "ስላብ ድልድይ እና መዳረሻ መንገድ",
prj_2_t: "22 ሜትር ስላብ ድልድይ ከመዳረሻ መንገድ ጋር",
prj_2_d: "በአፋር ክልል ሰመራ ወረዳ ለክልሉ መንገዶች ባለሥልጣን የተገነባ የኮንክሪት ስላብ ድልድይ እና መዳረሻ መንገድ።",
prj_3_badge: "የተጠናቀቀ · 2017 ዓ.ም",
prj_3_spec_main: "መስኖ",
prj_3_spec: "አነስተኛ የመስኖ ፕሮጀክት",
prj_3_t: "አነስተኛ የመስኖ ግንባታ ፕሮጀክት",
prj_3_d: "በምሥራቅ ሐረርጌ የተከናወነ የአነስተኛ ግብርና መስኖ መሠረተ ልማት ግንባታ።",
cnt_eyebrow: "ያግኙን",
cnt_title: "የፕሮጀክት ዋጋ ይጠይቁ",
cnt_sub: "ከመንግሥት መሥሪያ ቤቶች፣ መንግሥታዊ ካልሆኑ ድርጅቶች እና ዋና ሥራ ተቋራጮች ጋር እንሠራለን። የሳይቱን ቦታ እና የሥራውን ዝርዝር ይላኩልን።",
cnt_office_lbl: "ዋና መሥሪያ ቤት",
cnt_p1_lbl: "ዋና ስልክ (ለመደወል ይጫኑ)",
cnt_p2_lbl: "ሁለተኛ ስልክ (ለመደወል ይጫኑ)",
cnt_call: "ይደውሉ",
cnt_email_lbl: "ኢሜይል",
cnt_email_btn: "ኢሜይል",
frm_title: "የዋጋ መጠየቂያ ቅጽ",
frm_note: "* ምልክት ያለባቸው ሳጥኖች መሞላት አለባቸው። በአንድ የሥራ ቀን ውስጥ ምላሽ እንሰጣለን።",
frm_name: "ሙሉ ስም ወይም የድርጅት ስም *",
frm_phone: "ስልክ ቁጥር *",
frm_email: "ኢሜይል",
frm_msg: "የፕሮጀክቱ ቦታ፣ የሥራ ዝርዝር እና ጊዜ *",
frm_submit: "መልዕክቱን ይላኩ",
ftr_desc: "በአዲስ አበባ የሚገኝ ደረጃ 5 ጠቅላላ ሥራ ተቋራጭ። መንገዶችን፣ ድልድዮችን፣ መስኖ እና ሕንፃዎችን በ12 የራሳችን ማሽነሪዎች እንገነባለን።",
ftr_nav: "ማውጫ",
ftr_contact: "አድራሻ እና ስልኮች",
ftr_top: "ወደ ላይ ይመለሱ ↑"
}
};
var defaultTexts = {};
document.querySelectorAll("[data-i18n]").forEach(function (el) {
defaultTexts[el.getAttribute("data-i18n")] = el.textContent;
});
if (langToggle) {
langToggle.addEventListener("click", function () {
currentLang = currentLang === "en" ? "am" : "en";
document.documentElement.lang = currentLang;
langToggle.textContent = currentLang === "en" ? "አማርኛ" : "English";
langToggle.setAttribute(
"aria-label",
currentLang === "en" ? "Switch language to Amharic" : "Switch language to English"
);
document.querySelectorAll("[data-i18n]").forEach(function (el) {
var key = el.getAttribute("data-i18n");
if (currentLang === "am" && translations.am[key]) {
el.textContent = translations.am[key];
} else if (defaultTexts[key]) {
el.textContent = defaultTexts[key];
}
});
});
}
/* 4. Quote Request Form Validation & Async Submission
---------------------------------------------------------------------- */
var form = document.getElementById("quote-form");
var statusBox = document.getElementById("form-status");
var submitBtn = document.getElementById("submit-btn");
function setFieldError(input, errId, msg) {
var errEl = document.getElementById(errId);
if (msg) {
input.setAttribute("aria-invalid", "true");
if (errEl) errEl.textContent = msg;
return false;
}
input.removeAttribute("aria-invalid");
if (errEl) errEl.textContent = "";
return true;
}
if (form) {
form.addEventListener("submit", function (e) {
e.preventDefault();
var nameInput = document.getElementById("f-name");
var phoneInput = document.getElementById("f-phone");
var emailInput = document.getElementById("f-email");
var msgInput = document.getElementById("f-message");
var validName = setFieldError(
nameInput,
"err-name",
nameInput.value.trim().length < 2 ? "Please enter your name or organization." : ""
);
var phoneClean = phoneInput.value.replace(/[\s-()]/g, "");
var validPhone = setFieldError(
phoneInput,
"err-phone",
phoneClean.length < 9 ? "Please enter a valid phone number." : ""
);
var emailVal = emailInput.value.trim();
var validEmail = setFieldError(
emailInput,
"err-email",
emailVal && !/^[^\s@]+@[^\s@]+.[^\s@]+$/.test(emailVal)
? "Please enter a valid email address."
: ""
);
var validMsg = setFieldError(
msgInput,
"err-message",
msgInput.value.trim().length < 10
? "Please describe the project location and scope."
: ""
);
if (!validName || !validPhone || !validEmail || !validMsg) {
return;
}
statusBox.className = "form-status";
statusBox.textContent = "";
submitBtn.disabled = true;
var origLabel = submitBtn.textContent;
submitBtn.textContent = "Sending...";
fetch(form.action, {
method: "POST",
body: new FormData(form),
headers: { Accept: "application/json" }
})
.then(function (response) {
if (response.ok) {
form.reset();
statusBox.className = "form-status is-success";
statusBox.textContent =
"Thank you. Your quote request has been received by Doruk Construction Work PLC. We will contact you shortly.";
} else {
throw new Error("Submission failed");
}
})
.catch(function () {
statusBox.className = "form-status is-error";
statusBox.textContent =
"Could not send online right now. Please call +251 911 130 828 or email dorukconstructionworkplc@gmail.com directly.";
})
.finally(function () {
submitBtn.disabled = false;
submitBtn.textContent = origLabel;
});
});
}
})();
