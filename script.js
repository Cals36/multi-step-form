// Monthly prices only: yearly billing is always 10x (two months free)
const plans = [
  { id: "arcade", name: "Arcade", price: 9 },
  { id: "advanced", name: "Advanced", price: 12 },
  { id: "pro", name: "Pro", price: 15 },
];
const addOns = [
  { id: "online", name: "Online service", text: "Access to multiplayer games", price: 1 },
  { id: "storage", name: "Larger storage", text: "Extra 1TB of cloud save", price: 2 },
  { id: "profile", name: "Customizable profile", text: "Custom theme on your profile", price: 2 },
];

const $ = (selector) => document.querySelector(selector);
const form = $("form");
const sections = document.querySelectorAll(".step");
let step = 0;

const yearly = () => $("#yearly").checked;
const price = (monthly) => `$${yearly() ? monthly * 10 : monthly}/${yearly() ? "yr" : "mo"}`;
const chosenPlan = () => plans.find((p) => p.id === form.elements.plan.value);
const chosenAddOns = () => addOns.filter((a) => $(`#${a.id}`).checked);

// Built once so selections survive moving between steps
$("#plans").innerHTML = plans.map((p) => `
  <label class="option plan"><input type="radio" name="plan" value="${p.id}">
    <img src="assets/images/icon-${p.id}.svg" alt="">
    <span><strong>${p.name}</strong><span data-price="${p.price}"></span><i>2 months free</i></span>
  </label>`).join("");
$("#addons").innerHTML = addOns.map((a) => `
  <label class="option"><input type="checkbox" id="${a.id}">
    <span><strong>${a.name}</strong><span>${a.text}</span></span>
    <span class="cost" data-price="${a.price}" data-plus="+"></span>
  </label>`).join("");

function updatePrices() {
  document.querySelectorAll("[data-price]").forEach((el) => {
    el.textContent = (el.dataset.plus || "") + price(Number(el.dataset.price));
  });
  form.classList.toggle("is-yearly", yearly());
}

function renderSummary() {
  const plan = chosenPlan();
  const extras = chosenAddOns();
  const total = extras.reduce((sum, a) => sum + a.price, plan.price);
  $("#summary").innerHTML = `
    <div class="box">
      <div class="row main"><span><strong>${plan.name} (${yearly() ? "Yearly" : "Monthly"})</strong>
        <button type="button" id="change">Change</button></span><strong>${price(plan.price)}</strong></div>
      ${extras.map((a) => `<div class="row"><span>${a.name}</span><span>+${price(a.price)}</span></div>`).join("")}
    </div>
    <div class="row total"><span>Total (per ${yearly() ? "year" : "month"})</span><strong>${price(total)}</strong></div>`;
  $("#change").onclick = () => show(1);
}

function show(index) {
  step = index;
  sections.forEach((s, i) => (s.hidden = i !== step));
  // The thank-you screen keeps step 4 highlighted
  document.querySelectorAll(".steps li").forEach((li, i) => {
    li.classList.toggle("active", i === Math.min(step, 3));
  });
  if (step === 3) renderSummary();
  $("#error").textContent = "";
  $("#back").style.visibility = step === 0 ? "hidden" : "visible";
  $("#next").textContent = step === 3 ? "Confirm" : "Next Step";
  $("#next").classList.toggle("confirm", step === 3);
  $("nav").hidden = step === 4;
  sections[step].querySelector("h1").focus();
}

// Shows a message beside one field and returns whether it passed
function checkField(input) {
  const value = input.value.trim();
  let message = "";
  if (!value) message = "This field is required";
  else if (input.name === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) message = "Enter a valid email";
  else if (input.name === "phone" && !/^\+?[\d\s()-]{7,}$/.test(value)) message = "Enter a valid phone number";
  $(`#e-${input.name}`).textContent = message;
  input.setAttribute("aria-invalid", Boolean(message));
  return !message;
}

function isValid() {
  if (step === 0) {
    // map() checks every field, so all errors appear at once
    const inputs = [...sections[0].querySelectorAll("input")];
    const results = inputs.map(checkField);
    if (results.includes(false)) inputs[results.indexOf(false)].focus();
    return !results.includes(false);
  }
  if (step === 1 && !chosenPlan()) {
    $("#error").textContent = "Please select a plan";
    return false;
  }
  return true;
}

// Submit covers both the button and the Enter key
form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (step < 4 && isValid()) show(step + 1);
});
$("#back").onclick = () => show(step - 1);
form.addEventListener("change", () => {
  updatePrices();
  $("#error").textContent = "";
});
form.addEventListener("input", (event) => {
  if (event.target.getAttribute("aria-invalid") === "true") checkField(event.target);
});

updatePrices();
document.querySelector(".steps li").classList.add("active");
$("#back").style.visibility = "hidden";
