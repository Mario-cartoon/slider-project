// Все меняющиеся данные слайдов хранятся в одном массиве.
const slides = [
  {
    city: "Rostov-on-Don\nLCD admiral",
    area: "81 m2",
    time: "3.5 months",
    cost: "Upon request",
    image: "images/admiral.jpg",
    alt: "Living room in Rostov-on-Don, Admiral"
  },
  {
    city: "Sochi\nThieves",
    area: "105 m2",
    time: "4 months",
    cost: "Upon request",
    image: "images/sochi.jpg",
    alt: "Living and dining room in Sochi Thieves"
  },
  {
    city: "Rostov-on-Don\nPatriotic",
    area: "93 m2",
    time: "3 months",
    cost: "Upon request",
    image: "images/patriotic.jpg",
    alt: "Modern living room in Rostov-on-Don Patriotic"
  }
];

const slider = document.querySelector(".projects");
const city = slider.querySelector("#project-city");
const area = slider.querySelector("#project-area");
const time = slider.querySelector("#project-time");
const cost = slider.querySelector("#project-cost");
const image = slider.querySelector("#project-image");
const links = slider.querySelectorAll(".projects__link");
const dots = slider.querySelectorAll(".projects__dot");
const previous = slider.querySelector(".projects__arrow--prev");
const next = slider.querySelector(".projects__arrow--next");

let currentIndex = 0;

// Единственная функция переключения: обновляет фото, данные, ссылки и точки.
function showSlide(index) {
  // Остаток с поправкой на отрицательные числа обеспечивает кольцевую логику.
  currentIndex = ((index % slides.length) + slides.length) % slides.length;
  const slide = slides[currentIndex];

  city.textContent = slide.city;
  area.textContent = slide.area;
  time.textContent = slide.time;
  cost.textContent = slide.cost;
  image.src = slide.image;
  image.alt = slide.alt;

  [...links, ...dots].forEach((control) => {
    const isActive = Number(control.dataset.slide) === currentIndex;
    control.classList.toggle("is-active", isActive);
    if (isActive) {
      control.setAttribute("aria-current", "true");
    } else {
      control.removeAttribute("aria-current");
    }
  });
}

previous.addEventListener("click", () => showSlide(currentIndex - 1));
next.addEventListener("click", () => showSlide(currentIndex + 1));

// И ссылки, и точки используют один обработчик и функцию showSlide.
[...links, ...dots].forEach((control) => {
  control.addEventListener("click", (event) => {
    event.preventDefault();
    showSlide(Number(control.dataset.slide));
  });
});

// Дополнительное управление клавиатурой, когда фокус внутри слайдера.
slider.addEventListener("keydown", (event) => {
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    event.preventDefault();
    showSlide(currentIndex + (event.key === "ArrowRight" ? 1 : -1));
  }
});

showSlide(0);
