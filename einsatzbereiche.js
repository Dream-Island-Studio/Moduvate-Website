const track = document.querySelector('#use-case-cards');
const controls = document.querySelector('.use-cases-controls');
const playback = controls.querySelector('[data-playback]');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let playing = !reducedMotion.matches;
let hovering = false;

function updatePlayback() {
	playback.textContent = playing ? 'Pause' : 'Abspielen';
	playback.setAttribute('aria-label', playing ? 'Karten automatisch weiterblättern pausieren' : 'Karten automatisch weiterblättern');
}

function move(direction) {
	const cards = Array.from(track.children);
	const limit = track.scrollWidth - track.clientWidth;
	const offsets = [...new Set(cards.map(card => Math.min(limit, card.offsetLeft - cards[0].offsetLeft)))];
	const positions = direction > 0 ? offsets : offsets.reverse();
	const next = positions.find(offset => direction * (offset - track.scrollLeft) > 2);
	track.scrollTo({
		left: next ?? positions[0],
		behavior: reducedMotion.matches || next === undefined ? 'instant' : 'smooth',
	});
}

controls.hidden = false;
updatePlayback();
controls.querySelector('[data-previous]').addEventListener('click', () => move(-1));
controls.querySelector('[data-next]').addEventListener('click', () => move(1));
playback.addEventListener('click', () => {
	playing = !playing;
	updatePlayback();
});
reducedMotion.addEventListener('change', event => {
	playing = !event.matches;
	updatePlayback();
});
track.addEventListener('pointerenter', event => {
	hovering = event.pointerType === 'mouse';
});
track.addEventListener('pointerleave', () => {
	hovering = false;
});
window.setInterval(() => {
	if (playing && !hovering && !document.hidden && !track.contains(document.activeElement) && !controls.contains(document.activeElement)) {
		move(1);
	}
}, 5200);
