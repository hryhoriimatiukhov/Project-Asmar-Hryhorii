const particlesContainer = document.querySelector('.particles');

const reducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
);

if (particlesContainer && !reducedMotion.matches) {

    const numberOfParticles = 65;

    for (let i = 0; i < numberOfParticles; i++) {

        const particle = document.createElement('span');

        particle.classList.add('particle');

        const size = Math.random() * 3 + 1;

        particle.style.width = `${size}px`;
        particle.style.height = `${size}px`;

        particle.style.left = `${Math.random() * 100}%`;
        particle.style.top = `${Math.random() * 100}%`;

        particle.style.animationDuration =
            `${Math.random() * 12 + 6}s`;

        particle.style.animationDelay =
            `${-Math.random() * 18}s`;

        particlesContainer.appendChild(particle);
    }
}

// LIVE BACKGROUND CONTROL

const heroSection = document.querySelector('.hero');
const backgroundVideos =
    document.querySelectorAll('.video-background video');

const motionButton =
    document.querySelector('.motion-toggle');

const motionPreference = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
);

let animationPaused = motionPreference.matches;

function updateBackgroundMotion() {

    heroSection.classList.toggle(
        'motion-paused', animationPaused
    );

    backgroundVideos.forEach(video => {

        if (animationPaused || motionPreference.matches) {
            video.pause();
        } else {
            video.play().catch(error => {
                console.warn('Video playback:', error);
            });
        }

    });

    motionButton.textContent = animationPaused
        ? 'Play animation'
        : 'Pause animation';

    motionButton.hidden = motionPreference.matches;
}

if (heroSection && motionButton) {

    motionButton.addEventListener('click', () => {
        animationPaused = !animationPaused;
        updateBackgroundMotion();
    });

    motionPreference.addEventListener('change', event => {
        animationPaused = event.matches;
        updateBackgroundMotion();
    });

    updateBackgroundMotion();
}
