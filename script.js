const INITIAL_COUNT = 8;

// Default Unsplash images
const DEFAULT_IMAGES = Array.from({ length: INITIAL_COUNT }, (_, i) =>
  `https://source.unsplash.com/600x800/?baby,cute&sig=${i+1}`
);

// Words of aspiration
const ASPIRATIONS = [
  "Dream big, little one 💖💙",
  "You are loved beyond measure ✨",
  "Tiny steps to mighty journeys 🚀",
  "Your smile lights the world 🌟",
  "Wonder awaits your curiosity 🌈",
  "Brave heart, gentle soul 💫",
  "Grow kind, shine bright 🌞",
  "The future is yours to paint 🎨"
];

const gallery = document.getElementById("gallery");
const addNewCardInput = document.getElementById("addNewCard");

// Load saved state
function loadGallery() {
  const saved = localStorage.getItem("babyGallery");
  return saved ? JSON.parse(saved) : {};
}

// Save state
function saveGallery(state) {
  localStorage.setItem("babyGallery", JSON.stringify(state));
}

// Build card
function makeCard(imgSrc, idx, aspiration) {
  const article = document.createElement("article");
  article.className = "card";
  article.dataset.flipped = "false";

  article.innerHTML = `
    <div class="flip">
      <div class="face front">
        <img id="photo-${idx}" src="${imgSrc}" alt="Cute baby ${idx+1}">
        <div class="controls">
          <label class="btn pink">
            Upload
            <input type="file" accept="image/*" data-upload="${idx}" hidden>
          </label>
          <button class="btn blue" data-flip="${idx}">Flip</button>
        </div>
      </div>
      <div class="face back">
        <p class="quote">${aspiration}</p>
        <button class="btn blue" data-unflip="${idx}">Back</button>
      </div>
    </div>
  `;
  return article;
}

// Render gallery
function render() {
  gallery.innerHTML = "";
  const saved = loadGallery();

  let allCards = saved.cards || DEFAULT_IMAGES.map((src, i) => ({
    src,
    aspiration: ASPIRATIONS[i % ASPIRATIONS.length]
  }));

  allCards.forEach((card, i) => {
    gallery.appendChild(makeCard(card.src, i, card.aspiration));
  });

  saved.cards = allCards;
  saveGallery(saved);
}
render();

// Flip logic
gallery.addEventListener("click", e => {
  if (e.target.matches("[data-flip]")) {
    e.target.closest(".card").dataset.flipped = "true";
  }
  if (e.target.matches("[data-unflip]")) {
    e.target.closest(".card").dataset.flipped = "false";
  }
});

// Upload per card
gallery.addEventListener("change", e => {
  if (!e.target.matches("input[type=file][data-upload]")) return;
  const idx = +e.target.dataset.upload;
  const file = e.target.files[0];
  if (!file || !file.type.startsWith("image/")) return;

  const reader = new FileReader();
  reader.onload = ev => {
    const saved = loadGallery();
    saved.cards[idx].src = ev.target.result;
    saveGallery(saved);
    render();
  };
  reader.readAsDataURL(file);
});

// Add new card
addNewCardInput.addEventListener("change", e => {
  const file = e.target.files[0];
  if (!file || !file.type.startsWith("image/")) return;

  const reader = new FileReader();
  reader.onload = ev => {
    const saved = loadGallery();
    const newCard = {
      src: ev.target.result,
      aspiration: ASPIRATIONS[Math.floor(Math.random() * ASPIRATIONS.length)]
    };
    saved.cards.push(newCard);
    saveGallery(saved);
    render();
  };
  reader.readAsDataURL(file);
});
