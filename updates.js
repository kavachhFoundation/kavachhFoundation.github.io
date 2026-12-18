(function () {
  // === SETTINGS ===
  const OLD_EMAIL = "prakharpb9120@gmail.com";
  const CONTACT_EMAIL = "kavachhfoundation@gmail.com";
  const WHATSAPP_NUMBER = "916386134388";
  const VOLUNTEER_FORM_URL = "https://forms.gle/DLQQJsb5ijQW7Uej9";
  const TRANSPARENT_LOGO = ""; // Agar GitHub par logo.png upload karein tabhi "logo.png" likhein

  function showEditButtons() {
    document.querySelectorAll("button, a").forEach(function (el) {
      if (/Upload Exact Logo|Edit Gallery/i.test(el.textContent)) {
        el.style.removeProperty("display");
        if (window.getComputedStyle(el).display === "none") {
          el.style.setProperty("display", "inline-flex", "important");
        }
      }
    });
  }

  function applyUpdates() {
    // 0. Replace old visible email & mailto links
    document.querySelectorAll('a[href^="mailto:"]').forEach(function (a) {
      if ((a.getAttribute("href") || "").toLowerCase().indexOf(OLD_EMAIL) !== -1) {
        a.setAttribute("href", "mailto:" + CONTACT_EMAIL);
      }
    });
    document.querySelectorAll("p, span, div, a, li").forEach(function (el) {
      if (el.children.length === 0 && el.textContent.toLowerCase().indexOf(OLD_EMAIL) !== -1) {
        el.textContent = el.textContent.replace(/prakharpb9120@gmail\.com/gi, CONTACT_EMAIL);
      }
    });

    // 1. Restore Upload/Edit buttons & remove logo container box/border
    if (!document.getElementById("kavachh-custom-style")) {
      const style = document.createElement("style");
      style.id = "kavachh-custom-style";
      style.textContent =
        ".brand-logo-slot, .brand-logo-img { background: transparent !important; border: none !important; box-shadow: none !important; padding: 0 !important; }";
      document.head.appendChild(style);
    }

    showEditButtons();
    setTimeout(showEditButtons, 150);
    window.addEventListener("load", showEditButtons);

    document.querySelectorAll('img[alt*="Kavachh"], img.brand-logo-img').forEach(function (img) {
      if (TRANSPARENT_LOGO) {
        img.src = TRANSPARENT_LOGO;
      }
      const p = img.parentElement;
      if (
        p &&
        p.children.length <= 2 &&
        typeof p.className === "string" &&
        (p.className.includes("brand-logo-slot") ||
          p.className.includes("border") ||
          p.className.includes("bg-white") ||
          p.className.includes("shadow"))
      ) {
        p.style.setProperty("background", "transparent", "important");
        p.style.setProperty("border", "none", "important");
        p.style.setProperty("box-shadow", "none", "important");
        p.style.setProperty("padding", "0", "important");
      }
    });

    // 2. Volunteer Google Form link
    document.querySelectorAll("a, button").forEach(function (el) {
      if (/Volunteer Registration Form|Join as a Volunteer/i.test(el.textContent)) {
        const cleanEl = el.cloneNode(true);
        el.replaceWith(cleanEl);
        if (cleanEl.tagName === "A") {
          cleanEl.href = VOLUNTEER_FORM_URL;
          cleanEl.target = "_blank";
          cleanEl.rel = "noopener noreferrer";
        } else {
          cleanEl.onclick = function () {
            window.open(VOLUNTEER_FORM_URL, "_blank", "noopener,noreferrer");
          };
        }
      }
    });

    // 3. Contact Form (FormSubmit AJAX with timeout + WhatsApp)
    const oldForm = document.querySelector("form");
    if (oldForm) {
      const form = oldForm.cloneNode(true);
      oldForm.replaceWith(form);

      form.removeAttribute("onsubmit");
      form.removeAttribute("novalidate");
      form.onsubmit = null;

      form.querySelectorAll("button").forEach(function (b) {
        if (/Send via WhatsApp/i.test(b.textContent)) b.remove();
      });
      form.querySelectorAll('input[name="_subject"], input[name="_captcha"], #kf-form-status').forEach(function (el) {
        el.remove();
      });

      const inputs = form.querySelectorAll('input:not([type="hidden"]), textarea');
      if (inputs[0]) {
        inputs[0].name = "Name";
        inputs[0].required = true;
      }
      if (inputs[1]) {
        inputs[1].name = "Email_or_Phone";
        inputs[1].required = true;
      }
      if (inputs[2]) {
        inputs[2].name = "Message";
        inputs[2].required = true;
      }

      const oldSubBtn = form.querySelector("button");
      let subBtn = oldSubBtn;
      if (oldSubBtn) {
        subBtn = oldSubBtn.cloneNode(true);
        subBtn.removeAttribute("onclick");
        subBtn.onclick = null;
        subBtn.type = "submit";
        oldSubBtn.replaceWith(subBtn);
      }
      const defaultBtnLabel = subBtn ? subBtn.textContent.trim() || "Send Message" : "Send Message";

      const statusBox = document.createElement("div");
      statusBox.id = "kf-form-status";
      statusBox.style.cssText =
        "display:none;margin-top:12px;padding:10px 12px;border-radius:10px;font-size:13px;line-height:1.45;";
      form.appendChild(statusBox);

      function showStatus(msg, bg, color, border) {
        statusBox.textContent = msg;
        statusBox.style.display = "block";
        statusBox.style.background = bg;
        statusBox.style.color = color;
        statusBox.style.border = "1px solid " + border;
      }

      let isSending = false;
      function sendViaEmail() {
        if (isSending) return;
        if (!form.checkValidity()) {
          form.reportValidity();
          return;
        }
        isSending = true;
        if (subBtn) {
          subBtn.disabled = true;
          subBtn.textContent = "Sending...";
        }
        showStatus("Sending your message...", "#f1f5f9", "#334155", "#cbd5e1");

        const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
        const timer = controller
          ? setTimeout(function () {
              controller.abort();
            }, 12000)
          : null;

        fetch("https://formsubmit.co/ajax/" + encodeURIComponent(CONTACT_EMAIL), {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json"
          },
          body: JSON.stringify({
            Name: inputs[0] ? inputs[0].value.trim() : "",
            Email_or_Phone: inputs[1] ? inputs[1].value.trim() : "",
            Message: inputs[2] ? inputs[2].value.trim() : "",
            _subject: "New Inquiry - Kavachh Foundation",
            _captcha: "false"
          }),
          signal: controller ? controller.signal : undefined
        })
          .then(function (res) {
            return res
              .json()
              .catch(function () {
                return {};
              })
              .then(function (data) {
                return { ok: res.ok, data: data };
              });
          })
          .then(function (result) {
            const ok =
              result.ok &&
              (result.data.success === true || result.data.success === "true");
            if (ok) {
              showStatus(
                "Message sent! We have received your inquiry on " + CONTACT_EMAIL + ".",
                "#dcfce7",
                "#166534",
                "#86efac"
              );
              form.reset();
            } else {
              showStatus(
                result.data.message ||
                  "Email could not be sent yet. Please check activation email in " +
                    CONTACT_EMAIL +
                    " or use WhatsApp below.",
                "#fef3c7",
                "#92400e",
                "#fcd34d"
              );
            }
          })
          .catch(function () {
            showStatus(
              "Email service did not respond (network/timeout). Please click 'Send via WhatsApp' below.",
              "#fee2e2",
              "#991b1b",
              "#fca5a5"
            );
          })
          .finally(function () {
            if (timer) clearTimeout(timer);
            isSending = false;
            if (subBtn) {
              subBtn.disabled = false;
              subBtn.textContent = defaultBtnLabel;
            }
          });
      }

      if (subBtn) {
        subBtn.addEventListener(
          "click",
          function (e) {
            e.preventDefault();
            e.stopPropagation();
            sendViaEmail();
          },
          true
        );
      }

      form.addEventListener(
        "submit",
        function (e) {
          e.preventDefault();
          e.stopPropagation();
          sendViaEmail();
        },
        true
      );

      const waBtn = document.createElement("button");
      waBtn.type = "button";
      waBtn.textContent = "Send via WhatsApp";
      waBtn.style.cssText =
        "width:100%;margin-top:12px;padding:12px 16px;border-radius:12px;font-weight:600;color:#fff;background:#16a34a;border:none;cursor:pointer;";
      waBtn.onclick = function () {
        const name = inputs[0] ? inputs[0].value.trim() : "";
        const contact = inputs[1] ? inputs[1].value.trim() : "";
        const message = inputs[2] ? inputs[2].value.trim() : "";
        if (!name || !message) {
          alert("Please fill your Name and Message first.");
          return;
        }
        const text =
          "Hello Kavachh Foundation,\nName: " +
          name +
          "\nContact: " +
          contact +
          "\nMessage: " +
          message;
        window.open(
          "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(text),
          "_blank",
          "noopener,noreferrer"
        );
      };
      form.appendChild(waBtn);
    }

    // 4. Update 7-Member Leadership Team
    const members = [
      {
        name: "Prakhar Bhatnagar",
        role: "Founder & Managing Trustee",
        initials: "PB",
        img: "prakhar.jpg",
        bio: "Leading the strategic vision, trust governance, and community partnerships of Kavachh Foundation."
      },
      {
        name: "Ayush Pandey",
        role: "Co-Founder & President",
        initials: "AP",
        img: "ayush.jpg",
        bio: "Overseeing curriculum design, Pathshala session facilitation, and youth mentorship cohorts."
      },
      {
        name: "Nishi Bhatnagar",
        role: "Core Member & Trustee",
        initials: "NB",
        img: "nishi.jpg",
        bio: "Supporting trust governance, community outreach, and grassroots initiative coordination."
      },
      {
        name: "Dr. Anirudh Narayan",
        role: "Health & Wellness Advisor",
        initials: "AN",
        img: "anirudh.jpg",
        bio: "Guiding preventive health camps, doctor consultations, and wellness awareness drives."
      },
      {
        name: "Abhinav Srivastava",
        role: "Psychologist & Mental Health Lead",
        initials: "AS",
        img: "abhinav.jpg",
        bio: "Leading mental health awareness, emotional well-being sessions, and safe-space support."
      },
      {
        name: "Anshika Singh",
        role: "Social Media Lead",
        initials: "AS",
        img: "anshika.jpg",
        bio: "Managing digital outreach, campaigns, storytelling, and social media presence."
      },
      {
        name: "Shivansh Singh",
        role: "Core Member",
        initials: "SS",
        img: "shivansh.jpg",
        bio: "Supporting field operations, volunteer coordination, and grassroots event execution."
      }
    ];

    const findLeaf = function (text) {
      return Array.from(document.querySelectorAll("h1, h2, h3, h4, h5, p, div, span")).find(
        function (el) {
          return el.children.length === 0 && el.textContent.trim() === text;
        }
      );
    };

    const pEl = findLeaf("Prakhar Bhatnagar");
    const aEl = findLeaf("Ayush Pandey");

    if (pEl && aEl) {
      let grid = pEl.parentElement;
      while (grid && !grid.contains(aEl)) {
        grid = grid.parentElement;
      }
      if (grid && grid !== document.body && grid !== document.documentElement) {
        grid.style.cssText =
          "display:flex;flex-wrap:wrap;justify-content:center;gap:24px;margin-top:40px;";
        grid.innerHTML = members
          .map(function (m) {
            return (
              '<div style="flex:1 1 240px;max-width:290px;background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:24px;text-align:center;box-shadow:0 1px 3px rgba(15,23,42,0.06);">' +
              '<div style="width:88px;height:88px;margin:0 auto 16px;border-radius:9999px;overflow:hidden;background:#0f766e;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:22px;">' +
              '<img src="' +
              m.img +
              '" alt="' +
              m.name +
              '" style="width:100%;height:100%;object-fit:cover;object-position:top;display:block;" onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'flex\';">' +
              '<span style="display:none;width:100%;height:100%;align-items:center;justify-content:center;">' +
              m.initials +
              "</span></div>" +
              '<h3 style="font-size:18px;font-weight:700;color:#0f2937;margin:0 0 4px;">' +
              m.name +
              "</h3>" +
              '<p style="font-size:13px;font-weight:600;color:#0f766e;margin:0 0 10px;">' +
              m.role +
              "</p>" +
              '<p style="font-size:13px;line-height:1.55;color:#475569;margin:0;">' +
              m.bio +
              "</p></div>"
            );
          })
          .join("");
      }
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", applyUpdates);
  } else {
    applyUpdates();
  }
})();
