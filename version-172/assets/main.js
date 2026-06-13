(function() {
  var menuButton = document.querySelector(".menu-toggle");
  var mobileNav = document.querySelector(".mobile-nav");

  if (menuButton && mobileNav) {
    menuButton.addEventListener("click", function() {
      var isOpen = mobileNav.classList.toggle("is-open");
      menuButton.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });
  }

  var slides = Array.prototype.slice.call(document.querySelectorAll(".hero-slide"));
  var dots = Array.prototype.slice.call(document.querySelectorAll(".hero-dot"));
  var slideIndex = 0;
  var slideTimer = null;

  function showSlide(index) {
    if (!slides.length) {
      return;
    }
    slideIndex = (index + slides.length) % slides.length;
    slides.forEach(function(slide, currentIndex) {
      slide.classList.toggle("is-active", currentIndex === slideIndex);
    });
    dots.forEach(function(dot, currentIndex) {
      dot.classList.toggle("is-active", currentIndex === slideIndex);
    });
  }

  function startSlider() {
    if (slides.length <= 1) {
      return;
    }
    window.clearInterval(slideTimer);
    slideTimer = window.setInterval(function() {
      showSlide(slideIndex + 1);
    }, 5600);
  }

  dots.forEach(function(dot) {
    dot.addEventListener("click", function() {
      var target = Number(dot.getAttribute("data-slide") || 0);
      showSlide(target);
      startSlider();
    });
  });

  showSlide(0);
  startSlider();

  function getQueryValue(name) {
    var params = new URLSearchParams(window.location.search);
    return params.get(name) || "";
  }

  var filterInput = document.querySelector(".filter-input");
  var filterScope = document.querySelector(".filter-scope");
  var emptyResult = document.querySelector(".empty-result");

  function applyFilter() {
    if (!filterInput || !filterScope) {
      return;
    }
    var keyword = filterInput.value.trim().toLowerCase();
    var cards = Array.prototype.slice.call(filterScope.querySelectorAll("[data-search]"));
    var visible = 0;

    cards.forEach(function(card) {
      var value = (card.getAttribute("data-search") || "").toLowerCase();
      var title = (card.getAttribute("data-title") || "").toLowerCase();
      var matched = !keyword || value.indexOf(keyword) !== -1 || title.indexOf(keyword) !== -1;
      card.style.display = matched ? "" : "none";
      if (matched) {
        visible += 1;
      }
    });

    if (emptyResult) {
      emptyResult.style.display = visible ? "none" : "block";
    }
  }

  if (filterInput) {
    var initialQuery = getQueryValue("q");
    if (initialQuery) {
      filterInput.value = initialQuery;
    }
    filterInput.addEventListener("input", applyFilter);
    applyFilter();
  }
})();
