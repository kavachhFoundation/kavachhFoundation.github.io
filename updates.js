(function () {
  function applyUpdates() {
    // 1. Hide Upload/Edit buttons & remove logo white box/border
    const style = document.createElement("style");
    style.textContent = `
      .brand-logo-slot, .brand-logo-img {
        background: transparent !important;
        border: none !important;
        box-shadow: none !important;
        padding: 0 !important;
      }
    `;
    document.head.appendChild(style);

    document.querySelectorAll("button").forEach(function (btn) {
      if (/Upload Exact Logo|Edit Gallery/i.test(btn.textContent)) {
        btn.style.display = "none";
      }
    });

    document.querySelectorAll('img[alt*="Kavachh"], img.brand-logo-img').forEach(function (img) {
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
    const volunteerLink = "https://forms.gle/DLQQJsb5ijQW7Uej9";
    document.querySelectorAll("a, button").forEach(function (el) {
      if (/Volunteer Registration Form|Join as a Volunteer/i.test(el.textContent)) {
        const cleanEl = el.cloneNode(true);
        el.replaceWith(cleanEl);
        if (cleanEl.tagName === "A") {
          cleanEl.href = volunteerLink;
          cleanEl.target = "_blank";
          cleanEl.rel = "noopener noreferrer";
        } else {
          cleanEl.onclick = function () {
            window.open(volunteerLink, "_blank", "noopener,noreferrer");
          };
        }
      }
    });

    // 3. Contact Form (Gmail via FormSubmit + WhatsApp)
    const oldForm = document.querySelector("form");
    if (oldForm) {
      const form = oldForm.cloneNode(true);
      oldForm.replaceWith(form);

      // Strip old inline onsubmit / novalidate so fake popup doesn't block FormSubmit
      form.removeAttribute("onsubmit");
      form.removeAttribute("novalidate");
      form.onsubmit = null;

      form.querySelectorAll("button").forEach(function (b) {
        if (/Send via WhatsApp/i.test(b.textContent)) b.remove();
      });
      form.querySelectorAll('input[name="_subject"], input[name="_captcha"]').forEach(function (el) {
        el.remove();
      });

      form.action = "https://formsubmit.co/prakharpb9120@gmail.com";
      form.method = "POST";

      const subjectInput = document.createElement("input");
      subjectInput.type = "hidden";
      subjectInput.name = "_subject";
      subjectInput.value = "New Inquiry - Kavachh Foundation";
      form.appendChild(subjectInput);

      const captchaInput = document.createElement("input");
      captchaInput.type = "hidden";
      captchaInput.name = "_captcha";
      captchaInput.value = "false";
      form.appendChild(captchaInput);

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

      // Bypass any old JS click/submit listeners and post directly to FormSubmit
      const oldSubBtn = form.querySelector("button");
      if (oldSubBtn) {
        const subBtn = oldSubBtn.cloneNode(true);
        subBtn.removeAttribute("onclick");
        subBtn.onclick = null;
        subBtn.type = "submit";
        oldSubBtn.replaceWith(subBtn);

        subBtn.addEventListener("click", function (e) {
          e.preventDefault();
          e.stopPropagation();
          if (form.checkValidity()) {
            HTMLFormElement.prototype.submit.call(form);
          } else {
            form.reportValidity();
          }
        }, true);
      }

      form.addEventListener("submit", function (e) {
        e.preventDefault();
        e.stopPropagation();
        if (form.checkValidity()) {
          HTMLFormElement.prototype.submit.call(form);
        } else {
          form.reportValidity();
        }
      }, true);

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
          "https://wa.me/916386134388?text=" + encodeURIComponent(text),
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
