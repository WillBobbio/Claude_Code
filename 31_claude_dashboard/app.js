/* Dashboard E-commerce — renderizacao.
 *
 * Dados: window.DASHBOARD_DATA (gerado por build_data.py)
 * Icones: window.ICONS (solar bold-duotone, inline para funcionar offline)
 *
 * Graficos sao SVG inline gerado aqui — sem biblioteca, coerente com um
 * projeto sem bundler e sem rede.
 */
(function () {
  "use strict";

  var D = window.DASHBOARD_DATA;
  var ICONS = window.ICONS || {};

  /* ---------------------------------------------------------------- paleta
   * Validada com scripts/validate_palette.js da skill dataviz contra a
   * superficie #0a0a0a (bg-neutral-950), modo escuro.
   *
   *   categorica  4 slots, ordem fixa, nunca ciclada .... ALL CHECKS PASS
   *   status      good/warning/critical ................. PASS (CVD 7,9 =>
   *               exige codificacao secundaria, por isso todo status leva
   *               icone + rotulo, nunca cor sozinha)
   *   sequencial  rampa de um so tom, L monotonica crescente
   */
  var C = {
    cat: ["#0891b2", "#d97706", "#7c3aed", "#059669"],
    good: "#059669",
    warn: "#d97706",
    crit: "#e11d48",
    neutro: "#52525b",
    seq: ["#164e63", "#0e7490", "#0891b2", "#06b6d4", "#22d3ee"],
    grid: "rgba(255,255,255,.08)",
    eixo: "rgba(255,255,255,.22)",
    tinta: "#e5e5e5",
    tintaFraca: "#a3a3a3"
  };

  /* ----------------------------------------------------------- formatadores */
  function n(v, casas) {
    return (v == null || isNaN(v)) ? "—" : v.toLocaleString("pt-BR", {
      minimumFractionDigits: casas == null ? 0 : casas,
      maximumFractionDigits: casas == null ? 0 : casas
    });
  }
  function usd(v, casas) { return "US$ " + n(v, casas == null ? 2 : casas); }
  function compacto(v) {
    var a = Math.abs(v);
    if (a >= 1e6) return (v < 0 ? "-" : "") + n(a / 1e6, 2) + " M";
    if (a >= 1e3) return (v < 0 ? "-" : "") + n(a / 1e3, 0) + " k";
    return n(v, 0);
  }
  function usdC(v) { return "US$ " + compacto(v); }
  function pc(v, casas) { return n(v, casas == null ? 2 : casas) + "%"; }
  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  var MES = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
  function rotuloMes(ym) { return MES[+ym.slice(5, 7) - 1] + "/" + ym.slice(2, 4); }

  /* --------------------------------------------------------------- markup */
  function icone(nome, cls) {
    var body = ICONS[nome];
    if (!body) return "";
    return '<svg viewBox="0 0 24 24" class="' + (cls || "h-4.5 w-4.5") +
      '" aria-hidden="true">' + body + "</svg>";
  }

  var BORDA = 'position: relative; --border-gradient: linear-gradient(135deg, ' +
    'rgba(255, 255, 255, 0.1), rgba(255, 255, 255, 0)); --border-radius-before: 24px';

  /* Card de vidro — o padrao do design system. */
  function card(o) {
    var destaque = o.destaque
      ? ' ring-1 ring-amber-500/40'
      : '';
    return '<section class="' + (o.span || "md:col-span-8 lg:col-span-12") +
      ' rounded-3xl bg-gradient-to-br from-white/10 to-white/0 backdrop-blur-lg' +
      ' shadow-lg p-5 sm:p-6 flex flex-col' + destaque + '" style="' + BORDA + '">' +
      '<div class="flex items-start justify-between gap-3">' +
        '<div class="min-w-0">' +
          '<div class="flex items-center gap-2.5">' +
            '<span class="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-white/15 border border-white/30 text-white">' +
              icone(o.icone, "h-4.5 w-4.5") + '</span>' +
            '<p class="text-xs font-medium uppercase tracking-[0.14em] ' +
              (o.destaque ? "text-amber-300" : "text-neutral-400") + '">' + esc(o.eyebrow || "") + '</p>' +
          '</div>' +
          '<h3 class="mt-3 text-[19px] font-semibold tracking-tight">' + esc(o.titulo) + '</h3>' +
          (o.sub ? '<p class="mt-1 text-[13px] leading-relaxed text-neutral-400">' + o.sub + '</p>' : '') +
        '</div>' +
        (o.badge || '') +
      '</div>' +
      '<div class="mt-5 grow">' + o.corpo + '</div>' +
      (o.nota ? '<p class="mt-4 border-t border-white/10 pt-3 text-[13px] leading-relaxed text-neutral-400">' + o.nota + '</p>' : '') +
      '</section>';
  }

  /* Card de KPI — cor solida de marca, como as "accent cards" da referencia. */
  function kpi(o) {
    return '<section class="' + (o.span || "md:col-span-4 lg:col-span-3") +
      ' rounded-3xl ' + o.bg + ' border border-white/15 shadow-lg ' + o.sombra +
      ' p-5 sm:p-6 flex flex-col justify-between min-h-[148px]">' +
      '<span class="inline-flex h-9 w-9 items-center justify-center rounded-2xl bg-white/15 border border-white/30 text-white">' +
        icone(o.icone, "h-4.5 w-4.5") + '</span>' +
      '<div class="mt-5">' +
        '<p class="text-xs font-medium uppercase tracking-[0.14em] ' + o.suave + '">' + esc(o.eyebrow) + '</p>' +
        '<p class="mt-1.5 text-[26px] font-semibold tracking-tight tnum">' + o.valor + '</p>' +
        (o.sub ? '<p class="mt-1 text-[13px] ' + o.suave + ' tnum">' + o.sub + '</p>' : '') +
      '</div></section>';
  }

  /* ------------------------------------------------------------ SVG basico */
  function svg(w, h, inner, extra) {
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" class="w-full h-auto" ' +
      'role="img" ' + (extra || "") + '>' + inner + "</svg>";
  }
  function txt(x, y, s, o) {
    o = o || {};
    return '<text x="' + x + '" y="' + y + '" fill="' + (o.cor || C.tintaFraca) +
      '" font-size="' + (o.tam || 11) + '" text-anchor="' + (o.anc || "start") +
      '"' + (o.peso ? ' font-weight="' + o.peso + '"' : "") +
      ' class="tnum">' + esc(s) + "</text>";
  }
  function linha(x1, y1, x2, y2, cor, larg, tracejado) {
    return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 +
      '" stroke="' + cor + '" stroke-width="' + (larg || 1) + '"' +
      (tracejado ? ' stroke-dasharray="3 3"' : "") + " />";
  }
  /* Barra com as pontas de dado arredondadas (4px), ancorada na base. */
  function barraV(x, y, w, h, cor, r, tip) {
    if (h <= 0.5) h = 0.5;
    r = Math.min(r == null ? 4 : r, w / 2, h);
    var d = "M" + x + "," + (y + h) + "V" + (y + r) +
      "a" + r + "," + r + " 0 0 1 " + r + ",-" + r +
      "h" + (w - 2 * r) +
      "a" + r + "," + r + " 0 0 1 " + r + "," + r +
      "V" + (y + h) + "Z";
    return '<path d="' + d + '" fill="' + cor + '"' + (tip ? ' data-tip="' + esc(tip) + '"' : "") + " />";
  }
  function barraH(x, y, w, h, cor, r, tip) {
    if (w <= 0.5) w = 0.5;
    r = Math.min(r == null ? 4 : r, h / 2, w);
    var d = "M" + x + "," + y + "h" + (w - r) +
      "a" + r + "," + r + " 0 0 1 " + r + "," + r +
      "v" + (h - 2 * r) +
      "a" + r + "," + r + " 0 0 1 -" + r + "," + r +
      "H" + x + "Z";
    return '<path d="' + d + '" fill="' + cor + '"' + (tip ? ' data-tip="' + esc(tip) + '"' : "") + " />";
  }
  function legenda(itens) {
    return '<div class="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5">' +
      itens.map(function (i) {
        return '<span class="inline-flex items-center gap-2 text-[12px] text-neutral-400">' +
          '<span class="inline-block h-2.5 w-2.5 rounded-full" style="background:' + i.cor + '"></span>' +
          esc(i.rotulo) + "</span>";
      }).join("") + "</div>";
  }
  function escalaSeq(t) {  /* t em [0,1] -> passo da rampa sequencial */
    var i = Math.round(t * (C.seq.length - 1));
    return C.seq[Math.max(0, Math.min(C.seq.length - 1, i))];
  }

  /* ------------------------------------------------------------- graficos */

  /* Em telas estreitas, rolar em vez de encolher: um SVG com w-full
   * diminuiria a fonte dos eixos junto com o container. */
  function rolavel(html, minPx) {
    return '<div class="-mx-1 overflow-x-auto thin-scroll"><div class="px-1" style="min-width:' +
      minPx + 'px">' + html + "</div></div>";
  }

  /* Linha com area, uma ou duas series, crosshair por indice. */
  function grafLinha(o) {
    var W = 720, H = 250, L = 52, R = 12, T = 14, B = 26;
    var pw = W - L - R, ph = H - T - B;
    var series = o.series, pts = series[0].vals.length;
    var todos = series.reduce(function (a, s) { return a.concat(s.vals); }, []);
    var max = o.maxY != null ? o.maxY : Math.max.apply(null, todos) * 1.08, min = 0;
    var X = function (i) { return L + (pts === 1 ? pw / 2 : pw * i / (pts - 1)); };
    var Y = function (v) { return T + ph - (v - min) / (max - min) * ph; };
    var s = "";

    for (var g = 0; g <= 4; g++) {
      var vy = min + (max - min) * g / 4;
      s += linha(L, Y(vy), W - R, Y(vy), C.grid, 1);
      s += txt(L - 8, Y(vy) + 4, o.fmtY ? o.fmtY(vy) : compacto(vy), { anc: "end", tam: 10 });
    }

    series.forEach(function (se, si) {
      var d = se.vals.map(function (v, i) { return (i ? "L" : "M") + X(i).toFixed(1) + "," + Y(v).toFixed(1); }).join("");
      if (si === 0 && o.area) {
        s += '<path d="' + d + "L" + X(pts - 1) + "," + Y(min) + "L" + X(0) + "," + Y(min) + 'Z" fill="' + se.cor + '" opacity=".13" />';
      }
      s += '<path d="' + d + '" fill="none" stroke="' + se.cor + '" stroke-width="2" ' +
        'stroke-linejoin="round" stroke-linecap="round"' + (se.tracejado ? ' stroke-dasharray="5 4"' : "") + " />";
    });

    /* Faixas de captura maiores que a marca, uma por indice. */
    for (var i = 0; i < pts; i++) {
      var cx = X(i), meia = pw / Math.max(1, pts - 1) / 2;
      var tip = "<b>" + esc(o.rotulos[i]) + "</b>" + series.map(function (se) {
        return "<br>" + esc(se.nome) + ": " + (o.fmtTip ? o.fmtTip(se.vals[i]) : compacto(se.vals[i]));
      }).join("");
      s += '<rect x="' + (cx - meia) + '" y="' + T + '" width="' + (meia * 2) + '" height="' + ph +
        '" fill="transparent" data-tip="' + esc(tip) + '" data-cross="' + cx + '" />';
    }
    s += linha(L, T + ph, W - R, T + ph, C.eixo, 1);

    var passo = Math.ceil(pts / 8);
    for (var k = 0; k < pts; k += passo) {
      s += txt(X(k), H - 8, o.rotulosX ? o.rotulosX[k] : o.rotulos[k], { anc: "middle", tam: 10 });
    }
    return rolavel(svg(W, H, s, 'aria-label="' + esc(o.alt || "") + '"'), 560);
  }

  /* Barras verticais. */
  function grafBarrasV(o) {
    var W = o.W || 420, H = o.H || 220, L = o.L == null ? 42 : o.L, R = 10, T = 12, B = 30;
    var pw = W - L - R, ph = H - T - B, k = o.itens.length;
    var max = Math.max.apply(null, o.itens.map(function (d) { return d.v; })) * 1.1;
    var bw = Math.max(3, pw / k - 2);          /* 2px de respiro entre barras */
    var s = "";
    for (var g = 0; g <= 3; g++) {
      var vy = max * g / 3;
      s += linha(L, T + ph - vy / max * ph, W - R, T + ph - vy / max * ph, C.grid, 1);
      if (o.eixoY !== false) s += txt(L - 7, T + ph - vy / max * ph + 4, compacto(vy), { anc: "end", tam: 11 });
    }
    o.itens.forEach(function (d, i) {
      var h = d.v / max * ph, x = L + pw * i / k + 1, y = T + ph - h;
      s += barraV(x, y, bw, h, d.cor || C.cat[0], 4, d.tip);
      if (d.rot) s += txt(x + bw / 2, H - 10, d.rot, { anc: "middle", tam: 11, cor: d.rotCor || C.tintaFraca });
    });
    s += linha(L, T + ph, W - R, T + ph, C.eixo, 1);
    return svg(W, H, s, 'aria-label="' + esc(o.alt || "") + '"');
  }

  /* Barras horizontais em HTML, nao em SVG.
   * Estes cards costumam ocupar uma coluna estreita; num SVG o viewBox
   * encolhe junto e o texto cairia para ~7px reais. Em HTML a fonte nao
   * escala com o container. */
  function grafBarrasH(o) {
    var itens = o.itens;
    var max = Math.max.apply(null, itens.map(function (d) { return d.v; }));
    var wRot = (o.larguraRotulo || 38) + "%";
    return '<div class="flex flex-col gap-3" role="img" aria-label="' + esc(o.alt || "") + '">' +
      itens.map(function (d) {
        return '<div class="flex items-center gap-3"' +
            (d.tip ? ' data-tip="' + esc(d.tip) + '"' : "") + ">" +
          '<div class="shrink-0 min-w-0 text-right" style="width:' + wRot + '">' +
            '<p class="truncate text-[13px] leading-tight text-neutral-200">' + esc(d.rot) + "</p>" +
            (d.sub ? '<p class="truncate text-[11px] leading-tight text-neutral-500 tnum">' + esc(d.sub) + "</p>" : "") +
          "</div>" +
          '<div class="min-w-0 grow">' +
            '<div class="h-[14px] rounded-r-[4px]" style="width:' +
              Math.max(1.5, d.v / max * 100).toFixed(2) + "%;background:" + (d.cor || C.cat[0]) + '"></div>' +
          "</div>" +
          '<div class="w-[68px] shrink-0 text-right text-[12px] text-neutral-400 tnum">' + esc(d.val) + "</div>" +
        "</div>";
      }).join("") + "</div>";
  }

  /* Waterfall: totais ancorados na base, deltas flutuando. */
  function grafWaterfall(o) {
    var W = 560, H = 262, T = 26, B = 54, L = 6, R = 6;
    var ph = H - T - B, pw = W - L - R, k = o.itens.length;
    var bw = Math.min(70, pw / k - 14);
    var passo = pw / k;
    var max = Math.max.apply(null, o.itens.map(function (d) { return Math.abs(d.valor); }));
    var esc_ = ph / (max * 1.12);
    var barras = [], corrente = 0;

    /* Primeiro passo: geometria de cada barra e o nivel que ela deixa. */
    o.itens.forEach(function (d, i) {
      var x = L + passo * i + (passo - bw) / 2, y, h, cor;
      if (d.tipo === "total") {
        corrente = d.valor;
        h = Math.abs(d.valor) * esc_; y = T + ph - h;
        cor = i === 0 ? C.cat[0] : C.seq[3];
      } else {
        var base = corrente; corrente += d.valor;
        var alto = Math.max(base, corrente), baixo = Math.min(base, corrente);
        y = T + ph - alto * esc_;
        h = Math.max(5, (alto - baixo) * esc_);   /* piso visivel para deltas pequenos */
        cor = d.tipo === "neg" ? C.crit : C.good;
      }
      barras.push({ d: d, x: x, y: y, h: h, cor: cor, nivel: T + ph - corrente * esc_ });
    });

    /* Conectores primeiro, para ficarem atras das barras. */
    var s = "";
    barras.forEach(function (b, i) {
      if (i === barras.length - 1) return;
      s += linha(b.x + bw, b.nivel, barras[i + 1].x, b.nivel, "rgba(255,255,255,.28)", 1, true);
    });

    barras.forEach(function (b) {
      var d = b.d;
      s += barraV(b.x, b.y, bw, b.h, b.cor, 3, "<b>" + esc(d.rotulo) + "</b><br>" + usd(d.valor));
      s += txt(b.x + bw / 2, b.y - 7, compacto(d.valor), {
        anc: "middle", tam: 11, peso: 600,
        cor: d.tipo === "neg" ? "#fda4af" : (d.tipo === "total" ? C.tinta : "#6ee7b7")
      });
      /* Rotulo em ate duas linhas para caber sem colidir. */
      var partes = d.rotulo.split(" ");
      var l1 = partes.length > 1 ? partes[0] : d.rotulo;
      var l2 = partes.length > 1 ? partes.slice(1).join(" ") : "";
      s += txt(b.x + bw / 2, H - 26, l1, { anc: "middle", tam: 10.5 });
      if (l2) s += txt(b.x + bw / 2, H - 13, l2, { anc: "middle", tam: 10.5 });
    });
    s += linha(L, T + ph, W - R, T + ph, C.eixo, 1);
    return rolavel(svg(W, H, s, 'aria-label="' + esc(o.alt || "") + '"'), 480);
  }

  /* Heatmap ano x mes, rampa sequencial de um so tom. */
  function grafHeatmap(o) {
    var L = 40, T = 20, cw = 38, ch = 24, gap = 2;
    var W = L + 12 * cw, H = T + o.linhas.length * ch + 8;
    var todos = [];
    o.linhas.forEach(function (l) { l.valores.forEach(function (v) { if (v > 0) todos.push(v); }); });
    var min = Math.min.apply(null, todos), max = Math.max.apply(null, todos);
    var s = "";
    for (var m = 0; m < 12; m++) s += txt(L + cw * m + cw / 2, 13, MES[m], { anc: "middle", tam: 10 });
    o.linhas.forEach(function (l, r) {
      s += txt(L - 8, T + ch * r + 16, String(l.ano), { anc: "end", tam: 11, cor: C.tinta });
      l.valores.forEach(function (v, m) {
        if (!v) return;
        var t = (v - min) / (max - min);
        s += '<rect x="' + (L + cw * m) + '" y="' + (T + ch * r) + '" width="' + (cw - gap) +
          '" height="' + (ch - gap) + '" rx="4" fill="' + escalaSeq(t) + '" data-tip="' +
          esc("<b>" + MES[m] + " " + l.ano + "</b><br>GMV: " + usd(v)) + '" />';
      });
    });
    return rolavel(svg(W, H, s, 'aria-label="' + esc(o.alt || "") + '"'), 500);
  }

  /* Dispersao receita x devolucao, com linhas de mediana formando quadrantes. */
  function grafDispersao(o) {
    var W = 520, H = 300, L = 46, R = 14, T = 16, B = 40;
    var pw = W - L - R, ph = H - T - B;
    var xs = o.pts.map(function (p) { return p.x; }), ys = o.pts.map(function (p) { return p.y; });
    var xmax = Math.max.apply(null, xs) * 1.06;
    var ymax = Math.max.apply(null, ys) * 1.1;
    var X = function (v) { return L + v / xmax * pw; };
    var Y = function (v) { return T + ph - v / ymax * ph; };
    var s = "";
    for (var g = 0; g <= 4; g++) {
      var vy = ymax * g / 4;
      s += linha(L, Y(vy), W - R, Y(vy), C.grid, 1);
      s += txt(L - 7, Y(vy) + 4, n(vy, 0) + "%", { anc: "end", tam: 11.5 });
    }
    /* Ate 3/4: o tick final cairia fora do viewBox e seria cortado. */
    for (var gx = 1; gx <= 3; gx++) {
      var vx = xmax * gx / 4;
      s += txt(X(vx), H - 21, usdC(vx), { anc: "middle", tam: 11.5 });
    }
    s += linha(X(o.medX), T, X(o.medX), T + ph, C.eixo, 1, true);
    s += linha(L, Y(o.medY), W - R, Y(o.medY), C.eixo, 1, true);
    s += txt(W - R - 4, Y(o.medY) - 7, "mediana " + pc(o.medY, 0), { anc: "end", tam: 11, cor: C.tintaFraca });

    o.pts.forEach(function (p) {
      var risco = p.x >= o.medX && p.y >= o.medY;
      s += '<circle cx="' + X(p.x).toFixed(1) + '" cy="' + Y(p.y).toFixed(1) + '" r="' +
        (risco ? 6 : 4.5) + '" fill="' + (risco ? C.crit : C.cat[0]) +
        '" fill-opacity="' + (risco ? ".95" : ".6") + '" stroke="#0a0a0a" stroke-width="2" data-tip="' +
        esc("<b>" + p.nome + "</b><br>" + p.cat + "<br>Receita: " + usd(p.x) +
            "<br>Devolucao: " + pc(p.y, 1) + "<br>" + p.pedidos + " pedidos") + '" />';
    });
    s += linha(L, T + ph, W - R, T + ph, C.eixo, 1);
    s += txt(L + pw / 2, H - 5, "receita (nao cancelados)", { anc: "middle", tam: 11 });
    return rolavel(svg(W, H, s, 'aria-label="' + esc(o.alt || "") + '"'), 470);
  }

  /* Treemap squarified. */
  function grafTreemap(o) {
    var W = 500, H = 300;
    var itens = o.itens.slice().sort(function (a, b) { return b.v - a.v; });
    var total = itens.reduce(function (a, d) { return a + d.v; }, 0);
    var saida = [];
    var area = itens.map(function (d) { return d.v / total * W * H; });

    function pior(fila, l) {
      var s = fila.reduce(function (a, b) { return a + b; }, 0);
      var mx = Math.max.apply(null, fila), mn = Math.min.apply(null, fila);
      return Math.max(l * l * mx / (s * s), (s * s) / (l * l * mn));
    }
    function dispor(fila, idx0, x, y, w, h, horizontal) {
      var s = fila.reduce(function (a, b) { return a + b; }, 0);
      var esp = horizontal ? s / h : s / w;
      var off = 0;
      fila.forEach(function (a, i) {
        var lado = a / esp;
        saida.push(horizontal
          ? { d: itens[idx0 + i], x: x, y: y + off, w: esp, h: lado }
          : { d: itens[idx0 + i], x: x + off, y: y, w: lado, h: esp });
        off += lado;
      });
      return horizontal ? { x: x + esp, y: y, w: w - esp, h: h } : { x: x, y: y + esp, w: w, h: h - esp };
    }

    var rect = { x: 0, y: 0, w: W, h: H }, i = 0;
    while (i < area.length) {
      var horizontal = rect.w >= rect.h;
      var l = horizontal ? rect.h : rect.w;
      var fila = [area[i]], j = i + 1;
      while (j < area.length && pior(fila.concat([area[j]]), l) <= pior(fila, l)) {
        fila.push(area[j]); j++;
      }
      rect = dispor(fila, i, rect.x, rect.y, rect.w, rect.h, horizontal);
      i = j;
      if (rect.w <= 0.5 || rect.h <= 0.5) break;
    }

    var max = itens[0].v, s = "";
    saida.forEach(function (r) {
      var t = Math.pow(r.d.v / max, 0.45);
      s += '<rect x="' + (r.x + 1) + '" y="' + (r.y + 1) + '" width="' + Math.max(0, r.w - 2) +
        '" height="' + Math.max(0, r.h - 2) + '" rx="5" fill="' + escalaSeq(t) +
        '" data-tip="' + esc("<b>" + r.d.rot + "</b><br>" + usd(r.d.v) + "<br>" + r.d.extra) + '" />';
      /* Rotula sempre que couber, truncando ao tamanho real do bloco. */
      if (r.w > 50 && r.h > 26) {
        var cabe = Math.floor((r.w - 14) / 6.1);
        var nome = r.d.rot.length > cabe ? r.d.rot.slice(0, Math.max(3, cabe - 1)) + "…" : r.d.rot;
        s += txt(r.x + 7, r.y + 18, nome, { tam: 11.5, cor: "#ffffff", peso: 600 });
        if (r.h > 42) s += txt(r.x + 7, r.y + 33, usdC(r.d.v), { tam: 11, cor: "rgba(255,255,255,.82)" });
      }
    });
    return rolavel(svg(W, H, s, 'aria-label="' + esc(o.alt || "") + '"'), 450);
  }

  /* Barra empilhada horizontal (mix de status). */
  function grafEmpilhada(o) {
    var W = 640, H = 46, total = o.itens.reduce(function (a, d) { return a + d.v; }, 0);
    var x = 0, s = "";
    o.itens.forEach(function (d) {
      var w = d.v / total * W;
      s += '<rect x="' + (x + 1) + '" y="8" width="' + Math.max(0, w - 2) + '" height="26" rx="4" fill="' +
        d.cor + '" data-tip="' + esc("<b>" + d.rot + "</b><br>" + n(d.v) + " pedidos<br>" + pc(d.v / total * 100, 2)) + '" />';
      if (w > 62) s += txt(x + w / 2, 25, pc(d.v / total * 100, 1), { anc: "middle", tam: 11, cor: "#ffffff", peso: 600 });
      x += w;
    });
    return rolavel(svg(W, H, s, 'aria-label="' + esc(o.alt || "") + '"'), 460);
  }

  /* --------------------------------------------------------------- tabelas */
  function tabela(cabec, linhas, o) {
    o = o || {};
    return '<div class="-mx-1 overflow-x-auto thin-scroll">' +
      '<table class="w-full ' + (o.minW || "min-w-[300px]") + ' border-collapse text-[13px]">' +
      '<thead><tr class="border-b border-white/12">' +
      cabec.map(function (c) {
        return '<th class="px-2 py-2 text-' + (c.dir || "left") +
          ' text-[11px] font-medium uppercase tracking-[0.1em] text-neutral-400 whitespace-nowrap"' +
          (c.sort ? ' data-sort="' + c.sort + '" role="button" tabindex="0" class2="cursor-pointer"' : "") +
          ">" + esc(c.t) + "</th>";
      }).join("") + "</tr></thead><tbody>" +
      linhas.map(function (l) {
        return '<tr class="border-b border-white/[.06] last:border-0' +
          (o.hover ? " hover:bg-white/[.04]" : "") + '">' +
          l.map(function (c) {
            var cel = (c && c.html !== undefined) ? c : { html: c };
            return '<td class="px-2 py-2 ' + (cel.cls || "text-neutral-300") +
              ' ' + (cel.dir === "right" ? "text-right tnum" : (cel.dir === "center" ? "text-center tnum" : "")) +
              ' whitespace-nowrap">' + cel.html + "</td>";
          }).join("") + "</tr>";
      }).join("") + "</tbody></table></div>";
  }

  /* Selo de veredito — status sempre com icone + rotulo, nunca cor sozinha. */
  function selo(tipo, texto) {
    var m = {
      ok: [C.good, "solar:shield", "text-emerald-300 bg-emerald-500/12 border-emerald-400/25"],
      aviso: [C.warn, "", "text-amber-300 bg-amber-500/12 border-amber-400/25"],
      alerta: [C.crit, "", "text-rose-300 bg-rose-500/12 border-rose-400/25"],
      neutro: [C.neutro, "", "text-neutral-300 bg-white/[.06] border-white/15"]
    }[tipo] || [C.neutro, "", "text-neutral-300 bg-white/[.06] border-white/15"];
    var ic = tipo === "alerta" || tipo === "aviso" ? icone("danger-triangle-bold-duotone", "h-3.5 w-3.5") : "";
    return '<span class="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ' +
      m[2] + '">' + ic + esc(texto) + "</span>";
  }

  function destaqueNumero(valor, rotulo, cor) {
    return '<div><p class="text-[30px] font-semibold tracking-tight tnum ' + (cor || "text-white") + '">' +
      valor + '</p><p class="mt-0.5 text-[13px] text-neutral-400">' + rotulo + "</p></div>";
  }

  /* ============================================================ ABA 1 */
  function abaExecutivo() {
    var k = D.kpis, t = D.tempo;
    var anos = t.anual.filter(function (a) { return !a.parcial; });
    var q1 = t.q1, ultQ1 = q1[q1.length - 1], penQ1 = q1[q1.length - 2];
    var deltaQ1 = (ultQ1.receita / penQ1.receita - 1) * 100;
    var minA = Math.min.apply(null, anos.map(function (a) { return a.liq; }));
    var maxA = Math.max.apply(null, anos.map(function (a) { return a.liq; }));
    var amplitude = (maxA - minA) / (minA + (maxA - minA) / 2) * 100;

    var mensal = t.mensal;
    var mm = mensal.map(function (_, i) {
      var jan = mensal.slice(Math.max(0, i - 2), i + 1);
      return jan.reduce(function (a, m) { return a + m.liq; }, 0) / jan.length;
    });

    var cats = D.catalogo.categorias;
    var totalCat = cats.reduce(function (a, c) { return a + c.receita; }, 0);

    return [
      kpi({
        icone: "wallet-money-bold-duotone", eyebrow: "Receita liquida",
        valor: usdC(k.receita_liquida), sub: pc(k.conversao_gmv, 1) + " do GMV",
        bg: "bg-cyan-600", sombra: "shadow-cyan-900/40", suave: "text-cyan-100/80"
      }),
      kpi({
        icone: "tag-price-bold-duotone", eyebrow: "Ticket medio",
        valor: usd(k.aov), sub: "mediana " + usd(k.ticket_mediano),
        bg: "bg-sky-700", sombra: "shadow-sky-900/40", suave: "text-sky-100/80"
      }),
      kpi({
        icone: "restart-bold-duotone", eyebrow: "Taxa de devolucao",
        valor: pc(k.taxa_devolucao), sub: n(k.n_devolvidos) + " pedidos devolvidos",
        bg: "bg-amber-600", sombra: "shadow-amber-900/40", suave: "text-amber-100/80"
      }),
      kpi({
        icone: "box-bold-duotone", eyebrow: "Pedidos",
        valor: n(D.meta.n_pedidos), sub: n(D.meta.n_clientes_ativos) + " clientes com pedido",
        bg: "bg-emerald-700", sombra: "shadow-emerald-900/40", suave: "text-emerald-100/80"
      }),

      card({
        span: "md:col-span-8 lg:col-span-7", icone: "banknote-2-bold-duotone",
        eyebrow: "Reconciliacao", titulo: "De GMV a receita realizada",
        sub: "Os tres arquivos do dataset usam filtros diferentes. Esta ponte mostra o que cada um conta.",
        corpo: grafWaterfall({ itens: k.ponte, alt: "Ponte de GMV bruto ate receita realizada" }),
        nota: "<b class=\"text-neutral-200\">" + pc(k.conversao_gmv, 1) + "</b> do GMV vira receita realizada. " +
          "O restante se perde em cancelamento (" + pc(D.operacoes.status.filter(function (s) { return s.status === "Cancelled"; })[0].pct, 1) +
          "), devolucao (" + pc(D.operacoes.status.filter(function (s) { return s.status === "Returned"; })[0].pct, 1) +
          ") e pedidos ainda em transito."
      }),

      card({
        span: "md:col-span-8 lg:col-span-5", icone: "graph-new-up-bold-duotone",
        eyebrow: "Tendencia de longo prazo", titulo: "Seis anos sem crescimento",
        sub: "Receita liquida por ano fechado.",
        corpo: grafBarrasV({
          W: 420, H: 210,
          itens: t.anual.map(function (a) {
            return {
              v: a.liq, rot: String(a.ano).slice(2),
              cor: a.parcial ? C.neutro : C.cat[0],
              rotCor: a.parcial ? "#71717a" : C.tintaFraca,
              tip: "<b>" + a.ano + (a.parcial ? " (parcial)" : "") + "</b><br>Receita liquida: " + usd(a.liq) +
                (a.yoy != null ? "<br>YoY: " + pc(a.yoy, 1) : "")
            };
          }),
          alt: "Receita liquida anual de 2020 a 2026"
        }) + legenda([
          { cor: C.cat[0], rotulo: "ano fechado" },
          { cor: C.neutro, rotulo: "2026 parcial (Jan-Mar)" }
        ]),
        nota: "Entre " + anos[0].ano + " e " + anos[anos.length - 1].ano + " a receita oscilou " +
          "<b class=\"text-neutral-200\">" + pc(amplitude, 0) + "</b> em torno da media, sem direcao. " +
          "Nao ha tendencia de crescimento a explicar — ha um patamar a romper."
      }),

      card({
        span: "md:col-span-8 lg:col-span-8", icone: "chart-square-bold-duotone",
        eyebrow: "Serie mensal", titulo: "Receita liquida e media movel de 3 meses",
        sub: "75 meses, de " + D.meta.inicio + " a " + D.meta.fim + ".",
        corpo: grafLinha({
          area: true,
          series: [
            { nome: "Receita liquida", vals: mensal.map(function (m) { return m.liq; }), cor: C.cat[0] },
            { nome: "Media movel 3M", vals: mm, cor: C.cat[1], tracejado: true }
          ],
          rotulos: mensal.map(function (m) { return rotuloMes(m.ym); }),
          fmtTip: function (v) { return usd(v); },
          alt: "Receita liquida mensal com media movel de 3 meses"
        }) + legenda([
          { cor: C.cat[0], rotulo: "Receita liquida" },
          { cor: C.cat[1], rotulo: "Media movel 3M" }
        ]),
        nota: "A media movel confirma o que as barras anuais mostram: a linha e plana. " +
          "As oscilacoes mensais sao sazonais, nao tendencia."
      }),

      card({
        span: "md:col-span-4 lg:col-span-4", icone: "cart-large-4-bold-duotone",
        eyebrow: "Concentracao", titulo: "Top 5 categorias",
        sub: "Receita liquida. Sao " + D.meta.n_categorias + " categorias no total.",
        corpo: grafBarrasH({
          larguraRotulo: 46,
          itens: cats.slice(0, 5).map(function (c, i) {
            return {
              rot: c.chave, v: c.receita, val: usdC(c.receita),
              sub: "AOV " + usd(c.aov, 0) + " · dev. " + pc(c.ret_pct, 1),
              cor: escalaSeq(1 - i * 0.18),
              tip: "<b>" + c.chave + "</b><br>Receita: " + usd(c.receita) + "<br>" +
                n(c.pedidos) + " pedidos<br>AOV: " + usd(c.aov) + "<br>Devolucao: " + pc(c.ret_pct, 1)
            };
          }),
          alt: "Cinco maiores categorias por receita liquida"
        }),
        nota: "<b class=\"text-neutral-200\">" + cats[0].chave + "</b> sozinha faz " +
          pc(cats[0].receita / totalCat * 100, 0) + " da receita — " +
          n(cats[0].receita / cats[cats.length - 1].receita, 0) + "x a menor categoria."
      }),

      card({
        span: "md:col-span-4 lg:col-span-4", icone: "calendar-bold-duotone",
        eyebrow: "Comparacao justa", titulo: "Q1 contra Q1",
        sub: "2026 so tem Jan-Mar. O YoY cheio marcaria " + pc(t.anual[t.anual.length - 1].yoy, 0) +
          " — artefato de janela, nao queda.",
        corpo: destaqueNumero(usdC(ultQ1.receita), "Q1 " + ultQ1.ano + ", o mais forte da serie", "text-white") +
          '<div class="mt-4">' + grafBarrasV({
            W: 400, H: 130, L: 40,
            itens: q1.map(function (a) {
              return {
                v: a.receita, rot: String(a.ano).slice(2),
                cor: a.ano === ultQ1.ano ? C.good : C.seq[1],
                tip: "<b>Q1 " + a.ano + "</b><br>" + usd(a.receita)
              };
            }),
            alt: "Receita do primeiro trimestre por ano"
          }) + "</div>",
        nota: "Comparado ao mesmo trimestre do ano anterior, Q1 " + ultQ1.ano + " cresce " +
          '<b class="text-emerald-300">' + pc(deltaQ1, 0) + "</b>. " +
          "E o unico sinal de aceleracao no dataset, e some se a comparacao for anual."
      }),

      card({
        span: "md:col-span-8 lg:col-span-4", destaque: true,
        icone: "danger-triangle-bold-duotone", eyebrow: "Leitura honesta",
        titulo: "Onde nao ha sinal",
        sub: "Dimensoes testadas cuja variacao e indistinguivel de ruido.",
        corpo: tabela(
          [{ t: "Dimensao" }, { t: "Amplit. AOV", dir: "right" }, { t: "Amplit. devol.", dir: "right" }],
          D.ruido.slice(0, 6).map(function (r) {
            var marginal = r.veredito !== "sem efeito";
            return [
              { html: '<span class="text-neutral-200">' + esc(r.dim) + "</span>" +
                  (marginal ? '<span class="ml-1.5 text-[11px] text-amber-300">marginal</span>' : "") },
              { html: pc(r.amp_aov, 1), dir: "right" },
              { html: n(r.amp_ret, 1) + " pp", dir: "right" }
            ];
          })
        ),
        nota: "Amplitude = diferenca entre o maior e o menor nivel. " +
          "Entregar em 1 dia ou em 14 nao muda ticket nem devolucao aqui. " +
          "<a href=\"#\" data-goto=\"aba-operacoes\" class=\"text-cyan-400 hover:text-cyan-300 underline underline-offset-2\">Ver o teste completo</a>."
      })
    ].join("");
  }

  /* ============================================================ ABA 2 */
  function abaReceita() {
    var t = D.tempo, mensal = t.mensal;
    var saz = t.sazonal;
    var pico = saz.slice().sort(function (a, b) { return b.indice - a.indice; });
    var novosPorMes = mensal.map(function (m) { return m.novos; });

    return [
      card({
        span: "md:col-span-8 lg:col-span-7", icone: "chart-square-bold-duotone",
        eyebrow: "Serie temporal", titulo: "Metrica mensal",
        sub: "Escolha a metrica. Uma escala por grafico — nunca dois eixos y.",
        badge: '<div class="flex shrink-0 gap-1 rounded-2xl bg-white/[.06] p-1" id="sel-metrica">' +
          [["liq", "Receita"], ["pedidos", "Pedidos"], ["aov", "AOV"], ["clientes", "Clientes"]]
            .map(function (m, i) {
              return '<button data-metrica="' + m[0] + '" class="rounded-xl px-2.5 py-1 text-[12px] font-medium transition ' +
                (i === 0 ? "bg-white/15 text-white" : "text-neutral-400 hover:text-neutral-200") + '">' + m[1] + "</button>";
            }).join("") + "</div>",
        corpo: '<div id="graf-metrica"></div>'
      }),

      card({
        span: "md:col-span-8 lg:col-span-5", icone: "calendar-bold-duotone",
        eyebrow: "Sazonalidade", titulo: "Indice por mes do ano",
        sub: "100 = mes medio. Todos os anos somados, GMV.",
        corpo: grafBarrasV({
          W: 440, H: 210, L: 34,
          itens: saz.map(function (m) {
            var forte = m.indice >= 105, fraco = m.indice <= 95;
            return {
              v: m.indice, rot: m.nome,
              cor: forte ? C.cat[0] : (fraco ? C.neutro : C.seq[1]),
              tip: "<b>" + m.nome + "</b><br>Indice: " + n(m.indice, 1) +
                "<br>GMV acumulado: " + usd(m.receita) + "<br>" + n(m.pedidos) + " pedidos"
            };
          }),
          alt: "Indice de sazonalidade por mes"
        }) + legenda([
          { cor: C.cat[0], rotulo: "acima de 105" },
          { cor: C.seq[1], rotulo: "na media" },
          { cor: C.neutro, rotulo: "abaixo de 95" }
        ]),
        nota: "<b class=\"text-neutral-200\">" + pico[0].nome + " (" + n(pico[0].indice, 0) + ")</b> e " +
          "<b class=\"text-neutral-200\">" + pico[1].nome + " (" + n(pico[1].indice, 0) + ")</b> puxam para cima; " +
          pico[pico.length - 1].nome + " e " + pico[pico.length - 2].nome + " para baixo. " +
          "Amplitude de " + n(pico[0].indice - pico[pico.length - 1].indice, 0) + " pontos — sinal real."
      }),

      card({
        span: "md:col-span-8 lg:col-span-7", icone: "widget-5-bold-duotone",
        eyebrow: "Distribuicao", titulo: "Calor por ano e mes",
        sub: "GMV. A rampa e de um tom so — mais claro = mais receita.",
        corpo: grafHeatmap({ linhas: t.heatmap, alt: "Mapa de calor de GMV por ano e mes" }),
        nota: "A ultima linha (2026) tem apenas tres meses preenchidos."
      }),

      card({
        span: "md:col-span-8 lg:col-span-5", icone: "banknote-2-bold-duotone",
        eyebrow: "Composicao do preco", titulo: "Do subtotal ao GMV",
        sub: "Onde o dinheiro entra e sai entre o carrinho e a cobranca.",
        corpo: grafWaterfall({ itens: t.decomposicao, alt: "Decomposicao do preco" }),
        nota: "Desconto consome " +
          pc(Math.abs(t.decomposicao[1].valor) / t.decomposicao[0].valor * 100, 1) +
          " do subtotal. Frete e cobrado em " + pc(100 - t.frete_gratis_pct, 0) +
          " dos pedidos — os outros " + pc(t.frete_gratis_pct, 0) + " saem com frete gratis."
      }),

      card({
        span: "md:col-span-8 lg:col-span-6", icone: "tag-price-bold-duotone",
        eyebrow: "Politica comercial", titulo: "Profundidade de desconto",
        sub: "Volume por faixa e o ticket resultante.",
        corpo: grafBarrasH({
          larguraRotulo: 16,
          itens: D.desconto.map(function (d) {
            return {
              rot: d.chave + "%", v: d.pedidos, val: n(d.pedidos),
              cor: d.chave === 0 ? C.cat[0] : escalaSeq(0.72 - d.chave / 100),
              tip: "<b>Desconto de " + d.chave + "%</b><br>" + n(d.pedidos) + " pedidos<br>AOV: " +
                usd(d.aov) + "<br>Devolucao: " + pc(d.ret_pct, 1)
            };
          }),
          alt: "Pedidos por faixa de desconto"
        }),
        nota: "<b class=\"text-neutral-200\">" + pc(D.desconto[0].pedidos / D.meta.n_pedidos * 100, 0) +
          "</b> dos pedidos saem sem desconto nenhum. O AOV cai de " + usd(D.desconto[0].aov) +
          " (0%) para " + usd(D.desconto[D.desconto.length - 1].aov) + " (50%) — queda " +
          "<b class=\"text-neutral-200\">mecanica</b>: o desconto reduz o proprio valor cobrado. " +
          "Nao e evidencia de que descontar atraia carrinho menor."
      }),

      card({
        span: "md:col-span-8 lg:col-span-6", icone: "users-group-rounded-bold-duotone",
        eyebrow: "Aquisicao", titulo: "Clientes novos por mes",
        sub: "Primeiro pedido observado em orders.csv.",
        corpo: grafLinha({
          area: true,
          series: [{ nome: "Clientes novos", vals: novosPorMes, cor: C.cat[0] }],
          rotulos: mensal.map(function (m) { return rotuloMes(m.ym); }),
          fmtY: function (v) { return n(v, 0); },
          fmtTip: function (v) { return n(v) + " clientes"; },
          alt: "Clientes novos por mes"
        }),
        nota: "A curva despenca porque a janela comeca em 2020: quase todo cliente da base " +
          "aparece pela primeira vez nos primeiros meses. Leia como artefato de janela, " +
          "nao como colapso de aquisicao."
      })
    ].join("");
  }

  /* ============================================================ ABA 3 */
  function abaProduto() {
    var cat = D.catalogo, prods = cat.produtos;
    var totalCat = cat.categorias.reduce(function (a, c) { return a + c.receita; }, 0);
    var medX = prods.map(function (p) { return p.receita; }).sort(function (a, b) { return a - b; })[Math.floor(prods.length / 2)];
    var medY = D.operacoes.ret_mediana;
    var risco = prods.filter(function (p) { return p.receita >= medX && p.ret_pct >= medY; })
      .sort(function (a, b) { return b.ret_pct - a.ret_pct; });

    return [
      card({
        span: "md:col-span-8 lg:col-span-6", icone: "widget-5-bold-duotone",
        eyebrow: "Mix do catalogo", titulo: "Receita por categoria",
        sub: "Area proporcional a receita liquida. " + D.meta.n_categorias + " categorias.",
        corpo: grafTreemap({
          itens: cat.categorias.map(function (c) {
            return {
              rot: c.chave, v: c.receita,
              extra: n(c.pedidos) + " pedidos · AOV " + usd(c.aov) + " · devol. " + pc(c.ret_pct, 1)
            };
          }),
          alt: "Treemap de receita por categoria"
        }),
        nota: "O AOV varia de <b class=\"text-neutral-200\">" +
          usd(Math.min.apply(null, cat.categorias.map(function (c) { return c.aov; }))) + "</b> a <b class=\"text-neutral-200\">" +
          usd(Math.max.apply(null, cat.categorias.map(function (c) { return c.aov; }))) +
          "</b> entre categorias. E aqui que o ticket realmente muda — nao no comportamento do cliente."
      }),

      card({
        span: "md:col-span-8 lg:col-span-6", destaque: true,
        icone: "danger-triangle-bold-duotone", eyebrow: "Matriz de risco",
        titulo: "Receita contra devolucao",
        sub: "Cada ponto e um produto. Linhas tracejadas = medianas. " +
          "Quadrante superior direito = muito volume e muita devolucao.",
        corpo: grafDispersao({
          pts: prods.map(function (p) {
            return { x: p.receita, y: p.ret_pct, nome: p.nome, cat: p.cat, pedidos: p.pedidos };
          }),
          medX: medX, medY: medY,
          alt: "Dispersao de receita contra taxa de devolucao por produto"
        }) + legenda([
          { cor: C.crit, rotulo: "acima das duas medianas (" + risco.length + " produtos)" },
          { cor: C.cat[0], rotulo: "demais" }
        ]),
        nota: "<b class=\"text-neutral-200\">" + risco.length + " produtos</b> combinam receita e devolucao " +
          "acima da mediana. Sao eles que pagam a conta de uma revisao de descricao, foto ou grade."
      }),

      card({
        span: "md:col-span-8 lg:col-span-5", icone: "restart-bold-duotone",
        eyebrow: "Lista de acao", titulo: "Maior devolucao entre os relevantes",
        sub: "Produtos do quadrante de risco, ordenados por taxa.",
        corpo: tabela(
          [{ t: "Produto" }, { t: "Receita", dir: "right" }, { t: "Devol.", dir: "right" }],
          risco.slice(0, 9).map(function (p) {
            return [
              { html: '<span class="text-neutral-200">' + esc(p.nome) + '</span>' +
                  '<span class="block text-[11px] text-neutral-500">' + esc(p.cat) + "</span>" },
              { html: usdC(p.receita), dir: "right" },
              { html: '<span class="text-rose-300">' + pc(p.ret_pct, 1) + "</span>", dir: "right" }
            ];
          }), { hover: true }
        ),
        nota: "A faixa de devolucao no catalogo vai de " + pc(Math.min.apply(null, prods.map(function (p) { return p.ret_pct; })), 0) +
          " a " + pc(Math.max.apply(null, prods.map(function (p) { return p.ret_pct; })), 0) +
          ", com mediana em " + pc(medY, 0) + "."
      }),

      card({
        span: "md:col-span-8 lg:col-span-7", icone: "medal-ribbon-star-bold-duotone",
        eyebrow: "Cauda longa", titulo: "Curva de Pareto do catalogo",
        sub: "Receita acumulada conforme os produtos entram, do maior para o menor.",
        corpo: grafLinha({
          area: true,
          series: [{ nome: "Receita acumulada", vals: cat.pareto.map(function (p) { return p.cum; }), cor: C.cat[0] }],
          rotulos: cat.pareto.map(function (p) { return p.n + " produtos"; }),
          rotulosX: cat.pareto.map(function (p) { return String(p.n); }),
          maxY: 100,
          fmtY: function (v) { return n(v, 0) + "%"; },
          fmtTip: function (v) { return pc(v, 1) + " da receita"; },
          alt: "Curva de Pareto do catalogo"
        }),
        nota: "<b class=\"text-neutral-200\">" + cat.n80 + " dos " + prods.length + " produtos</b> (" +
          pc(cat.n80_pct, 0) + ") fazem 80% da receita. " +
          "A cauda e rasa: nao ha um punhado de campeoes carregando o catalogo."
      }),

      card({
        span: "md:col-span-8 lg:col-span-12", icone: "cart-large-4-bold-duotone",
        eyebrow: "Detalhe", titulo: "Os " + prods.length + " produtos",
        sub: "Clique num cabecalho para reordenar. Receita e pedidos excluem cancelados " +
          "(a regra do product_summary.csv).",
        corpo: '<div id="tabela-produtos"></div>'
      }),

      card({
        span: "md:col-span-8 lg:col-span-6", icone: "star-bold-duotone",
        eyebrow: "Avaliacao", titulo: "A nota nao diferencia nada",
        sub: "Media por categoria, nas " + D.meta.n_categorias + " categorias.",
        corpo: destaqueNumero(n((cat.nota_min + cat.nota_max) / 2, 2), "nota media, praticamente identica em todo lugar") +
          '<div class="mt-4 rounded-2xl border border-white/10 bg-white/[.03] p-4">' +
            '<div class="flex items-baseline justify-between text-[13px]">' +
              '<span class="text-neutral-400">menor categoria</span>' +
              '<span class="tnum text-neutral-200">' + n(cat.nota_min, 2) + "</span></div>" +
            '<div class="mt-2 flex items-baseline justify-between text-[13px]">' +
              '<span class="text-neutral-400">maior categoria</span>' +
              '<span class="tnum text-neutral-200">' + n(cat.nota_max, 2) + "</span></div>" +
            '<div class="mt-3 border-t border-white/10 pt-3 flex items-baseline justify-between text-[13px]">' +
              '<span class="text-neutral-400">amplitude total</span>' +
              '<span class="tnum text-amber-300">' + n(cat.nota_max - cat.nota_min, 2) + " ponto</span></div>" +
          "</div>",
        nota: "Uma amplitude de " + n(cat.nota_max - cat.nota_min, 2) + " ponto entre a melhor e a pior categoria " +
          "nao sustenta ranking. Alem disso a nota so existe em pedidos entregues (" +
          pc(cat.cobertura_nota, 0) + " deles), entao <b class=\"text-neutral-200\">e impossivel " +
          "correlacionar nota com devolucao</b> neste dataset."
      }),

      card({
        span: "md:col-span-8 lg:col-span-6", icone: "tag-price-bold-duotone",
        eyebrow: "Faixa de preco", titulo: "Do mais barato ao mais caro",
        sub: "Preco unitario medio por produto.",
        corpo: '<div class="grid grid-cols-2 gap-4">' +
          '<div class="rounded-2xl border border-white/10 bg-white/[.03] p-4">' +
            '<p class="text-[11px] uppercase tracking-[0.1em] text-neutral-400">Menor preco</p>' +
            '<p class="mt-2 text-[22px] font-semibold tnum">' + usd(cat.preco_min.preco) + "</p>" +
            '<p class="mt-1 text-[13px] text-neutral-300">' + esc(cat.preco_min.nome) + "</p>" +
            '<p class="text-[12px] text-neutral-500">' + esc(cat.preco_min.cat) + "</p></div>" +
          '<div class="rounded-2xl border border-white/10 bg-white/[.03] p-4">' +
            '<p class="text-[11px] uppercase tracking-[0.1em] text-neutral-400">Maior preco</p>' +
            '<p class="mt-2 text-[22px] font-semibold tnum">' + usd(cat.preco_max.preco) + "</p>" +
            '<p class="mt-1 text-[13px] text-neutral-300">' + esc(cat.preco_max.nome) + "</p>" +
            '<p class="text-[12px] text-neutral-500">' + esc(cat.preco_max.cat) + "</p></div></div>",
        nota: "Fator de " + n(cat.preco_max.preco / cat.preco_min.preco, 1) + "x entre as pontas. " +
          "Nenhum produto passa de " + usd(cat.preco_max.preco, 0) + " — e um catalogo de ticket baixo."
      })
    ].join("");
  }

  /* ============================================================ ABA 4 */
  function abaCliente() {
    var cl = D.clientes, ch = cl.churn, ig = cl.integridade;
    var top10 = cl.decis[0].pct;
    var freq = cl.frequencia;

    function mix(lista, titulo, sub, ic, span, limite) {
      var itens = lista.slice(0, limite || 8);
      return card({
        span: span, icone: ic, eyebrow: "Mix", titulo: titulo, sub: sub,
        corpo: grafBarrasH({
          larguraRotulo: 38,
          itens: itens.map(function (d, i) {
            return {
              rot: String(d.chave), v: d.receita, val: usdC(d.receita),
              cor: escalaSeq(1 - i * (0.7 / Math.max(1, itens.length - 1))),
              tip: "<b>" + d.chave + "</b><br>Receita: " + usd(d.receita) + "<br>" +
                n(d.pedidos) + " pedidos · " + n(d.clientes) + " clientes<br>AOV: " +
                usd(d.aov) + "<br>Devolucao: " + pc(d.ret_pct, 1)
            };
          }),
          alt: titulo
        }),
        nota: "O que muda entre os niveis e o <b class=\"text-neutral-200\">volume</b>. " +
          "O AOV vai de " + usd(Math.min.apply(null, itens.map(function (d) { return d.aov; }))) +
          " a " + usd(Math.max.apply(null, itens.map(function (d) { return d.aov; }))) +
          " — variacao pequena demais para separar os grupos."
      });
    }

    return [
      card({
        span: "md:col-span-8 lg:col-span-7", icone: "users-group-rounded-bold-duotone",
        eyebrow: "Retencao", titulo: "Coortes por ano do primeiro pedido",
        sub: "Percentual da coorte que voltou a comprar em cada ano. " +
          "A coorte usa o primeiro pedido observado, nao registration_date.",
        corpo: '<div class="overflow-x-auto thin-scroll">' + tabela(
          [{ t: "Coorte" }, { t: "Clientes", dir: "right" }].concat(
            cl.anos.map(function (a) { return { t: String(a), dir: "center" }; })),
          cl.coortes.map(function (c) {
            return [
              { html: '<span class="text-neutral-200">' + c.coorte + "</span>" },
              { html: n(c.n), dir: "right" }
            ].concat(c.linha.map(function (v) {
              if (v == null) return { html: '<span class="text-neutral-700">·</span>', dir: "center" };
              var t = Math.min(1, v / 100);
              return {
                html: '<span class="inline-block rounded-md px-2 py-0.5 tnum" style="background:' +
                  escalaSeq(t) + ';color:' + (t > 0.55 ? "#031a20" : "#e5e5e5") + '">' + n(v, 0) + "%</span>",
                dir: "center"
              };
            }));
          })
        ) + "</div>",
        nota: "A retencao se estabiliza em torno de <b class=\"text-neutral-200\">38-41%</b> ao ano " +
          "e nao decai com a idade da coorte. Coortes reais decaem; esta planicie e assinatura " +
          "de dado sintetico — trate a taxa como patamar do dataset, nao como conquista."
      }),

      card({
        span: "md:col-span-8 lg:col-span-5", icone: "pie-chart-2-bold-duotone",
        eyebrow: "Concentracao", titulo: "Receita por decil de cliente",
        sub: "Decil 1 = os 10% que mais gastam.",
        corpo: grafBarrasV({
          W: 440, H: 200, L: 34,
          itens: cl.decis.map(function (d) {
            return {
              v: d.pct, rot: String(d.decil),
              cor: escalaSeq(1 - (d.decil - 1) * 0.1),
              tip: "<b>Decil " + d.decil + "</b><br>" + pc(d.pct, 1) + " da receita liquida"
            };
          }),
          alt: "Participacao na receita por decil de cliente"
        }),
        nota: "Os 10% maiores clientes concentram <b class=\"text-neutral-200\">" + pc(top10, 0) +
          "</b> da receita; os 10% menores, " + pc(cl.decis[9].pct, 1) + ". " +
          "Concentracao moderada — nao e um negocio dependente de baleias."
      }),

      mix(cl.pais, "Por pais", "Top 8 de " + cl.pais.length + " paises.", "global-bold-duotone",
        "md:col-span-8 lg:col-span-6", 8),
      mix(cl.canal, "Por canal de aquisicao", "Todos os " + cl.canal.length + " canais.",
        "widget-5-bold-duotone", "md:col-span-8 lg:col-span-6"),

      card({
        span: "md:col-span-8 lg:col-span-6", icone: "restart-bold-duotone",
        eyebrow: "Frequencia", titulo: "Pedidos por cliente",
        sub: "Media de " + n(cl.freq_media, 2) + " pedidos por cliente na janela observada.",
        corpo: grafBarrasV({
          W: 440, H: 200, L: 40,
          itens: freq.map(function (f) {
            return {
              v: f.clientes, rot: String(f.n),
              cor: escalaSeq(0.85 - f.n * 0.06),
              tip: "<b>" + f.n + " pedido" + (f.n > 1 ? "s" : "") + "</b><br>" + n(f.clientes) + " clientes"
            };
          }),
          alt: "Distribuicao de pedidos por cliente"
        }),
        nota: "O modo esta em " +
          freq.slice().sort(function (a, b) { return b.clientes - a.clientes; })[0].n +
          " pedidos. Nenhum cliente passa de " + freq[freq.length - 1].n + " — " +
          "distribuicao curta, sem cauda de superusuarios."
      }),

      card({
        span: "md:col-span-8 lg:col-span-6", destaque: true,
        icone: "danger-triangle-bold-duotone", eyebrow: "Ressalva",
        titulo: "O rotulo de churn nao e preditivo",
        sub: "A coluna churned marca " + n(ch.total) + " de " + n(ig.n) + " clientes (" + pc(ch.pct, 1) + ").",
        corpo: tabela(
          [{ t: "Tier" }, { t: "Clientes", dir: "right" }, { t: "Churn", dir: "right" }],
          ch.por_tier.map(function (t) {
            return [
              { html: '<span class="text-neutral-200">' + esc(t.tier) + "</span>" },
              { html: n(t.n), dir: "right" },
              { html: '<span class="' + (t.pct > ch.pct ? "text-amber-300" : "text-neutral-300") + '">' +
                  pc(t.pct, 1) + "</span>", dir: "right" }
            ];
          })
        ) +
          '<div class="mt-4 rounded-2xl border border-amber-400/20 bg-amber-500/[.07] p-4 text-[13px] leading-relaxed text-neutral-300">' +
            "Gold churna <b class=\"text-amber-200\">" + pc(ch.por_tier.filter(function (t) { return t.tier === "Gold"; })[0].pct, 1) +
            "</b>, acima do Free (" + pc(ch.por_tier.filter(function (t) { return t.tier === "Free"; })[0].pct, 1) +
            "). O tier pago evade mais que o gratuito — o oposto do esperado." +
          "</div>",
        nota: "Dias desde a ultima compra tambem separam mal: media de " + n(ch.dias_churn_medio, 0) +
          " dias entre os marcados como churn contra " + n(ch.dias_ativo_medio, 0) +
          " entre os ativos, mas com sobreposicao total (ha churn com " + n(ch.dias_churn_min, 0) +
          " dias e ativo com " + n(ch.dias_ativo_max, 0) + "). " +
          "Nao construa score de risco sobre esta coluna."
      }),

      card({
        span: "md:col-span-8 lg:col-span-12", icone: "info-circle-bold-duotone",
        eyebrow: "Integridade", titulo: "Por que customers.csv entra so como dimensao",
        sub: "Os agregados do arquivo nao reconciliam com orders.csv.",
        corpo: '<div class="grid grid-cols-1 sm:grid-cols-3 gap-4">' +
          '<div class="rounded-2xl border border-white/10 bg-white/[.03] p-4">' +
            '<p class="text-[11px] uppercase tracking-[0.1em] text-neutral-400">Soma de total_spend_usd</p>' +
            '<p class="mt-2 text-[20px] font-semibold tnum">' + usdC(ig.soma_spend_csv) + "</p>" +
            '<p class="mt-1 text-[12px] text-neutral-500">contra ' + usdC(ig.soma_orders) + " em orders.csv</p></div>" +
          '<div class="rounded-2xl border border-white/10 bg-white/[.03] p-4">' +
            '<p class="text-[11px] uppercase tracking-[0.1em] text-neutral-400">Linhas coerentes</p>' +
            '<p class="mt-2 text-[20px] font-semibold tnum">' + n(ig.aov_coerentes) + " / " + n(ig.n) + "</p>" +
            '<p class="mt-1 text-[12px] text-neutral-500">onde spend / orders = avg_order_value</p></div>' +
          '<div class="rounded-2xl border border-white/10 bg-white/[.03] p-4">' +
            '<p class="text-[11px] uppercase tracking-[0.1em] text-neutral-400">Clientes sem pedido</p>' +
            '<p class="mt-2 text-[20px] font-semibold tnum">' + n(ig.sem_pedidos) + "</p>" +
            '<p class="mt-1 text-[12px] text-neutral-500">presentes no CSV, ausentes de orders.csv</p></div></div>',
        nota: "Por isso todo valor monetario e de frequencia neste dashboard vem de " +
          "<span class=\"font-geist-mono text-[12px] text-neutral-300\">orders.csv</span>. " +
          "De <span class=\"font-geist-mono text-[12px] text-neutral-300\">customers.csv</span> " +
          "usamos apenas o que nao e derivavel: pais, tier, canal, idade, genero, churn."
      })
    ].join("");
  }

  /* ============================================================ ABA 5 */
  function abaOperacoes() {
    var op = D.operacoes;
    var corStatus = {
      Delivered: C.good, Returned: C.warn, Cancelled: C.crit, Processing: C.neutro
    };
    var rotStatus = {
      Delivered: "Entregue", Returned: "Devolvido", Cancelled: "Cancelado", Processing: "Em processamento"
    };
    var ent = op.entrega;

    return [
      card({
        span: "md:col-span-8 lg:col-span-7", icone: "delivery-bold-duotone",
        eyebrow: "Fulfilment", titulo: "Mix de status dos pedidos",
        sub: "Os " + n(D.meta.n_pedidos) + " pedidos, por desfecho.",
        corpo: grafEmpilhada({
          itens: op.status.map(function (s) {
            return { rot: rotStatus[s.status] || s.status, v: s.pedidos, cor: corStatus[s.status] };
          }),
          alt: "Distribuicao de status dos pedidos"
        }) +
          '<div class="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">' +
            op.status.map(function (s) {
              return '<div class="rounded-2xl border border-white/10 bg-white/[.03] p-3">' +
                '<div class="flex items-center gap-2">' +
                  '<span class="inline-block h-2.5 w-2.5 rounded-full" style="background:' + corStatus[s.status] + '"></span>' +
                  '<span class="text-[12px] text-neutral-400">' + esc(rotStatus[s.status] || s.status) + "</span></div>" +
                '<p class="mt-1.5 text-[18px] font-semibold tnum">' + pc(s.pct, 1) + "</p>" +
                '<p class="text-[12px] text-neutral-500 tnum">' + n(s.pedidos) + " pedidos</p></div>";
            }).join("") + "</div>",
        nota: "Um em cada oito pedidos nao chega a virar receita. " +
          "Devolucao e cancelamento juntos somam " +
          usdC(op.status.filter(function (s) { return s.status === "Returned" || s.status === "Cancelled"; })
            .reduce(function (a, s) { return a + s.receita; }, 0)) + " em valor bruto."
      }),

      card({
        span: "md:col-span-8 lg:col-span-5", icone: "delivery-bold-duotone",
        eyebrow: "Logistica", titulo: "Prazo de entrega",
        sub: "Volume por prazo, com devolucao e nota ao lado.",
        corpo: tabela(
          [{ t: "Prazo" }, { t: "Pedidos", dir: "right" }, { t: "Devol.", dir: "right" }, { t: "Nota", dir: "right" }],
          ent.map(function (e) {
            return [
              { html: '<span class="text-neutral-200">' + e.chave + " dia" + (e.chave > 1 ? "s" : "") + "</span>" },
              { html: n(e.pedidos), dir: "right" },
              { html: pc(e.ret_pct, 1), dir: "right" },
              { html: n(e.nota, 2), dir: "right" }
            ];
          })
        ),
        nota: "Da entrega em 1 dia para a de 14, a devolucao vai de " + pc(ent[0].ret_pct, 1) +
          " a " + pc(ent[ent.length - 1].ret_pct, 1) + " e a nota de " + n(ent[0].nota, 2) +
          " a " + n(ent[ent.length - 1].nota, 2) + ". " +
          "<b class=\"text-neutral-200\">Quatorze vezes mais lento, mesma satisfacao.</b>"
      }),

      card({
        span: "md:col-span-8 lg:col-span-12", destaque: true,
        icone: "danger-triangle-bold-duotone", eyebrow: "Metodo",
        titulo: "Onde nao ha sinal — o teste completo",
        sub: "Para cada dimensao: amplitude do AOV entre niveis (so niveis com 200+ pedidos) " +
          "e amplitude da taxa de devolucao em pontos percentuais.",
        corpo: tabela(
          [{ t: "Dimensao" }, { t: "Niveis", dir: "right" }, { t: "Amplitude de AOV", dir: "right" },
           { t: "Amplitude de devolucao", dir: "right" }, { t: "Veredito", dir: "right" }],
          D.ruido.map(function (r) {
            return [
              { html: '<span class="text-neutral-200">' + esc(r.dim) + "</span>" },
              { html: n(r.niveis), dir: "right" },
              { html: pc(r.amp_aov, 1), dir: "right" },
              { html: n(r.amp_ret, 2) + " pp", dir: "right" },
              { html: selo(r.veredito === "sem efeito" ? "neutro" : "aviso",
                  r.veredito === "sem efeito" ? "sem efeito" : "marginal"), dir: "right" }
            ];
          }), { hover: true }
        ),
        nota: "Seis das oito dimensoes nao movem o ticket nem a devolucao. " +
          "A unica com amplitude larga e <b class=\"text-neutral-200\">meio de pagamento</b> (" +
          pc(D.ruido[D.ruido.length - 1].amp_aov, 1) + "), e mesmo ela e puxada pelos dois niveis " +
          "de menor volume — Cryptocurrency e Bank Transfer, com menos de 1.000 pedidos cada. " +
          "Este painel existe para impedir que alguem leia uma flutuacao de meio ponto como descoberta."
      }),

      card({
        span: "md:col-span-8 lg:col-span-6", icone: "card-bold-duotone",
        eyebrow: "Mix", titulo: "Meio de pagamento",
        sub: "Volume por metodo. O AOV entre eles e quase plano.",
        corpo: grafBarrasH({
          larguraRotulo: 40,
          itens: op.pagamento.map(function (p, i) {
            return {
              rot: p.chave, v: p.pedidos, val: n(p.pedidos),
              cor: escalaSeq(1 - i * 0.13),
              tip: "<b>" + p.chave + "</b><br>" + n(p.pedidos) + " pedidos<br>AOV: " +
                usd(p.aov) + "<br>Devolucao: " + pc(p.ret_pct, 1)
            };
          }),
          alt: "Pedidos por meio de pagamento"
        }),
        nota: op.pagamento[0].chave + " responde por " +
          pc(op.pagamento[0].pedidos / D.meta.n_pedidos * 100, 0) + " dos pedidos. " +
          "Os dois metodos com AOV mais distante da media sao tambem os de menor volume."
      }),

      card({
        span: "md:col-span-8 lg:col-span-6", icone: "smartphone-bold-duotone",
        eyebrow: "Mix", titulo: "Dispositivo usado",
        sub: "Volume por device — e a diferenca de ticket entre eles.",
        corpo: grafBarrasH({
          larguraRotulo: 28,
          itens: op.device.map(function (d, i) {
            return {
              rot: d.chave, v: d.pedidos, val: n(d.pedidos),
              cor: escalaSeq(1 - i * 0.25),
              tip: "<b>" + d.chave + "</b><br>" + n(d.pedidos) + " pedidos<br>AOV: " +
                usd(d.aov) + "<br>Devolucao: " + pc(d.ret_pct, 1)
            };
          }),
          alt: "Pedidos por dispositivo"
        }) +
          '<div class="mt-4 grid grid-cols-3 gap-3">' +
            op.device.map(function (d) {
              return '<div class="rounded-2xl border border-white/10 bg-white/[.03] p-3 text-center">' +
                '<p class="text-[12px] text-neutral-400">' + esc(d.chave) + "</p>" +
                '<p class="mt-1 text-[17px] font-semibold tnum">' + usd(d.aov) + "</p>" +
                '<p class="text-[11px] text-neutral-500">AOV</p></div>';
            }).join("") + "</div>",
        nota: "Mobile leva " + pc(op.device[0].pedidos / D.meta.n_pedidos * 100, 0) +
          " do volume, mas o AOV dos tres dispositivos cabe numa faixa de " +
          pc(D.ruido.filter(function (r) { return r.dim === "Device usado"; })[0].amp_aov, 1) +
          ". Otimizar por device nao tem alavanca de ticket aqui."
      })
    ].join("");
  }

  /* ------------------------------------------------- tabela de produtos */
  var ordemProd = { col: "receita", dir: -1 };
  function renderTabelaProdutos() {
    var alvo = document.getElementById("tabela-produtos");
    if (!alvo) return;
    var linhas = D.catalogo.produtos.slice().sort(function (a, b) {
      var va = a[ordemProd.col], vb = b[ordemProd.col];
      if (typeof va === "string") return va.localeCompare(vb) * ordemProd.dir;
      return (va - vb) * ordemProd.dir;
    });
    var seta = function (c) { return ordemProd.col === c ? (ordemProd.dir === -1 ? " ↓" : " ↑") : ""; };
    var cabec = [
      { t: "Produto" + seta("nome"), sort: "nome" },
      { t: "Categoria" + seta("cat"), sort: "cat" },
      { t: "Pedidos" + seta("pedidos"), dir: "right", sort: "pedidos" },
      { t: "Receita" + seta("receita"), dir: "right", sort: "receita" },
      { t: "Preco" + seta("preco"), dir: "right", sort: "preco" },
      { t: "Nota" + seta("nota"), dir: "right", sort: "nota" },
      { t: "Devol." + seta("ret_pct"), dir: "right", sort: "ret_pct" },
      { t: "Entrega" + seta("entrega"), dir: "right", sort: "entrega" }
    ];
    alvo.innerHTML =
      '<div class="max-h-[520px] overflow-auto thin-scroll rounded-2xl border border-white/10">' +
      tabela(cabec, linhas.map(function (p) {
        return [
          { html: '<span class="text-neutral-100">' + esc(p.nome) + "</span>" },
          { html: '<span class="text-neutral-500">' + esc(p.cat) + "</span>" },
          { html: n(p.pedidos), dir: "right" },
          { html: usd(p.receita, 0), dir: "right" },
          { html: usd(p.preco), dir: "right" },
          { html: n(p.nota, 2), dir: "right" },
          { html: '<span class="' + (p.ret_pct >= 13 ? "text-rose-300" : (p.ret_pct <= 5 ? "text-emerald-300" : "")) +
              '">' + pc(p.ret_pct, 0) + "</span>", dir: "right" },
          { html: n(p.entrega, 1) + "d", dir: "right" }
        ];
      }), { hover: true }) + "</div>";

    alvo.querySelectorAll("[data-sort]").forEach(function (th) {
      th.classList.add("cursor-pointer", "select-none", "hover:text-neutral-200");
      th.addEventListener("click", function () {
        var c = th.getAttribute("data-sort");
        if (ordemProd.col === c) ordemProd.dir *= -1;
        else { ordemProd.col = c; ordemProd.dir = (c === "nome" || c === "cat") ? 1 : -1; }
        renderTabelaProdutos();
      });
    });
  }

  /* ------------------------------------------- seletor de metrica (aba 2) */
  var METRICAS = {
    liq: { nome: "Receita liquida", fmt: function (v) { return usd(v); }, fmtY: compacto },
    pedidos: { nome: "Pedidos", fmt: function (v) { return n(v) + " pedidos"; }, fmtY: function (v) { return n(v, 0); } },
    aov: { nome: "Ticket medio", fmt: function (v) { return usd(v); }, fmtY: function (v) { return n(v, 0); } },
    clientes: { nome: "Clientes unicos", fmt: function (v) { return n(v) + " clientes"; }, fmtY: function (v) { return n(v, 0); } }
  };
  function renderMetrica(chave) {
    var alvo = document.getElementById("graf-metrica");
    if (!alvo) return;
    var m = METRICAS[chave], mensal = D.tempo.mensal;
    alvo.innerHTML = grafLinha({
      area: true,
      series: [{ nome: m.nome, vals: mensal.map(function (r) { return r[chave]; }), cor: C.cat[0] }],
      rotulos: mensal.map(function (r) { return rotuloMes(r.ym); }),
      fmtY: m.fmtY, fmtTip: m.fmt,
      alt: m.nome + " por mes"
    });
  }

  /* -------------------------------------------------------------- abas */
  var ABAS = [
    { id: "aba-executivo", rot: "Visao executiva", render: abaExecutivo },
    { id: "aba-receita", rot: "Receita & tendencia", render: abaReceita },
    { id: "aba-produto", rot: "Produto & catalogo", render: abaProduto },
    { id: "aba-cliente", rot: "Cliente & retencao", render: abaCliente },
    { id: "aba-operacoes", rot: "Operacoes & devolucoes", render: abaOperacoes }
  ];

  function trocarAba(id) {
    ABAS.forEach(function (a) {
      var painel = document.getElementById(a.id);
      var ativo = a.id === id;
      painel.hidden = !ativo;
      var btn = document.querySelector('[data-aba="' + a.id + '"]');
      btn.setAttribute("aria-selected", ativo ? "true" : "false");
      btn.className = "rounded-2xl border px-4 py-2 text-[13px] font-medium transition " +
        (ativo
          ? "border-white/15 bg-cyan-600 text-white shadow-lg shadow-cyan-900/40"
          : "border-white/10 bg-white/[.04] text-neutral-400 hover:text-neutral-200 hover:bg-white/[.08]");
    });
    if (id === "aba-produto") renderTabelaProdutos();
    if (id === "aba-receita") renderMetrica("liq");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function metodologia() {
    var st = D.operacoes.status;
    function reg(t, d) {
      return '<div class="rounded-2xl border border-white/10 bg-white/[.03] p-4">' +
        '<p class="text-[13px] font-medium text-neutral-200">' + t + "</p>" +
        '<p class="mt-1.5 text-[13px] leading-relaxed text-neutral-400">' + d + "</p></div>";
    }
    var mono = 'class="font-geist-mono text-[12px] text-neutral-300"';
    return '<div class="rounded-3xl bg-gradient-to-br from-white/10 to-white/0 backdrop-blur-lg shadow-lg p-5 sm:p-6" style="' + BORDA + '">' +
      '<div class="flex items-center gap-2.5">' +
        '<span class="inline-flex h-9 w-9 items-center justify-center rounded-2xl bg-white/15 border border-white/30">' +
          icone("info-circle-bold-duotone", "h-4.5 w-4.5") + "</span>" +
        '<p class="text-xs font-medium uppercase tracking-[0.14em] text-neutral-400">Metodologia</p></div>' +
      '<h3 class="mt-3 text-[19px] font-semibold tracking-tight">Como cada numero foi calculado</h3>' +
      '<div class="mt-5 grid grid-cols-1 md:grid-cols-2 gap-3">' +
        reg("Receita liquida", "Soma de <span " + mono + ">total_amount_usd</span> nos pedidos com " +
          "<span " + mono + ">order_status = Delivered</span>. Reproduz <span " + mono + ">monthly_revenue.csv</span> " +
          "nos 75 meses, em contagem e em valor.") +
        reg("GMV bruto", "Soma de <span " + mono + ">total_amount_usd</span> sem filtro. Aparece apenas na ponte " +
          "de reconciliacao, no heatmap e na sazonalidade — nunca como KPI de topo.") +
        reg("Produtos", "<span " + mono + ">product_summary.csv</span> exclui os pedidos cancelados " +
          "(" + n(st.filter(function (s) { return s.status === "Cancelled"; })[0].pedidos) + " linhas). " +
          "Reproduz o arquivo nos 140 produtos, em todas as colunas.") +
        reg("Taxa de devolucao", "<span " + mono + ">returned = 1</span> sobre <b>todos</b> os pedidos. " +
          "A coluna <span " + mono + ">return_rate</span> de <span " + mono + ">monthly_revenue.csv</span> " +
          "e estruturalmente 0,0 nos 75 meses — ela so cobre linhas Delivered, onde returned nunca e 1.") +
        reg("2026", "Cobre apenas Jan a Mar. Barras anuais marcam o ano como parcial e a comparacao " +
          "de crescimento e feita Q1 contra Q1.") +
        reg("Coortes", "Mes do primeiro pedido observado em <span " + mono + ">orders.csv</span>. " +
          "<span " + mono + ">registration_date</span> nao serve: ha clientes registrados em 2026 com pedidos desde 2020.") +
        reg("customers.csv", "Usado so como tabela de dimensao. Seus agregados nao reconciliam com " +
          "<span " + mono + ">orders.csv</span> — a soma de <span " + mono + ">total_spend_usd</span> " +
          "e quatro vezes maior.") +
        reg("Avaliacao", "<span " + mono + ">customer_rating</span> so existe em pedidos entregues " +
          "(" + pc(D.catalogo.cobertura_nota, 0) + " deles). Correlacionar nota com devolucao e impossivel: " +
          "nenhum pedido devolvido tem nota.") +
      "</div>" +
      '<p class="mt-5 border-t border-white/10 pt-4 text-[12px] leading-relaxed text-neutral-500">' +
        "Dados gerados por <span " + mono + ">build_data.py</span> em " + D.meta.gerado_em + ". " +
        "O script falha em voz alta se qualquer uma das duas regras de derivacao deixar de valer. " +
        "Paleta validada para daltonismo e contraste com o validador da skill dataviz, modo escuro, superficie #0a0a0a." +
      "</p></div>";
  }

  /* -------------------------------------------------------------- tooltip */
  function ligarTooltip() {
    var tip = document.getElementById("tip");
    document.addEventListener("mouseover", function (e) {
      var alvo = e.target.closest ? e.target.closest("[data-tip]") : null;
      if (!alvo) return;
      tip.innerHTML = alvo.getAttribute("data-tip");
      tip.classList.remove("hidden");
    });
    document.addEventListener("mousemove", function (e) {
      if (tip.classList.contains("hidden")) return;
      var w = tip.offsetWidth, h = tip.offsetHeight;
      var x = e.clientX + 14, y = e.clientY + 14;
      if (x + w > window.innerWidth - 8) x = e.clientX - w - 14;
      if (y + h > window.innerHeight - 8) y = e.clientY - h - 14;
      tip.style.left = Math.max(8, x) + "px";
      tip.style.top = Math.max(8, y) + "px";
    });
    document.addEventListener("mouseout", function (e) {
      var alvo = e.target.closest ? e.target.closest("[data-tip]") : null;
      if (alvo) tip.classList.add("hidden");
    });
  }

  /* ----------------------------------------------------------------- init */
  function init() {
    if (!D) {
      document.body.insertAdjacentHTML("afterbegin",
        '<p class="p-8 text-rose-300">data/dashboard_data.js nao carregou. Rode <code>python build_data.py</code>.</p>');
      return;
    }

    document.getElementById("hdr-resumo").textContent =
      n(D.meta.n_pedidos) + " pedidos · " + n(D.meta.n_clientes_ativos) + " clientes · " +
      n(D.meta.n_produtos) + " produtos";
    document.getElementById("hdr-periodo").textContent = D.meta.inicio + " a " + D.meta.fim;

    document.getElementById("tabs").innerHTML = ABAS.map(function (a) {
      return '<button role="tab" data-aba="' + a.id + '" aria-selected="false" ' +
        'class="rounded-2xl border border-white/10 bg-white/[.04] px-4 py-2 text-[13px] font-medium text-neutral-400">' +
        esc(a.rot) + "</button>";
    }).join("");

    ABAS.forEach(function (a) { document.getElementById(a.id).innerHTML = a.render(); });
    document.getElementById("metodologia").innerHTML = metodologia();

    document.getElementById("tabs").addEventListener("click", function (e) {
      var b = e.target.closest("[data-aba]");
      if (b) trocarAba(b.getAttribute("data-aba"));
    });
    document.addEventListener("click", function (e) {
      var g = e.target.closest("[data-goto]");
      if (g) { e.preventDefault(); trocarAba(g.getAttribute("data-goto")); }
      var m = e.target.closest("[data-metrica]");
      if (m) {
        document.querySelectorAll("[data-metrica]").forEach(function (b) {
          b.className = "rounded-xl px-2.5 py-1 text-[12px] font-medium transition " +
            (b === m ? "bg-white/15 text-white" : "text-neutral-400 hover:text-neutral-200");
        });
        renderMetrica(m.getAttribute("data-metrica"));
      }
    });

    ligarTooltip();
    trocarAba("aba-executivo");
    window.scrollTo(0, 0);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
