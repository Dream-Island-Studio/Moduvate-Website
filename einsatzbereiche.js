const track = document.querySelector('#use-case-cards');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let playing = !reducedMotion.matches;
let hovering = false;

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

track.addEventListener('keydown', event => {
	if (event.key === ' ') {
		event.preventDefault();
		playing = !playing;
	} else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
		event.preventDefault();
		move(event.key === 'ArrowLeft' ? -1 : 1);
	}
});
reducedMotion.addEventListener('change', event => {
	playing = !event.matches;
});
track.addEventListener('pointerenter', event => {
	hovering = event.pointerType === 'mouse';
});
track.addEventListener('pointerleave', () => {
	hovering = false;
});
window.setInterval(() => {
	if (playing && !hovering && !document.hidden) {
		move(1);
	}
}, 5200);
