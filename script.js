const GOOD = "good";
const BAD = "bad";

function getDayKey(dateStr) {
  return "day_" + dateStr;
}

function saveState(dateStr, state) {
  localStorage.setItem(getDayKey(dateStr), state);
}

function getState(dateStr) {
  return localStorage.getItem(getDayKey(dateStr));
}

function toDateStr(date) {
  return date.toISOString().split("T")[0];
}

window.onload = () => {
  document.getElementById("generateBtn").addEventListener("click", generate);

  const start = localStorage.getItem("start");
  const end = localStorage.getItem("end");

  if (start && end) {
    document.getElementById("startDate").value = start;
    document.getElementById("endDate").value = end;
    generate();
  }
};

function generate() {
  const startVal = document.getElementById("startDate").value;
  const endVal = document.getElementById("endDate").value;
  const grid = document.getElementById("grid");

  if (!startVal || !endVal) {
    alert("Select both dates");
    return;
  }

  localStorage.setItem("start", startVal);
  localStorage.setItem("end", endVal);

  grid.innerHTML = "";

  const start = new Date(startVal);
  const end = new Date(endVal);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayStr = toDateStr(today);

  const totalDays = Math.floor((end - start) / (1000 * 60 * 60 * 24)) + 1;
  document.getElementById("totalDays").innerText = "Total Days: " + totalDays;

  let passed = 0;
  let current = new Date(start);
  let day = 1;

  while (current <= end) {
    current.setHours(0, 0, 0, 0);
    const dateStr = toDateStr(current);
    const savedState = getState(dateStr);
    const isPast = current < today;
    const isToday = dateStr === todayStr;

    const card = document.createElement("div");
    card.className = "card";
    card.style.animationDelay = day * 0.05 + "s";

    let groupSize = Math.ceil(totalDays / 5);
    let group = Math.ceil(day / groupSize);
    if (group > 5) group = 5;

    let rgb, speed;
    switch (group) {
      case 1:
        rgb = "30,144,255";
        speed = "6s";
        break;
      case 2:
        rgb = "46,213,115";
        speed = "5s";
        break;
      case 3:
        rgb = "241,196,15";
        speed = "4s";
        break;
      case 4:
        rgb = "255,159,67";
        speed = "3s";
        break;
      case 5:
        rgb = "255,71,87";
        speed = "2s";
        break;
    }

    card.style.setProperty("--rgb", rgb);
    card.style.setProperty("--speed", speed);

    let icon = "⏳";
    if (isPast) {
      card.classList.add("past");
      icon = "❌";
      passed++;
    } else if (isToday) {
      card.classList.add("today");
      icon = "📍";
    }

    if (savedState === GOOD) card.classList.add("state-good");
    else if (savedState === BAD) card.classList.add("state-bad");

    const buttonsDisabled = !isToday;

    card.innerHTML = `
      <div style="font-weight:600">Day ${day}</div>
      <div style="font-size:12px;margin-top:4px">${current.toDateString()}</div>
      <div style="font-size:18px;margin-top:6px">${icon}</div>
      <div class="card-actions">
        <button class="action-btn good-btn ${savedState === GOOD ? "active" : ""}" data-date="${dateStr}" data-state="good" title="Good day" ${buttonsDisabled ? "disabled" : ""}>
          <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="10"/>
            <path d="M8 14s1.5 2 4 2 4-2 4-2"/>
            <line x1="9" y1="9" x2="9.01" y2="9"/>
            <line x1="15" y1="9" x2="15.01" y2="9"/>
          </svg>
        </button>
        <button class="action-btn bad-btn ${savedState === BAD ? "active" : ""}" data-date="${dateStr}" data-state="bad" title="Bad day" ${buttonsDisabled ? "disabled" : ""}>
          <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="10"/>
            <path d="M16 16s-1.5-2-4-2-4 2-4 2"/>
            <line x1="9" y1="9" x2="9.01" y2="9"/>
            <line x1="15" y1="9" x2="15.01" y2="9"/>
          </svg>
        </button>
      </div>
    `;

    card.querySelectorAll(".action-btn:not([disabled])").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const date = btn.dataset.date;
        const state = btn.dataset.state;
        const current = getState(date);

        if (current === state) {
          localStorage.removeItem(getDayKey(date));
          card.classList.remove("state-good", "state-bad");
          card
            .querySelectorAll(".action-btn")
            .forEach((b) => b.classList.remove("active"));
        } else {
          saveState(date, state);
          card.classList.remove("state-good", "state-bad");
          card.classList.add(state === GOOD ? "state-good" : "state-bad");
          card
            .querySelectorAll(".action-btn")
            .forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
        }
      });
    });

    grid.appendChild(card);
    current.setDate(current.getDate() + 1);
    day++;
  }

  let remaining = totalDays - passed;
  document.getElementById("remainingDays").innerText =
    "Remaining: " + remaining;

  let percent = (passed / totalDays) * 100;
  document.getElementById("progressFill").style.width = percent + "%";

  if (remaining / totalDays <= 0.1) {
    document.body.classList.add("danger");
  } else {
    document.body.classList.remove("danger");
  }
}
