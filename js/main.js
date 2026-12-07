/* ==========================================================
   Oral Premium – Clínica Odontológica
   Scripts: WhatsApp, menu, animações, carrossel e formulário
   ========================================================== */
(function(){
  // WhatsApp: normaliza o número e adiciona o 55 sem duplicar
  var raw = "79991933545";
  var digits = raw.replace(/\D/g, "");
  if (!(digits.indexOf("55") === 0 && digits.length >= 12)) digits = "55" + digits;
  var base = "https://wa.me/" + digits;
  var msgs = {
    geral: "Olá! Vim pelo site da Oral Premium e gostaria de agendar uma avaliação.",
    implante: "Olá! Vim pelo site da Oral Premium e gostaria de saber mais sobre implantes dentários.",
    clareamento: "Olá! Vim pelo site da Oral Premium e gostaria de saber mais sobre clareamento dental.",
    cirurgia: "Olá! Vim pelo site da Oral Premium e gostaria de saber mais sobre cirurgias odontológicas.",
    duvida: "Olá! Vim pelo site da Oral Premium e tenho uma dúvida sobre os tratamentos.",
    urgencia: "Olá! Vim pelo site da Oral Premium e preciso de um atendimento de urgência.",
    sabado: "Olá! Vim pelo site da Oral Premium e gostaria de agendar uma avaliação. Vocês têm horário disponível no sábado?"
  };

  // Carrossel de novidades
  (function(){
    var car = document.querySelector(".carousel"); if (!car) return;
    var slides = car.querySelectorAll(".slide"), dotsBox = car.querySelector(".dots"), counter = car.querySelector(".counter b");
    var DUR = 6000, i = 0, timer = null, paused = false;
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    car.style.setProperty("--dur", DUR + "ms");
    var dots = Array.prototype.map.call(slides, function(s, n){
      var b = document.createElement("button");
      b.type = "button"; b.className = "dot"; b.setAttribute("aria-label", "Ir para o slide " + (n + 1));
      b.addEventListener("click", function(){ go(n, true); });
      dotsBox.appendChild(b); return b;
    });
    function go(n, user){
      slides[i].classList.remove("is-active"); slides[i].setAttribute("aria-hidden", "true");
      dots[i].removeAttribute("aria-current");
      i = (n + slides.length) % slides.length;
      var s = slides[i], img = s.querySelector("img");
      if (img.loading === "lazy") img.loading = "eager";
      s.classList.add("is-active"); s.removeAttribute("aria-hidden");
      void dots[i].offsetWidth; dots[i].setAttribute("aria-current", "true");
      counter.textContent = String(i + 1).padStart(2, "0");
      // pré-carrega o próximo
      var nx = slides[(i + 1) % slides.length].querySelector("img"); if (nx.loading === "lazy") nx.loading = "eager";
      restart();
    }
    function restart(){ clearTimeout(timer); if (!paused && !reduce) timer = setTimeout(function(){ go(i + 1); }, DUR); }
    function pause(p){ paused = p; car.classList.toggle("paused", p); if (p) clearTimeout(timer); else restart(); }
    // reinicia a barra quando volta da pausa
    // pausa ao passar o mouse (só em telas com mouse) ou ao navegar pelo teclado
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      car.addEventListener("mouseenter", function(){ pause(true); });
      car.addEventListener("mouseleave", function(){ pause(false); go(i); });
    }
    car.addEventListener("focusin", function(e){ if (e.target.matches(":focus-visible")) pause(true); });
    car.addEventListener("focusout", function(e){ if (!car.contains(e.relatedTarget)) { pause(false); go(i); } });
    car.querySelector(".prev").addEventListener("click", function(){ go(i - 1, true); });
    car.querySelector(".next").addEventListener("click", function(){ go(i + 1, true); });
    car.addEventListener("keydown", function(e){
      if (e.key === "ArrowLeft") go(i - 1, true);
      if (e.key === "ArrowRight") go(i + 1, true);
    });
    // swipe no celular
    var x0 = null;
    car.addEventListener("touchstart", function(e){ x0 = e.touches[0].clientX; }, {passive:true});
    car.addEventListener("touchend", function(e){
      if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 45) go(i + (dx < 0 ? 1 : -1), true);
    });
    document.addEventListener("visibilitychange", function(){ if (document.hidden) clearTimeout(timer); else restart(); });
    slides.forEach(function(s, n){ if (n) s.setAttribute("aria-hidden", "true"); });
    go(0);
  })();
  document.querySelectorAll("a.wa").forEach(function(a){
    a.href = base + "?text=" + encodeURIComponent(a.dataset.text || msgs[a.dataset.msg] || msgs.geral);
  });

  // Header ao rolar
  var header = document.getElementById("topo");
  var onScroll = function(){ header.classList.toggle("scrolled", window.scrollY > 20); };
  window.addEventListener("scroll", onScroll, {passive:true}); onScroll();

  // Menu mobile
  var burger = document.querySelector(".burger"), mm = document.getElementById("menu-mobile");
  function setMenu(open){
    burger.setAttribute("aria-expanded", open); mm.classList.toggle("open", open);
    mm.setAttribute("aria-hidden", !open); document.body.style.overflow = open ? "hidden" : "";
    burger.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
  }
  burger.addEventListener("click", function(){ setMenu(burger.getAttribute("aria-expanded") !== "true"); });
  mm.querySelectorAll("a").forEach(function(a){ a.addEventListener("click", function(){ setMenu(false); }); });
  document.addEventListener("keydown", function(e){ if (e.key === "Escape") setMenu(false); });

  // Animações de entrada
  var els = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(en){ if (en.isIntersecting){ en.target.classList.add("in"); io.unobserve(en.target); } });
    }, {threshold:.12, rootMargin:"0px 0px -40px 0px"});
    els.forEach(function(el){ io.observe(el); });
  } else { els.forEach(function(el){ el.classList.add("in"); }); }

  // ===== Formulário de orçamento =====
  // E-MAIL QUE RECEBE AS SOLICITAÇÕES: preencha com o e-mail da clínica.
  var EMAIL_CLINICA = "willamispereira35@gmail.com"; // provisório: trocar pelo e-mail da clínica
  (function(){
    var dlg = document.getElementById("orcamento"), form = document.getElementById("quote-form");
    var wrap = dlg.querySelector(".quote-form-wrap"), done = dlg.querySelector(".quote-done");
    var lastTrigger = null;
    function open(e){
      lastTrigger = e && e.currentTarget;
      if (typeof setMenu === "function") setMenu(false);
      wrap.hidden = false; done.hidden = true;
      if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
      document.body.classList.add("modal-open");
      setTimeout(function(){ form.nome.focus(); }, 60);
    }
    function close(){ if (dlg.open) dlg.close(); }
    dlg.addEventListener("close", function(){ document.body.classList.remove("modal-open"); if (lastTrigger) lastTrigger.focus(); });
    document.querySelectorAll(".open-quote").forEach(function(b){ b.addEventListener("click", open); });
    dlg.querySelector(".quote-close").addEventListener("click", close);
    dlg.querySelector(".quote-close-2").addEventListener("click", close);
    dlg.addEventListener("click", function(e){ if (e.target === dlg) close(); }); // clique fora fecha

    function setErr(el, bad){ el.closest(".f").classList.toggle("invalid", bad); el.setAttribute("aria-invalid", bad); }
    function validate(){
      var ok = true, first = null;
      function check(el, bad){ setErr(el, bad); if (bad){ ok = false; first = first || el; } }
      check(form.nome, form.nome.value.trim().length < 3);
      check(form.telefone, form.telefone.value.replace(/\D/g, "").length < 10);
      check(form.email, form.email.value.trim() !== "" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.value.trim()));
      check(form.tratamento, !form.tratamento.value);
      var c = form.consentimento.checked;
      dlg.querySelector(".f-err-check").classList.toggle("show", !c);
      if (!c){ ok = false; first = first || form.consentimento; }
      if (first) first.focus();
      return ok;
    }
    ["input", "change"].forEach(function(ev){
      form.addEventListener(ev, function(e){ var f = e.target.closest(".f"); if (f && f.classList.contains("invalid")) validate(); });
    });
    // máscara simples de telefone
    form.telefone.addEventListener("input", function(){
      var d = this.value.replace(/\D/g, "").slice(0, 11), o = d;
      if (d.length > 2) o = "(" + d.slice(0, 2) + ") " + d.slice(2);
      if (d.length > 7) o = "(" + d.slice(0, 2) + ") " + d.slice(2, d.length - 4) + "-" + d.slice(-4);
      this.value = o;
    });
    function texto(){
      var v = function(n){ return form[n].value.trim(); };
      return "Nome: " + v("nome") +
        "\nTelefone/WhatsApp: " + v("telefone") +
        (v("email") ? "\nE-mail: " + v("email") : "") +
        "\nTratamento de interesse: " + v("tratamento") +
        "\nMelhor período para contato: " + v("periodo") +
        (v("mensagem") ? "\n\nSobre o caso:\n" + v("mensagem") : "");
    }
    function viaWhats(){
      if (!done.hidden) { window.open(base + "?text=" + encodeURIComponent(msgs.geral), "_blank", "noopener"); return; }
      if (!validate()) return;
      var msg = "Olá! Vim pelo site da Oral Premium e gostaria de solicitar um orçamento.\n\n" + texto();
      window.open(base + "?text=" + encodeURIComponent(msg), "_blank", "noopener");
    }
    // Envio direto por e-mail via FormSubmit (formsubmit.co) — sem servidor próprio.
    // Na 1ª solicitação, o FormSubmit manda um e-mail de ATIVAÇÃO para EMAIL_CLINICA;
    // depois de clicar em "Activate Form", as próximas chegam normalmente.
    var errBox = form.querySelector(".quote-error"), submitBtn = form.querySelector(".quote-submit"), label = submitBtn.querySelector(".submit-label");
    function showError(msg){
      errBox.innerHTML = msg + ' <button type="button" class="link-btn">Enviar pelo WhatsApp</button>';
      errBox.querySelector("button").addEventListener("click", viaWhats);
      errBox.hidden = false;
    }
    form.addEventListener("submit", function(e){
      e.preventDefault();
      errBox.hidden = true;
      if (!validate()) return;
      if (form._honey.value) return; // robô de spam
      if (!EMAIL_CLINICA){ viaWhats(); return; } // sem e-mail configurado, envia pelo WhatsApp
      var v = function(n){ return form[n].value.trim(); };
      var dados = {
        "Nome": v("nome"),
        "Telefone / WhatsApp": v("telefone"),
        "E-mail": v("email") || "não informado",
        "Tratamento de interesse": v("tratamento"),
        "Melhor período para contato": v("periodo"),
        "Sobre o caso": v("mensagem") || "não informado",
        "Autorizou contato": "Sim",
        _subject: "Solicitação de orçamento – " + v("tratamento") + " – " + v("nome"),
        _template: "table",
        _captcha: "false"
      };
      if (v("email")) dados._replyto = v("email");
      submitBtn.disabled = true; label.textContent = "Enviando…";
      fetch("https://formsubmit.co/ajax/" + encodeURIComponent(EMAIL_CLINICA), {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify(dados)
      })
      .then(function(r){ return r.json().catch(function(){ return {}; }); })
      .then(function(res){
        if (String(res.success) === "true") {
          form.reset(); wrap.hidden = true; done.hidden = false;
        } else {
          showError("Não foi possível enviar agora" + (res.message ? " (" + res.message + ")" : "") + ".");
        }
      })
      .catch(function(){ showError("Falha de conexão ao enviar."); })
      .then(function(){ submitBtn.disabled = false; label.textContent = "Enviar solicitação"; });
    });
    document.getElementById("quote-wa").addEventListener("click", viaWhats);
    document.getElementById("quote-wa-2").addEventListener("click", viaWhats);
  })();

  document.getElementById("ano").textContent = new Date().getFullYear();
})();
