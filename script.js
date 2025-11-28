const hotels = [
  {
    name: "Deniz Yıldızı Resort",
    location: "Antalya, Türkiye",
    rating: 4.8,
    tags: ["Spa", "Deniz Manzarası"],
  },
  {
    name: "Lavanta Boutique Hotel",
    location: "Alaçatı, İzmir",
    rating: 4.6,
    tags: ["Butik", "Kahvaltı"],
  },
  {
    name: "Skyline City Hotel",
    location: "İstanbul",
    rating: 4.4,
    tags: ["Şehir", "İş Seyahati"],
  },
];

const sampleReviews = [
  {
    hotel: "Deniz Yıldızı Resort",
    title: "Kusursuz deniz manzarası",
    text: "Odalar geniş ve ferah, kahvaltı açık büfe oldukça zengin. Çocuklu aileler için de çok uygun.",
    rating: 5,
    date: "2 gün önce",
  },
  {
    hotel: "Lavanta Boutique Hotel",
    title: "Sıcacık atmosfer",
    text: "Personel çok ilgili, bahçe kısmı akşamları çok keyifli. Alaçatı merkezine yürüme mesafesinde.",
    rating: 4,
    date: "3 gün önce",
  },
  {
    hotel: "Skyline City Hotel",
    title: "İş seyahati için ideal",
    text: "Toplantı odaları ve hızlı internet bağlantısı işime yaradı. Şehir içi ulaşım çok kolaydı.",
    rating: 4,
    date: "1 hafta önce",
  },
];

const state = {
  reviews: [],
};

const hotelGrid = document.getElementById("hotel-grid");
const reviewList = document.getElementById("review-list");
const filterSelect = document.getElementById("filter-hotel");
const dialogEl = document.getElementById("review-dialog");
const reviewForm = document.getElementById("review-form");
const ratingContainer = document.getElementById("rating");
const hotelInput = document.getElementById("hotel-name");
const titleInput = document.getElementById("review-title");
const textInput = document.getElementById("review-text");

function renderHotels() {
  hotelGrid.innerHTML = hotels
    .map(
      (hotel) => `
        <article class="card">
          <div class="card__meta">
            <span class="pill">${hotel.location}</span>
            <span class="badge">${hotel.rating.toFixed(1)}</span>
          </div>
          <h3 class="card__title">${hotel.name}</h3>
          <p class="card__meta">${hotel.tags.join(" · ")}</p>
        </article>
      `
    )
    .join("");
}

function renderFilterOptions() {
  const hotelNames = new Set(state.reviews.map((review) => review.hotel));
  hotels.forEach((hotel) => hotelNames.add(hotel.name));

  filterSelect.innerHTML = '<option value="all">Hepsi</option>' +
    Array.from(hotelNames)
      .sort()
      .map((name) => `<option value="${name}">${name}</option>`)
      .join("");
}

function createStars(rating) {
  const fullStars = "★".repeat(rating);
  const emptyStars = "☆".repeat(5 - rating);
  return `<span class="stars" aria-hidden="true">${fullStars}${emptyStars}</span>`;
}

function renderReviews(filter = "all") {
  const filtered =
    filter === "all" ? state.reviews : state.reviews.filter((r) => r.hotel === filter);

  if (!filtered.length) {
    reviewList.innerHTML = '<p class="muted">Bu otel için henüz yorum yok.</p>';
    return;
  }

  reviewList.innerHTML = filtered
    .map(
      (review) => `
        <article class="review">
          <div class="review__header">
            <div>
              <h3 class="review__title">${review.title}</h3>
              <div class="review__meta">
                <span>${review.hotel}</span>
                <span>•</span>
                <span>${review.date}</span>
              </div>
            </div>
            <div class="rating-chip">
              ${createStars(review.rating)}
              <span>${review.rating}/5</span>
            </div>
          </div>
          <p class="review__text">${review.text}</p>
        </article>
      `
    )
    .join("");
}

function hydrateState() {
  const stored = localStorage.getItem("hotel-reviews");
  state.reviews = stored ? JSON.parse(stored) : sampleReviews;
}

function persistState() {
  localStorage.setItem("hotel-reviews", JSON.stringify(state.reviews));
}

function openDialog() {
  dialogEl.showModal();
}

function closeDialog() {
  dialogEl.close();
  reviewForm.reset();
  setRating(0);
}

function setRating(value) {
  Array.from(ratingContainer.children).forEach((button, idx) => {
    button.classList.toggle("active", idx < value);
  });
  ratingContainer.dataset.value = value;
}

function initRatingControl() {
  for (let i = 1; i <= 5; i += 1) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = "★";
    button.setAttribute("aria-label", `${i} yıldız`);
    button.addEventListener("click", () => setRating(i));
    ratingContainer.appendChild(button);
  }
  setRating(4);
}

function handleSubmit(event) {
  event.preventDefault();
  const ratingValue = Number(ratingContainer.dataset.value || 0);
  if (!ratingValue) return;

  const newReview = {
    hotel: hotelInput.value.trim(),
    title: titleInput.value.trim(),
    text: textInput.value.trim(),
    rating: ratingValue,
    date: "az önce",
  };

  state.reviews.unshift(newReview);
  persistState();
  renderFilterOptions();
  renderReviews(filterSelect.value);
  closeDialog();
}

function setupActions() {
  document.getElementById("cta-add").addEventListener("click", openDialog);
  document.getElementById("cta-add-bottom").addEventListener("click", openDialog);
  document.getElementById("close-dialog").addEventListener("click", closeDialog);
  document.getElementById("cancel-dialog").addEventListener("click", closeDialog);
  document.getElementById("cta-explore").addEventListener("click", () => {
    document.getElementById("featured-hotels").scrollIntoView({ behavior: "smooth" });
  });
  filterSelect.addEventListener("change", (event) => renderReviews(event.target.value));
  reviewForm.addEventListener("submit", handleSubmit);
  dialogEl.addEventListener("click", (event) => {
    const rect = dialogEl.getBoundingClientRect();
    const outside =
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom;
    if (outside) closeDialog();
  });
}

function init() {
  hydrateState();
  renderHotels();
  renderFilterOptions();
  renderReviews();
  setupActions();
  initRatingControl();
}

init();
