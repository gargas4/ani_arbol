const startBtn = document.getElementById("startBtn");
const progressBar = document.getElementById("progressBar");
const scanText = document.getElementById("scanText");

const modalOverlay = document.getElementById("modalOverlay");
const modalTitle = document.getElementById("modalTitle");
const modalText = document.getElementById("modalText");
const modalYes = document.getElementById("modalYes");
const modalNo = document.getElementById("modalNo");

const coupleSection = document.getElementById("coupleSection");
const treeSection = document.getElementById("treeSection");
const familySection = document.getElementById("familySection");

const marryBtn = document.getElementById("marryBtn");
const resetBtn = document.getElementById("resetBtn");

const familyLine = document.getElementById("familyLine");
const childrenNodes = document.getElementById("childrenNodes");
const finalMessage = document.getElementById("finalMessage");
const bgMusic = document.getElementById("bgMusic");
const musicBtn = document.getElementById("musicBtn");

let modalMode = "couple";
let noClicks = 0;

startBtn.addEventListener("click", startSimulation);
marryBtn.addEventListener("click", showMarriageModal);
resetBtn.addEventListener("click", resetMultiverse);
musicBtn.addEventListener("click", () => {
  playBackgroundMusic();
});

modalYes.addEventListener("click", handleModalYes);
modalNo.addEventListener("click", handleModalNo);
modalNo.addEventListener("mouseenter", moveNoButton);

playBackgroundMusic();

function playBackgroundMusic(showButtonOnBlock = true) {
  if (!bgMusic) {
    return;
  }

  bgMusic.volume = 0.35;

  const playAttempt = bgMusic.play();

  if (playAttempt === undefined) {
    return;
  }

  playAttempt
    .then(() => {
      musicBtn.hidden = true;
    })
    .catch(() => {
      if (showButtonOnBlock && musicBtn) {
        musicBtn.hidden = false;
      }
    });
}

function startSimulation() {
  playBackgroundMusic();

  startBtn.disabled = true;
  startBtn.textContent = "Analizando...";
  scanText.textContent = "Analizando compatibilidad sospechosa...";

  let value = 0;

  const interval = setInterval(() => {
    value += Math.floor(Math.random() * 15) + 5;

    if (value >= 100) {
      value = 100;
      clearInterval(interval);

      scanText.textContent = "Resultado: sospechosamente compatibles.";
      startBtn.textContent = "Simulación lista";

      setTimeout(() => {
        showCoupleModal();
      }, 700);
    }

    progressBar.style.width = `${value}%`;
  }, 230);
}

function showCoupleModal() {
  modalMode = "couple";
  noClicks = 0;

  modalTitle.textContent = "Pregunta del multiverso";
  modalText.textContent =
    "¿Cómo se verían ustedes dos juntos si el universo se pusiera creativo?";

  modalYes.textContent = "Sí, muéstrame";
  modalNo.textContent = "No, me da miedo";

  resetNoButtonPosition();
  openModal();
}

function showMarriageModal() {
  modalMode = "marriage";
  noClicks = 0;

  modalTitle.textContent = "Advertencia seria";
  modalText.textContent =
    "Estás a punto de abrir una línea temporal donde estos dos se casan. ¿Continuamos?";

  modalYes.textContent = "Abrir línea temporal";
  modalNo.textContent = "Mejor no";

  resetNoButtonPosition();
  openModal();
}

function handleModalYes() {
  closeModal();

  if (modalMode === "couple") {
    revealCouple();
    return;
  }

  if (modalMode === "marriage") {
    revealFamily();
  }
}

function handleModalNo() {
  noClicks++;

  if (modalMode === "couple") {
    handleCoupleNo();
    return;
  }

  if (modalMode === "marriage") {
    handleMarriageNo();
  }
}

function handleCoupleNo() {
  if (noClicks === 1) {
    modalText.textContent =
      "Respuesta inválida. El universo no acepta cobardía.";

    modalNo.textContent = "No insistas";
    return;
  }

  if (noClicks === 2) {
    modalText.textContent =
      "Demasiado tarde. La simulación ya tomó sus propias decisiones.";

    modalNo.textContent = "Ok, ya entendí";
    return;
  }

  closeModal();
  revealCouple();
}

function handleMarriageNo() {
  if (noClicks === 1) {
    modalText.textContent =
      "El algoritmo ya compró el anillo. No hay vuelta atrás.";

    modalNo.textContent = "Qué intenso";
    return;
  }

  closeModal();
  revealFamily();
}

function revealCouple() {
  coupleSection.classList.add("active");
  treeSection.classList.add("active");

  createConfetti();

  setTimeout(() => {
    coupleSection.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  }, 200);
}

function revealFamily() {
  familySection.classList.add("active");
  familyLine.classList.add("active");
  childrenNodes.classList.add("active");
  finalMessage.classList.add("active");

  marryBtn.style.display = "none";

  createConfetti();

  setTimeout(() => {
    familySection.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  }, 200);
}

function resetMultiverse() {
  progressBar.style.width = "0%";

  scanText.textContent = "Esperando autorización para iniciar el análisis...";

  startBtn.disabled = false;
  startBtn.textContent = "Iniciar simulación";

  coupleSection.classList.remove("active");
  treeSection.classList.remove("active");
  familySection.classList.remove("active");
  familyLine.classList.remove("active");
  childrenNodes.classList.remove("active");
  finalMessage.classList.remove("active");

  marryBtn.style.display = "inline-block";

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
}

function openModal() {
  modalOverlay.classList.add("active");
}

function closeModal() {
  modalOverlay.classList.remove("active");
}

function resetNoButtonPosition() {
  modalNo.style.transform = "translate(0, 0)";
}

function moveNoButton() {
  const x = Math.floor(Math.random() * 80) - 40;
  const y = Math.floor(Math.random() * 50) - 25;

  modalNo.style.transform = `translate(${x}px, ${y}px)`;
}

function createConfetti() {
  const colors = [
    "#ff3cac",
    "#784ba0",
    "#2b86c5",
    "#ffd166",
    "#ffffff"
  ];

  for (let i = 0; i < 90; i++) {
    const piece = document.createElement("div");

    piece.classList.add("confetti-piece");
    piece.style.left = `${Math.random() * 100}vw`;
    piece.style.background = colors[Math.floor(Math.random() * colors.length)];
    piece.style.animationDelay = `${Math.random() * 0.8}s`;
    piece.style.transform = `rotate(${Math.random() * 360}deg)`;

    document.body.appendChild(piece);

    setTimeout(() => {
      piece.remove();
    }, 3200);
  }
}
