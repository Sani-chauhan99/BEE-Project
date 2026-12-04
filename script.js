/* ==========================================================
   AC Waveform Visualizer & AC Circuit Calculator
   Open Source (MIT) — BEE AC Circuit Concepts Project
   All default input values initialize safely at 0.
   ========================================================== */

(function () {
  "use strict";

  function fmt(num, digits) {
    var d = typeof digits === "number" ? digits : 2;
    if (!isFinite(num)) return "0.00";
    return Number(num).toFixed(d);
  }

  function showError(el, msg) {
    if (!msg) {
      el.hidden = true;
      el.textContent = "";
    } else {
      el.hidden = false;
      el.textContent = msg;
    }
  }

  // -------------------- TAB NAVIGATION --------------------
  var tabButtons = document.querySelectorAll(".tab-btn");
  var tabPanels = document.querySelectorAll(".tab-panel");

  tabButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var target = btn.getAttribute("data-tab");
      tabButtons.forEach(function (b) {
        var active = b === btn;
        b.classList.toggle("active", active);
        b.setAttribute("aria-selected", String(active));
      });
      tabPanels.forEach(function (panel) {
        var match = panel.id === "tab-" + target;
        panel.classList.toggle("active", match);
        panel.hidden = !match;
      });
    });
  });

  // ==================== 1. AC SINE WAVE VISUALIZER ====================
  var waveVm = document.getElementById("wave-vm");
  var waveF = document.getElementById("wave-f");
  var wavePhi = document.getElementById("wave-phi");
  var waveError = document.getElementById("wave-error");

  function renderSineSVG(Vm, f, phiDeg, Vrms, Vavg, Tms) {
    var w = 480;
    var h = 220;
    var left = 48;
    var right = 460;
    var midY = 110;
    var ampPx = Vm > 0 ? 74 : 0;
    var plotW = right - left;

    // Grid lines (oscilloscope style)
    var grid = "";
    for (var gx = 0; gx <= 8; gx++) {
      var xPos = left + (plotW * gx) / 8;
      grid += '<line x1="' + xPos.toFixed(1) + '" y1="20" x2="' + xPos.toFixed(1) + '" y2="200" stroke="#1e293b" stroke-width="1"/>';
    }
    for (var gy = 0; gy <= 6; gy++) {
      var yPos = 20 + (180 * gy) / 6;
      grid += '<line x1="' + left + '" y1="' + yPos.toFixed(1) + '" x2="' + right + '" y2="' + yPos.toFixed(1) + '" stroke="#1e293b" stroke-width="1"/>';
    }

    // Build 2-cycle sine wave path
    var pts = [];
    var phiRad = (phiDeg * Math.PI) / 180;
    var samples = 160;
    for (var i = 0; i <= samples; i++) {
      var frac = i / samples;
      var x = left + frac * plotW;
      var y = midY;
      if (Vm > 0 && f > 0) {
        var angle = frac * 4 * Math.PI + phiRad; // 2 full cycles
        y = midY - ampPx * Math.sin(angle);
      }
      pts.push(x.toFixed(1) + "," + y.toFixed(1));
    }

    var rmsY = midY - ampPx * 0.7071;
    var overlay = "";
    if (Vm > 0 && f > 0) {
      overlay =
        '<line x1="' + left + '" y1="' + rmsY.toFixed(1) + '" x2="' + right + '" y2="' + rmsY.toFixed(1) + '" stroke="#f59e0b" stroke-width="1.4" stroke-dasharray="5,4"/>' +
        '<text x="' + (right - 4) + '" y="' + (rmsY - 5).toFixed(1) + '" text-anchor="end" font-size="10.5" font-weight="700" fill="#fbbf24">Vrms = ' + fmt(Vrms) + ' V</text>' +
        '<text x="' + (left + 6) + '" y="32" font-size="10.5" font-weight="700" fill="#38bdf8">+Vm = +' + fmt(Vm) + ' V</text>' +
        '<text x="' + (left + 6) + '" y="196" font-size="10.5" font-weight="700" fill="#38bdf8">-Vm = -' + fmt(Vm) + ' V</text>' +
        '<text x="' + (left + plotW / 4) + '" y="212" text-anchor="middle" font-size="10.5" font-weight="700" fill="#94a3b8">1 Cycle T = ' + fmt(Tms) + ' ms</text>';
    } else {
      overlay =
        '<text x="' + (left + plotW / 2) + '" y="94" text-anchor="middle" font-size="12" font-weight="600" fill="#94a3b8">Flat 0 V Baseline &mdash; Enter Vm &gt; 0 and f &gt; 0 (or click Load Demo)</text>';
    }

    var svg =
      '<svg viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" xmlns="http://www.w3.org/2000/svg">' +
      '  <rect x="0" y="0" width="' + w + '" height="' + h + '" rx="8" fill="#0f172a"/>' +
      grid +
      '  <!-- Axes -->' +
      '  <line x1="' + left + '" y1="' + midY + '" x2="' + right + '" y2="' + midY + '" stroke="#475569" stroke-width="1.6"/>' +
      '  <line x1="' + left + '" y1="20" x2="' + left + '" y2="200" stroke="#475569" stroke-width="1.6"/>' +
      '  <text x="12" y="114" font-size="11" font-weight="700" fill="#cbd5e1">0 V</text>' +
      '  <!-- Sine Wave -->' +
      '  <polyline points="' + pts.join(" ") + '" fill="none" stroke="#38bdf8" stroke-width="2.6" stroke-linejoin="round"/>' +
      overlay +
      '</svg>';

    document.getElementById("wave-svg-wrap").innerHTML = svg;
  }

  function calculateWave() {
    var Vm = parseFloat(waveVm.value);
    var f = parseFloat(waveF.value);
    var phi = parseFloat(wavePhi.value);

    if (isNaN(Vm) || isNaN(f) || isNaN(phi) || Vm < 0 || f < 0) {
      showError(waveError, "Enter non-negative Peak Voltage (Vm) and Frequency (f).");
      return;
    }
    showError(waveError, "");

    var Vrms = Vm / Math.SQRT2;
    var Vavg = (2 * Vm) / Math.PI;
    var Vpp = 2 * Vm;
    var Tms = f > 0 ? 1000 / f : 0;
    var omega = 2 * Math.PI * f;
    var Kf = Vavg > 0 ? Vrms / Vavg : 0;
    var Kp = Vrms > 0 ? Vm / Vrms : 0;

    document.getElementById("out-wave-rms").textContent = fmt(Vrms) + " V";
    document.getElementById("out-wave-avg").textContent = fmt(Vavg) + " V";
    document.getElementById("out-wave-t").textContent = fmt(Tms) + " ms";
    document.getElementById("out-wave-w").textContent = fmt(omega) + " rad/s";
    document.getElementById("out-wave-pp").textContent = fmt(Vpp) + " V";
    document.getElementById("out-wave-kf").textContent = Kf > 0 ? fmt(Kf, 2) : "0.00";
    document.getElementById("out-wave-kp").textContent = Kp > 0 ? fmt(Kp, 3) : "0.000";

    var phiSign = phi >= 0 ? " + " + fmt(phi, 1) + "\u00B0" : " - " + fmt(Math.abs(phi), 1) + "\u00B0";
    document.getElementById("out-wave-eq").textContent =
      "v(t) = " + fmt(Vm, 1) + " sin(" + fmt(omega, 1) + "t" + (phi !== 0 ? phiSign : "") + ") V";

    var steps = [];
    if (Vm === 0 && f === 0) {
      steps.push("Default state: Vm = 0 V and f = 0 Hz. Enter values or click 'Load Demo' to visualize an AC sine wave.");
    } else {
      steps.push("RMS Voltage: V_rms = Vm / \u221A2 = " + fmt(Vm) + " / 1.414 = " + fmt(Vrms) + " V.");
      steps.push("Average Voltage (half cycle): V_avg = 0.637 \u00D7 Vm = " + fmt(Vavg) + " V.");
      steps.push("Time Period: T = 1 / f = " + (f > 0 ? "1 / " + fmt(f) + " = " + fmt(Tms) + " ms." : "0.00 ms (set f > 0)."));
      steps.push("Angular Frequency: \u03C9 = 2\u03C0f = " + fmt(omega) + " rad/s.");
    }
    document.getElementById("wave-steps").innerHTML = steps.map(function (s) { return "<li>" + s + "</li>"; }).join("");
    renderSineSVG(Vm, f, phi, Vrms, Vavg, Tms);
  }

  document.getElementById("wave-form").addEventListener("submit", function (e) {
    e.preventDefault();
    calculateWave();
  });

  document.getElementById("wave-demo").addEventListener("click", function () {
    waveVm.value = "100";
    waveF.value = "50";
    wavePhi.value = "0";
    calculateWave();
  });

  document.getElementById("wave-reset").addEventListener("click", function () {
    waveVm.value = "0";
    waveF.value = "0";
    wavePhi.value = "0";
    calculateWave();
  });

  // ==================== 2. SERIES RLC AC CIRCUIT ====================
  var rlcV = document.getElementById("rlc-v");
  var rlcF = document.getElementById("rlc-f");
  var rlcR = document.getElementById("rlc-r");
  var rlcL = document.getElementById("rlc-l");
  var rlcC = document.getElementById("rlc-c");
  var rlcError = document.getElementById("rlc-error");

  function renderRlcSVG(V, f, R, XL, XC, I, Z) {
    var svg =
      '<svg viewBox="0 0 480 185" width="480" height="185" xmlns="http://www.w3.org/2000/svg">' +
      '  <rect x="0" y="0" width="480" height="185" rx="8" fill="#ffffff"/>' +
      '  <!-- Outer loop -->' +
      '  <line x1="90" y1="52" x2="128" y2="52" stroke="#1e293b" stroke-width="2.2"/>' +
      '  <!-- Resistor R -->' +
      '  <polyline points="128,52 135,40 146,64 157,40 168,64 179,40 186,52" fill="none" stroke="#d97706" stroke-width="2.5" stroke-linejoin="round"/>' +
      '  <line x1="186" y1="52" x2="232" y2="52" stroke="#1e293b" stroke-width="2.2"/>' +
      '  <!-- Inductor L (coils) -->' +
      '  <path d="M232 52 Q240 30 248 52 Q256 30 264 52 Q272 30 280 52 Q288 30 296 52" fill="none" stroke="#0284c7" stroke-width="2.5"/>' +
      '  <line x1="296" y1="52" x2="352" y2="52" stroke="#1e293b" stroke-width="2.2"/>' +
      '  <!-- Capacitor C (plates) -->' +
      '  <line x1="352" y1="36" x2="352" y2="68" stroke="#0f766e" stroke-width="3"/>' +
      '  <line x1="364" y1="36" x2="364" y2="68" stroke="#0f766e" stroke-width="3"/>' +
      '  <line x1="364" y1="52" x2="435" y2="52" stroke="#1e293b" stroke-width="2.2"/>' +
      '  <line x1="435" y1="52" x2="435" y2="145" stroke="#1e293b" stroke-width="2.2"/>' +
      '  <line x1="90" y1="145" x2="435" y2="145" stroke="#1e293b" stroke-width="2.2"/>' +
      '  <line x1="90" y1="52" x2="90" y2="79" stroke="#1e293b" stroke-width="2.2"/>' +
      '  <line x1="90" y1="119" x2="90" y2="145" stroke="#1e293b" stroke-width="2.2"/>' +
      '  <!-- AC Source Circle -->' +
      '  <circle cx="90" cy="99" r="20" fill="#eef2ff" stroke="#1e3a8a" stroke-width="2.4"/>' +
      '  <path d="M78 99 Q84 88 90 99 T102 99" fill="none" stroke="#1e3a8a" stroke-width="2.2"/>' +
      '  <text x="64" y="96" text-anchor="end" font-size="11.5" font-weight="700" fill="#1e3a8a">' + fmt(V, 1) + ' V</text>' +
      '  <text x="64" y="112" text-anchor="end" font-size="10.5" font-weight="600" fill="#475569">' + fmt(f, 0) + ' Hz</text>' +
      '  <!-- Labels -->' +
      '  <text x="157" y="28" text-anchor="middle" font-size="11" font-weight="700" fill="#b45309">R = ' + fmt(R, 1) + ' &Omega;</text>' +
      '  <text x="264" y="28" text-anchor="middle" font-size="11" font-weight="700" fill="#0369a1">XL = ' + fmt(XL, 1) + ' &Omega;</text>' +
      '  <text x="358" y="28" text-anchor="middle" font-size="11" font-weight="700" fill="#0f766e">XC = ' + fmt(XC, 1) + ' &Omega;</text>' +
      '  <polygon points="270,139 258,145 270,151" fill="#0284c7"/>' +
      '  <text x="264" y="170" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0284c7">Impedance Z = ' + fmt(Z) + ' &Omega;  |  AC Current I = ' + fmt(I) + ' A</text>' +
      '</svg>';
    document.getElementById("rlc-svg-wrap").innerHTML = svg;
  }

  function solveRlc() {
    var V = parseFloat(rlcV.value);
    var f = parseFloat(rlcF.value);
    var R = parseFloat(rlcR.value);
    var LmH = parseFloat(rlcL.value);
    var CuF = parseFloat(rlcC.value);

    if ([V, f, R, LmH, CuF].some(function (n) { return isNaN(n) || n < 0; })) {
      showError(rlcError, "All RLC inputs must be non-negative numbers.");
      return;
    }
    showError(rlcError, "");

    var XL = 2 * Math.PI * f * (LmH * 1e-3);
    var XC = f > 0 && CuF > 0 ? 1 / (2 * Math.PI * f * (CuF * 1e-6)) : 0;
    var Xnet = XL - XC;
    var Z = Math.sqrt(R * R + Xnet * Xnet);
    var I = Z > 0 ? V / Z : 0;
    var phiRad = Z > 0 ? Math.atan2(Xnet, R) : 0;
    var phiDeg = (phiRad * 180) / Math.PI;
    var pf = Z > 0 ? R / Z : 0;
    var P = V * I * pf;
    var Q = V * I * Math.sin(phiRad);
    var S = V * I;

    var nature = "Idle (0 V)";
    if (Z > 0) {
      if (Math.abs(Xnet) < 1e-4) nature = "Resistive / Resonance (Unity PF)";
      else if (Xnet > 0) nature = "Inductive (Lagging PF)";
      else nature = "Capacitive (Leading PF)";
    }

    document.getElementById("out-rlc-z").textContent = fmt(Z) + " \u03A9";
    document.getElementById("out-rlc-i").textContent = fmt(I) + " A";
    document.getElementById("out-rlc-pf").textContent = fmt(pf, 3);
    document.getElementById("out-rlc-phi").textContent = fmt(phiDeg) + "\u00B0";
    document.getElementById("out-rlc-nature").textContent = nature;

    document.getElementById("rlc-tbody").innerHTML =
      "<tr><td>X<sub>L</sub> (Inductive)</td><td>" + fmt(XL) + " &Omega;</td><td>Active Power (P)</td><td>" + fmt(P) + " W</td></tr>" +
      "<tr><td>X<sub>C</sub> (Capacitive)</td><td>" + fmt(XC) + " &Omega;</td><td>Reactive Power (Q)</td><td>" + fmt(Q) + " VAR</td></tr>" +
      "<tr><td>Net Reactance (X)</td><td>" + fmt(Xnet) + " &Omega;</td><td>Apparent Power (S)</td><td>" + fmt(S) + " VA</td></tr>";

    var steps = [];
    if (V === 0 && Z === 0) {
      steps.push("Default state: all inputs are 0. Enter V, f, and R/L/C values or click 'Load Demo' to solve.");
    } else {
      steps.push("Reactances: X_L = 2\u03C0fL = " + fmt(XL) + " \u03A9,  X_C = " + (CuF > 0 && f > 0 ? "1/(2\u03C0fC) = " + fmt(XC) + " \u03A9." : "0.00 \u03A9 (no capacitor)."));
      steps.push("Impedance: Z = \u221A(R\u00B2 + (X_L - X_C)\u00B2) = " + fmt(Z) + " \u03A9.");
      steps.push("RMS Current: I = V / Z = " + fmt(V) + " / " + fmt(Z) + " = " + fmt(I) + " A.");
      steps.push("Power Factor: cos\u03C6 = R / Z = " + fmt(pf, 3) + " (" + nature + "), Active Power P = " + fmt(P) + " W.");
    }
    document.getElementById("rlc-steps").innerHTML = steps.map(function (s) { return "<li>" + s + "</li>"; }).join("");
    renderRlcSVG(V, f, R, XL, XC, I, Z);
  }

  document.getElementById("rlc-form").addEventListener("submit", function (e) {
    e.preventDefault();
    solveRlc();
  });

  document.getElementById("rlc-demo").addEventListener("click", function () {
    rlcV.value = "230";
    rlcF.value = "50";
    rlcR.value = "30";
    rlcL.value = "127.32";
    rlcC.value = "0";
    solveRlc();
  });

  document.getElementById("rlc-reset").addEventListener("click", function () {
    rlcV.value = "0";
    rlcF.value = "0";
    rlcR.value = "0";
    rlcL.value = "0";
    rlcC.value = "0";
    solveRlc();
  });

  // ==================== 3. AC POWER & PHASOR DIAGRAM ====================
  var powV = document.getElementById("pow-v");
  var powI = document.getElementById("pow-i");
  var powPhi = document.getElementById("pow-phi");
  var powError = document.getElementById("power-error");

  function renderPowerSVG(V, I, phiDeg, P, Q, S) {
    var rad = (phiDeg * Math.PI) / 180;
    var hasData = V > 0 && I > 0;
    // Left: Phasor Diagram centered at (110, 105)
    var ix = 110 + 72 * Math.cos(-rad);
    var iy = 105 - 72 * Math.sin(-rad);
    // Right: Power Triangle anchored at (255, 145)
    var baseLen = hasData ? Math.max(20, 150 * Math.cos(rad)) : 0;
    var hLen = hasData ? 110 * Math.sin(rad) : 0;
    var tx = 255 + baseLen;
    var ty = 145 - hLen;

    var triSVG = hasData
      ? '<polygon points="255,145 ' + tx.toFixed(1) + ',145 ' + tx.toFixed(1) + ',' + ty.toFixed(1) + '" fill="#e0f2fe" stroke="#1e3a8a" stroke-width="2.2"/>' +
        '<text x="' + (255 + baseLen / 2).toFixed(1) + '" y="164" text-anchor="middle" font-size="11" font-weight="700" fill="#0369a1">P = ' + fmt(P, 1) + ' W</text>' +
        '<text x="' + (tx + 6).toFixed(1) + '" y="' + (145 - hLen / 2).toFixed(1) + '" font-size="10.5" font-weight="700" fill="#b45309">Q=' + fmt(Q, 1) + '</text>' +
        '<text x="' + (255 + baseLen / 2 - 14).toFixed(1) + '" y="' + (145 - hLen / 2 - 8).toFixed(1) + '" text-anchor="middle" font-size="11" font-weight="700" fill="#1e3a8a">S=' + fmt(S, 1) + ' VA</text>'
      : '<text x="345" y="108" text-anchor="middle" font-size="11.5" font-weight="600" fill="#64748b">Enter V &amp; I &gt; 0 to draw</text>';

    var phasorSVG = hasData
      ? '<line x1="110" y1="105" x2="190" y2="105" stroke="#1e3a8a" stroke-width="2.8"/>' +
        '<polygon points="186,100 196,105 186,110" fill="#1e3a8a"/>' +
        '<text x="194" y="96" font-size="11" font-weight="700" fill="#1e3a8a">V</text>' +
        '<line x1="110" y1="105" x2="' + ix.toFixed(1) + '" y2="' + iy.toFixed(1) + '" stroke="#d97706" stroke-width="2.6"/>' +
        '<circle cx="' + ix.toFixed(1) + '" cy="' + iy.toFixed(1) + '" r="3.5" fill="#d97706"/>' +
        '<text x="' + (ix + 6).toFixed(1) + '" y="' + (iy + 4).toFixed(1) + '" font-size="11" font-weight="700" fill="#b45309">I (&phi;=' + fmt(phiDeg, 1) + '&deg;)</text>'
      : '<text x="115" y="108" text-anchor="middle" font-size="11.5" font-weight="600" fill="#64748b">0 V / 0 A</text>';

    var svg =
      '<svg viewBox="0 0 475 190" width="475" height="190" xmlns="http://www.w3.org/2000/svg">' +
      '  <rect x="0" y="0" width="475" height="190" rx="8" fill="#ffffff"/>' +
      '  <line x1="228" y1="14" x2="228" y2="176" stroke="#e2e8f0" stroke-width="1.5"/>' +
      '  <text x="115" y="24" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1e3a8a">Phasor Diagram (V &amp; I)</text>' +
      '  <text x="350" y="24" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1e3a8a">Power Triangle (P, Q, S)</text>' +
      '  <!-- Phasor crosshairs -->' +
      '  <line x1="35" y1="105" x2="205" y2="105" stroke="#cbd5e1" stroke-width="1"/>' +
      '  <line x1="110" y1="36" x2="110" y2="172" stroke="#cbd5e1" stroke-width="1"/>' +
      phasorSVG +
      triSVG +
      '</svg>';
    document.getElementById("power-svg-wrap").innerHTML = svg;
  }

  function calculatePower() {
    var V = parseFloat(powV.value);
    var I = parseFloat(powI.value);
    var phi = parseFloat(powPhi.value);

    if (isNaN(V) || isNaN(I) || isNaN(phi) || V < 0 || I < 0 || phi < -90 || phi > 90) {
      showError(powError, "Enter V >= 0, I >= 0, and Phase Angle between -90\u00B0 and +90\u00B0.");
      return;
    }
    showError(powError, "");

    var rad = (phi * Math.PI) / 180;
    var S = V * I;
    var pf = V > 0 && I > 0 ? Math.cos(rad) : 0;
    var P = S * Math.cos(rad);
    var Q = S * Math.sin(rad);

    var pType = "Idle (0 VA)";
    if (S > 0) {
      if (Math.abs(phi) < 1e-4) pType = "Unity Power Factor";
      else if (phi > 0) pType = "Lagging (Inductive)";
      else pType = "Leading (Capacitive)";
    }

    document.getElementById("out-pow-p").textContent = fmt(P) + " W";
    document.getElementById("out-pow-q").textContent = fmt(Q) + " VAR";
    document.getElementById("out-pow-s").textContent = fmt(S) + " VA";
    document.getElementById("out-pow-pf").textContent = fmt(pf, 3);
    document.getElementById("out-pow-type").textContent = pType;

    var steps = [];
    if (S === 0) {
      steps.push("Default state: V = 0 V, I = 0 A. Enter values or click 'Load Demo' to compute AC power.");
    } else {
      steps.push("Apparent Power: S = V \u00D7 I = " + fmt(V) + " \u00D7 " + fmt(I) + " = " + fmt(S) + " VA.");
      steps.push("Active (True) Power: P = VI cos(" + fmt(phi) + "\u00B0) = " + fmt(P) + " W.");
      steps.push("Reactive Power: Q = VI sin(" + fmt(phi) + "\u00B0) = " + fmt(Q) + " VAR.");
      steps.push("Verification: \u221A(P\u00B2 + Q\u00B2) = " + fmt(Math.sqrt(P * P + Q * Q)) + " VA = S.");
    }
    document.getElementById("power-steps").innerHTML = steps.map(function (s) { return "<li>" + s + "</li>"; }).join("");
    renderPowerSVG(V, I, phi, P, Q, S);
  }

  document.getElementById("power-form").addEventListener("submit", function (e) {
    e.preventDefault();
    calculatePower();
  });

  document.getElementById("power-demo").addEventListener("click", function () {
    powV.value = "230";
    powI.value = "5";
    powPhi.value = "36.87";
    calculatePower();
  });

  document.getElementById("power-reset").addEventListener("click", function () {
    powV.value = "0";
    powI.value = "0";
    powPhi.value = "0";
    calculatePower();
  });

  // ==================== 4. AC UNIT CONVERTER ====================
  var unitDefs = {
    F: [
      { label: "Hertz (Hz)", factor: 1 },
      { label: "Kilohertz (kHz)", factor: 1e3 },
      { label: "Megahertz (MHz)", factor: 1e6 }
    ],
    L: [
      { label: "Henry (H)", factor: 1 },
      { label: "Millihenry (mH)", factor: 1e-3 },
      { label: "Microhenry (\u00B5H)", factor: 1e-6 }
    ],
    C: [
      { label: "Farad (F)", factor: 1 },
      { label: "Millifarad (mF)", factor: 1e-3 },
      { label: "Microfarad (\u00B5F)", factor: 1e-6 }
    ]
  };

  var convType = document.getElementById("conv-type");
  var convVal = document.getElementById("conv-val");
  var convUnit = document.getElementById("conv-unit");
  var convResults = document.getElementById("conv-results");

  function populateConvUnits() {
    var list = unitDefs[convType.value];
    convUnit.innerHTML = list.map(function (u, idx) {
      return '<option value="' + idx + '">' + u.label + "</option>";
    }).join("");
    updateConversion();
  }

  function updateConversion() {
    var list = unitDefs[convType.value];
    var raw = parseFloat(convVal.value);
    var idx = parseInt(convUnit.value, 10) || 0;
    if (isNaN(raw)) raw = 0;
    var baseVal = raw * list[idx].factor;

    convResults.innerHTML = list.map(function (u) {
      var converted = baseVal / u.factor;
      var display = Math.abs(converted) >= 1e5 || (Math.abs(converted) > 0 && Math.abs(converted) < 1e-3)
        ? converted.toExponential(3)
        : Number(converted.toFixed(4)).toString();
      return (
        '<div class="kpi-box">' +
        '  <span class="kpi-label">' + u.label + "</span>" +
        '  <strong class="kpi-value">' + display + "</strong>" +
        "</div>"
      );
    }).join("");
  }

  convType.addEventListener("change", populateConvUnits);
  convVal.addEventListener("input", updateConversion);
  convUnit.addEventListener("change", updateConversion);

  // -------------------- INITIALIZE ON LOAD (ALL 0) --------------------
  calculateWave();
  solveRlc();
  calculatePower();
  populateConvUnits();
})();
