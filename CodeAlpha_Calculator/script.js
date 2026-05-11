const screen = document.getElementById("screen");
const historyBox = document.getElementById("history");
const buttons = document.querySelectorAll(".btn");
const themeBtn = document.getElementById("themeBtn");

let expression = "";
let resultShown = false;

function updateScreen(value) {
  screen.value = value || "0";
}

function formatExpression(exp) {
  return exp
    .replaceAll("*", "×")
    .replaceAll("/", "÷")
    .replaceAll("-", "−");
}

function isOperator(value) {
  return ["+", "-", "*", "/"].includes(value);
}

function addValue(value) {
  if (resultShown && !isOperator(value)) {
    expression = "";
    resultShown = false;
  }

  if (value === ".") {
    const parts = expression.split(/[+\-*/]/);
    const lastNumber = parts[parts.length - 1];

    if (lastNumber.includes(".")) return;
    if (lastNumber === "") {
      expression += "0";
    }
  }

  if (isOperator(value)) {
    if (expression === "" && value !== "-") return;

    const lastChar = expression.slice(-1);
    if (isOperator(lastChar)) {
      expression = expression.slice(0, -1);
    }

    resultShown = false;
  }

  expression += value;
  updateScreen(formatExpression(expression));
}

function clearScreen() {
  expression = "";
  historyBox.textContent = "";
  updateScreen("0");
  resultShown = false;
}

function backspace() {
  expression = expression.slice(0, -1);
  updateScreen(formatExpression(expression));
}

function calculate() {
  if (expression === "") return;

  const lastChar = expression.slice(-1);
  if (isOperator(lastChar)) {
    expression = expression.slice(0, -1);
  }

  try {
    const result = Function(`"use strict"; return (${expression})`)();

    if (!isFinite(result)) {
      updateScreen("Error");
      expression = "";
      return;
    }

    historyBox.textContent = `${formatExpression(expression)} =`;
    expression = Number(result.toFixed(10)).toString();
    updateScreen(expression);
    resultShown = true;
  } catch {
    updateScreen("Error");
    expression = "";
  }
}

function percentage() {
  if (expression === "") return;

  try {
    const result = Function(`"use strict"; return (${expression})`)() / 100;
    historyBox.textContent = `${formatExpression(expression)}% =`;
    expression = Number(result.toFixed(10)).toString();
    updateScreen(expression);
    resultShown = true;
  } catch {
    updateScreen("Error");
    expression = "";
  }
}

function plusMinus() {
  if (expression === "") return;

  try {
    const result = Function(`"use strict"; return (${expression})`)() * -1;
    expression = Number(result.toFixed(10)).toString();
    updateScreen(expression);
    resultShown = true;
  } catch {
    updateScreen("Error");
    expression = "";
  }
}

buttons.forEach((button) => {
  button.addEventListener("click", () => {
    const value = button.dataset.value;

    if (value === "clear") {
      clearScreen();
    } else if (value === "backspace") {
      backspace();
    } else if (value === "=") {
      calculate();
    } else if (value === "%") {
      percentage();
    } else if (value === "plusMinus") {
      plusMinus();
    } else {
      addValue(value);
    }
  });
});

document.addEventListener("keydown", (event) => {
  const key = event.key;

  if (!isNaN(key) || key === ".") {
    addValue(key);
  } else if (["+", "-", "*", "/"].includes(key)) {
    addValue(key);
  } else if (key === "Enter" || key === "=") {
    event.preventDefault();
    calculate();
  } else if (key === "Backspace") {
    backspace();
  } else if (key === "Escape") {
    clearScreen();
  } else if (key === "%") {
    percentage();
  }
});

themeBtn.addEventListener("click", () => {
  document.body.classList.toggle("light");

  if (document.body.classList.contains("light")) {
    themeBtn.textContent = "☀️";
  } else {
    themeBtn.textContent = "🌙";
  }
});