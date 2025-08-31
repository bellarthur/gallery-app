const INITIAL_COUNT = 8;
const CATEGORIES = ["babies", "adults", "videos", "memories"];

// Default Unsplash images for babies, adults, and memories
const DEFAULT_IMAGES = {
  babies: Array.from({ length: INITIAL_COUNT }, (_, i) =>
    `https://source.unsplash.com/600x800/?baby,cute&sig=${i+1}`
  ),
  adults: Array.from({ length: INITIAL_COUNT }, (_, i) =>
    `https://source.unsplash.com/600x800/?adult,portrait&sig=${i+1}`
  ),
  videos: [], // No default videos
  memories: Array.from({ length: INITIAL_COUNT }, (_, i) =>
    `https://source.unsplash.com/600x800/?family,memory&sig=${i+1}`
  )
};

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
const categorySelect = document.getElementById("categorySelect");
const categoryButtons = document.querySelectorAll(".category-nav .btn");

// Track current category
let currentCategory = "babies";

// Load saved state
function loadGallery() {
  const saved = localStorage.getItem("babyGallery");
  return saved
    ? JSON.parse(saved)
    : {
        cards: {
          babies: DEFAULT_IMAGES.babies.map((src, i) => ({
            src,
            aspiration: ASPIRATIONS[i % ASPIRATIONS.length],
            type: "image"
          })),
          adults: DEFAULT_IMAGES.adults.map((src, i) => ({
            src,
            aspiration: ASPIRATIONS[i % ASPIRATIONS.length],
            type: "image"
          })),
          videos: [],
          memories: DEFAULT_IMAGES.memories.map((src, i) => ({
            src,
            aspiration: ASPIRATIONS[i % ASPIRATIONS.length],
            type: "image"
          }))
        }
      };
}

// Save state
function saveGallery(state) {
  localStorage.setItem("babyGallery", JSON.stringify(state));
}

// Build card (handles both images and videos)
function makeCard(item, idx, category) {
  const article = document.createElement("article");
  article.className = "card";
  article.dataset.flipped = "false";

  const media = item.type === "video"
    ? `<video id="media-${category}-${idx}" src="${item.src}" controls alt="Video ${idx+1}"></video>`
    : `<img id="media-${category}-${idx}" src="${item.src}" alt="${category} ${idx+1}">`;

  article.innerHTML = `
    <div class="flip">
      <div class="face front">
        ${media}
        <div class="controls">
          <label class="btn pink">
            Upload
            <input type="file" accept="${item.type === 'video' ? 'video/*' : 'image/*'}" data-upload="${idx}" data-category="${category}" hidden>
          </label>
          <button class="btn blue" data-flip="${idx}" data-category="${category}">Flip</button>
        </div>
      </div>
      <div class="face back">
        <p class="quote">${item.aspiration}</p>
        <button class="btn blue" data-unflip="${idx}" data-category="${category}">Back</button>
      </div>
    </div>
  `;
  return article;
}

// Render gallery for the current category
function render() {
  gallery.innerHTML = "";
  const saved = loadGallery();
  const allCards = saved.cards[currentCategory] || [];

  allCards.forEach((card, i) => {
    gallery.appendChild(makeCard(card, i, currentCategory));
  });

  // Update active category button
  categoryButtons.forEach(btn => {
    btn.classList.toggle("active", btn.dataset.category === currentCategory);
  });
}
render();

// Flip logic
gallery.addEventListener("click", e => {
  const card = e.target.closest(".card");
  if (!card) return;

  if (e.target.matches("[data-flip]")) {
    card.dataset.flipped = "true";
  } else if (e.target.matches("[data-unflip]")) {
    card.dataset.flipped = "false";
  }
});

// Category selection
categoryButtons.forEach(btn => {
  btn.addEventListener("click", () => {
    currentCategory = btn.dataset.category;
    render();
  });
});

// Upload per card
gallery.addEventListener("change", e => {
  if (!e.target.matches("input[type=file][data-upload]")) return;
  const idx = +e.target.dataset.upload;
  const category = e.target.dataset.category;
  const file = e.target.files[0];
  if (!file) return;

  const isVideo = file.type.startsWith("video/");
  if (isVideo && category !== "videos") return; // Restrict videos to videos category
  if (!isVideo && category === "videos") return; // Restrict images to non-video categories

  const reader = new FileReader();
  reader.onload = ev => {
    const saved = loadGallery();
    saved.cards[category][idx] = {
      src: ev.target.result,
      aspiration: saved.cards[category][idx].aspiration,
      type: isVideo ? "video" : "image"
    };
    saveGallery(saved);
    render();
  };
  reader.readAsDataURL(file);
});

// Add new card
addNewCardInput.addEventListener("change", e => {
  const file = e.target.files[0];
  if (!file) return;

  const category = categorySelect.value;
  const isVideo = file.type.startsWith("video/");
  if (isVideo && category !== "videos") return; // Restrict videos to videos category
  if (!isVideo && category === "videos") return; // Restrict images to non-video categories

  const reader = new FileReader();
  reader.onload = ev => {
    const saved = loadGallery();
    if (!saved.cards[category]) saved.cards[category] = [];
    saved.cards[category].push({
      src: ev.target.result,
      aspiration: ASPIRATIONS[Math.floor(Math.random() * ASPIRATIONS.length)],
      type: isVideo ? "video" : "image"
    });
    saveGallery(saved);
    currentCategory = category; // Switch to the category of the new upload
    render();
  };
  reader.readAsDataURL(file);
});