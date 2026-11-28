
/* -----------------------------------------
  Have focus outline only for keyboard users 
 ---------------------------------------- */
 
const handleFirstTab = (e) => {
  if(e.key === 'Tab') {
    document.body.classList.add('user-is-tabbing')
 
    window.removeEventListener('keydown', handleFirstTab)
    window.addEventListener('mousedown', handleMouseDownOnce)
  }
 
}
 
const handleMouseDownOnce = () => {
  document.body.classList.remove('user-is-tabbing')
 
  window.removeEventListener('mousedown', handleMouseDownOnce)
  window.addEventListener('keydown', handleFirstTab)
}
 
window.addEventListener('keydown', handleFirstTab)
 
/* -----------------------------------------
  Back to top button visibility
 ---------------------------------------- */
 
const backToTopButton = document.querySelector(".back-to-top");
let isBackToTopRendered = false;
 
let alterStyles = (isBackToTopRendered) => {
  backToTopButton.style.visibility = isBackToTopRendered ? "visible" : "hidden";
  backToTopButton.style.opacity = isBackToTopRendered ? 1 : 0;
  backToTopButton.style.transform = isBackToTopRendered
    ? "scale(1)"
    : "scale(0)";
};
 
window.addEventListener("scroll", () => {
  if (window.scrollY > 700) {
    isBackToTopRendered = true;
    alterStyles(isBackToTopRendered);
  } else {
    isBackToTopRendered = false;
    alterStyles(isBackToTopRendered);
  }
});
 
/* -----------------------------------------
  Scroll fade-in animation
 
  Every section already has the "fade-in" class
  (see index.css). This watches for each one
  entering the viewport and adds "visible" to
  trigger the CSS transition. Runs once per
  element, then stops observing it.
 ---------------------------------------- */
 
const fadeInElements = document.querySelectorAll(".fade-in");
 
if (fadeInElements.length) {
  const fadeInObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );
 
  fadeInElements.forEach((el) => fadeInObserver.observe(el));
}
 
