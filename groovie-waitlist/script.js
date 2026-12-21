(function () {
  const cfg = window.GROOVIE_CONFIG || {};
  const configured = Boolean(cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY);

  const form = document.getElementById("waitlist-form");
  const nameEl = document.getElementById("name");
  const emailEl = document.getElementById("email");
  const btn = document.getElementById("submit-btn");
  const msg = document.getElementById("form-msg");
  document.getElementById("year").textContent = new Date().getFullYear();

  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function show(text, kind) {
    msg.textContent = text;
    msg.className = "msg " + (kind || "");
  }

  function getUtm() {
    const p = new URLSearchParams(location.search);
    return p.get("utm_source") || p.get("ref") || null;
  }

  async function save(entry) {
    if (!configured) {
      // Modo demonstração: sem Supabase configurado, guarda só neste navegador.
      const list = JSON.parse(localStorage.getItem("groovie_waitlist") || "[]");
      if (list.some((e) => e.email === entry.email)) return "duplicate";
      list.push({ ...entry, created_at: new Date().toISOString() });
      localStorage.setItem("groovie_waitlist", JSON.stringify(list));
      console.warn("[Groovie] Supabase não configurado: inscrição salva só no localStorage.");
      return "ok";
    }

    const res = await fetch(cfg.SUPABASE_URL.replace(/\/$/, "") + "/rest/v1/waitlist", {
      method: "POST",
      headers: {
        apikey: cfg.SUPABASE_ANON_KEY,
        Authorization: "Bearer " + cfg.SUPABASE_ANON_KEY,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify(entry),
    });
    if (res.ok) return "ok";
    if (res.status === 409) return "duplicate";
    throw new Error("HTTP " + res.status);
  }

  // "Quero esse" nos cartões: marca o sabor no formulário e volta pra ele
  document.querySelectorAll(".pick").forEach((btn) => {
    btn.addEventListener("click", () => {
      const radio = form.querySelector(`input[name="flavor"][value="${btn.dataset.flavor}"]`);
      if (radio && !radio.disabled) radio.checked = true;
      document.getElementById("lista").scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      if (!nameEl.disabled) setTimeout(() => (nameEl.value ? emailEl : nameEl).focus({ preventScroll: true }), 350);
    });
  });

  // Vindo da página da turma (index.html#sabor-acai): marca o sabor e mostra o formulário.
  const pedido = location.hash.match(/^#sabor-([a-z-]+)$/);
  if (pedido) {
    const radio = form.querySelector('input[name="flavor"][value="' + pedido[1] + '"]');
    if (radio) {
      radio.checked = true;
      requestAnimationFrame(() => document.getElementById("lista").scrollIntoView({ block: "start" }));
    }
  }

  form.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    if (form.website.value) return; // robô preencheu o campo escondido

    const name = nameEl.value.trim();
    const email = emailEl.value.trim().toLowerCase();

    nameEl.setAttribute("aria-invalid", String(!name));
    emailEl.setAttribute("aria-invalid", String(!EMAIL_RE.test(email)));
    if (!name) { show("Conta pra gente seu nome 🙂", "err"); nameEl.focus(); return; }
    if (!EMAIL_RE.test(email)) { show("Esse e-mail parece incompleto.", "err"); emailEl.focus(); return; }

    btn.disabled = true;
    btn.textContent = "Enviando…";
    show("");

    try {
      const flavorEl = form.querySelector('input[name="flavor"]:checked');
      const result = await save({ name, email, flavor: flavorEl ? flavorEl.value : null, source: getUtm() });
      const first = name.split(" ")[0];
      if (result === "duplicate") {
        show(`${first}, você já tem acesso antecipado! A gente te avisa. 🧡`, "ok");
      } else {
        show(`Boa, ${first}! Seu acesso antecipado está garantido. Fica de olho no seu e-mail. 🍓`, "ok");
      }
      form.classList.add("done");
      document.dispatchEvent(new CustomEvent("groovie:inscrito"));
      form.querySelectorAll("input").forEach((el) => (el.disabled = true));
      btn.textContent = "Acesso antecipado garantido ✓";
    } catch (err) {
      console.error(err);
      show("Ops, não deu certo agora. Tenta de novo em instantes?", "err");
      btn.disabled = false;
      btn.textContent = "Quero acesso antecipado";
    }
  });
})();
