const modal = document.getElementById('imageModal');
const modalImage = document.getElementById('modalImage');
const closeBtn = document.getElementById('closeBtn');
const thumbnails = document.querySelectorAll('.gallery-item');
const modalContent = document.querySelector('.modal-content');
let currentIndex = 0;
let touchStartX = 0;
let touchEndX = 0;

// same with gallery.styl 0.15 > transition: transform 0.15s ease-out, opacity 0.3s ease-out;
const transitionDuration = 150;

function updateImageSource(index) {
    currentIndex = index;
    modalImage.src = thumbnails[currentIndex].getAttribute('data-full');
}

function switchImageWithTransition(direction) {
    modalContent.classList.remove('transition-in');
    modalContent.classList.add('transition-out');

    setTimeout(() => {
        if (direction === 'prev') {
            let nextIndex = (currentIndex - 1 + thumbnails.length) % thumbnails.length;
            updateImageSource(nextIndex);
        } else if (direction === 'next') {
            let nextIndex = (currentIndex + 1) % thumbnails.length;
            updateImageSource(nextIndex);
        }

        modalContent.classList.remove('transition-out');
        modalContent.classList.add('transition-in');
    }, transitionDuration);
}


function openModal(index) {
    updateImageSource(index);
    modal.style.display = 'flex';
    modalContent.classList.remove('transition-out');
    modalContent.classList.add('transition-in');
}

function closeModal() {
    modal.style.display = 'none';
    modalContent.classList.remove('transition-in');
}

function showPrev() {
    switchImageWithTransition('prev');
}

function showNext() {
    switchImageWithTransition('next');
}

thumbnails.forEach((thumbnail, index) => {
    thumbnail.addEventListener('click', () => openModal(index));
});

closeBtn.addEventListener('click', closeModal);

window.addEventListener('click', (event) => {
    if (event.target === modal) {
        closeModal();
    }
});

window.addEventListener('keydown', (event) => {
    if (modal.style.display === 'flex') {
        if (event.key === 'ArrowLeft') {
            event.preventDefault();
            showPrev();
        } else if (event.key === 'ArrowRight') {
            event.preventDefault();
            showNext();
        }
    }
});

modal.addEventListener('touchstart', (event) => {
    touchStartX = event.touches[0].clientX;
});
modal.addEventListener('touchmove', (event) => {
    if (event.touches.length === 1) {
        event.preventDefault();
    }
}, { passive: false });
modal.addEventListener('touchend', (event) => {
    touchEndX = event.changedTouches[0].clientX;

    const swipeThreshold = 50;

    if (modal.style.display === 'flex') {
        if (touchStartX - touchEndX > swipeThreshold) {
            showNext();
        }
        else if (touchEndX - touchStartX > swipeThreshold) {
            showPrev();
        }
    }
    // reset
    touchStartX = 0;
    touchEndX = 0;
});