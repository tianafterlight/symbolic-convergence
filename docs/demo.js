"use strict";
(() => {
  const input = document.getElementById("bits");
  const pathA = document.getElementById("path-a");
  const pathB = document.getElementById("path-b");
  const result = document.getElementById("demo-result");
  function render() {
    const bits = input.value;
    if (!/^[01]{0,24}$/.test(bits)) {
      input.setAttribute("aria-invalid", "true");
      pathA.textContent = "—";
      pathB.textContent = "—";
      result.textContent = "Enter up to 24 binary digits (0 or 1).";
      return;
    }
    input.removeAttribute("aria-invalid");
    let state = 0;
    const a = ["even"];
    const b = ["q7"];
    for (const bit of bits) {
      if (bit === "1") state = 1 - state;
      a.push(state === 0 ? "even" : "odd");
      b.push(state === 0 ? "q7" : "q2");
    }
    pathA.textContent = a.join(" → ");
    pathB.textContent = b.join(" → ");
    result.textContent = "Both " + (state === 0 ? "accept" : "reject") +
      " · " + (bits.length ? bits.length + " input bits" : "empty input") +
      " · mapping: even ↔ q7, odd ↔ q2";
  }
  input.addEventListener("input", render);
  render();
})();
