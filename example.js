const sample = document.querySelector(".sample");
const text = sample.querySelector("span");
const output = document.querySelector("output");
const wrap = document.querySelector("#wrap");
function render() {
  const overflow = Math.max(0, text.scrollWidth - text.clientWidth);
  output.textContent = overflow
    ? "Clipped by " + overflow + " px"
    : "Text fits";
  wrap.textContent = sample.classList.contains("wrap")
    ? "Undo preview"
    : "Preview wrapping";
}
wrap.addEventListener("click", () => {
  sample.classList.toggle("wrap");
  render();
});
document.querySelector("#next").addEventListener("click", () => {
  const labels = [
    "Review subscription preferences",
    "Änderungen bestätigen",
    "配送先のご住所をご確認ください",
    "Continue to secure checkout",
  ];
  text.textContent =
    labels[(labels.indexOf(text.textContent) + 1) % labels.length];
  render();
});
new ResizeObserver(render).observe(text);
render();
