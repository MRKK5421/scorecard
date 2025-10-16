const startMatchBtn = document.getElementById("startMatchBtn");
const oversInput = document.getElementById("oversInput");
const innings1Btn = document.getElementById("innings1Btn");
const innings2Btn = document.getElementById("innings2Btn");
const inningsTitle = document.getElementById("inningsTitle");
const scoreDisplay = document.getElementById("scoreDisplay");
const overDisplay = document.getElementById("overDisplay");
const targetDisplay = document.getElementById("targetDisplay");
const matchResult = document.getElementById("matchResult");
const buttons = document.querySelectorAll(".buttons button");
const overList = document.getElementById("overList");
const restartBtn = document.getElementById("restartBtn");

let totalOvers = 0;
let currentInnings = 1;
let targetScore = null;
let matchEnded = false;

let inningsData = {
  1: { runs: 0, wickets: 0, balls: 0, overs: [], currentOver: [] },
  2: { runs: 0, wickets: 0, balls: 0, overs: [], currentOver: [] }
};

// Start match
startMatchBtn.addEventListener("click", () => {
  totalOvers = parseInt(oversInput.value);
  if (!totalOvers || totalOvers <= 0) {
    alert("Please enter valid overs (1–20)");
    return;
  }
  alert(`Match started for ${totalOvers} overs!`);
  oversInput.disabled = true;
  startMatchBtn.disabled = true;
});

// Switch innings
innings1Btn.addEventListener("click", () => switchInnings(1));
innings2Btn.addEventListener("click", () => switchInnings(2));

function switchInnings(num) {
  currentInnings = num;
  innings1Btn.classList.toggle("active", num === 1);
  innings2Btn.classList.toggle("active", num === 2);
  inningsTitle.textContent = `Innings ${num}`;
  matchResult.style.display = "none";
  updateDisplay();
}

buttons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const run = btn.dataset.run;
    const type = btn.dataset.type;
    addScore(run, type);
  });
});

function addScore(run, type) {
  if (matchEnded) return; // stop scoring if match over

  const inn = inningsData[currentInnings];

  if (inn.overs.length >= totalOvers) {
    alert("Innings over!");
    if (currentInnings === 1 && !targetScore) {
      targetScore = inn.runs + 1;
      alert(`Target set for Innings 2: ${targetScore}`);
      targetDisplay.textContent = `Target: ${targetScore}`;
    }
    checkResult();
    return;
  }

  if (type === "wide" || type === "noball") {
    inn.runs += 1;
    inn.currentOver.push(type.toUpperCase());
  } else if (type === "out") {
    inn.wickets += 1;
    inn.currentOver.push("W");
    inn.balls++;
  } else if (type === "dot") {
    inn.currentOver.push("•");
    inn.balls++;
  } else if (run) {
    inn.runs += parseInt(run);
    inn.currentOver.push(run);
    inn.balls++;
  }

  if (inn.balls % 6 === 0 && type !== "wide" && type !== "noball") {
    inn.overs.push(inn.currentOver);
    inn.currentOver = [];
  }

  updateDisplay();
  checkResult();
}

function updateDisplay() {
  const inn = inningsData[currentInnings];
  const completedOvers = Math.floor(inn.balls / 6);
  const remainingBalls = inn.balls % 6;

  scoreDisplay.textContent = `Score: ${inn.runs} / ${inn.wickets}`;
  overDisplay.textContent = `Overs: ${completedOvers}.${remainingBalls}`;

  if (currentInnings === 2 && targetScore) {
    targetDisplay.textContent = `Target: ${targetScore}`;
  } else {
    targetDisplay.textContent = "";
  }

  overList.innerHTML = "";
  inn.overs.forEach((over, i) => {
    const li = document.createElement("li");
    li.textContent = `Over ${i + 1}: ${over.join("  ")}`;
    overList.appendChild(li);
  });

  if (inn.currentOver.length > 0) {
    const li = document.createElement("li");
    li.textContent = `Current Over: ${inn.currentOver.join("  ")}`;
    overList.appendChild(li);
  }
}

function checkResult() {
  const inn1 = inningsData[1];
  const inn2 = inningsData[2];

  // set target when innings 1 completes
  if (!targetScore && currentInnings === 1 && inn1.balls >= totalOvers * 6) {
    targetScore = inn1.runs + 1;
    alert(`Target set for Innings 2: ${targetScore}`);
    targetDisplay.textContent = `Target: ${targetScore}`;
  }

  if (!targetScore || currentInnings !== 2) return;

  // if innings 2 reaches or passes target
  if (inn2.runs >= targetScore) {
    matchResult.textContent = "🏆 Innings 2 WON the match!";
    matchResult.style.color = "#00ff80";
    matchResult.style.display = "block";
    matchEnded = true;
    return;
  }

  // if innings 2 completes all overs and still short
  if (inn2.overs.length >= totalOvers && inn2.runs < targetScore) {
    matchResult.textContent = "🏆 Innings 1 WON the match!";
    matchResult.style.color = "#ff4b2b";
    matchResult.style.display = "block";
    matchEnded = true;
    return;
  }
}

// Restart match
restartBtn.addEventListener("click", () => {
  if (confirm("Are you sure you want to restart the match?")) {
    totalOvers = 0;
    currentInnings = 1;
    targetScore = null;
    matchEnded = false;
    inningsData = {
      1: { runs: 0, wickets: 0, balls: 0, overs: [], currentOver: [] },
      2: { runs: 0, wickets: 0, balls: 0, overs: [], currentOver: [] }
    };
    oversInput.disabled = false;
    oversInput.value = "";
    startMatchBtn.disabled = false;
    innings1Btn.classList.add("active");
    innings2Btn.classList.remove("active");
    inningsTitle.textContent = "Innings 1";
    scoreDisplay.textContent = "Score: 0 / 0";
    overDisplay.textContent = "Overs: 0.0";
    targetDisplay.textContent = "";
    overList.innerHTML = "";
    matchResult.style.display = "none";
  }
});
