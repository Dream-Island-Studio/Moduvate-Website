const track = document.querySelector('#use-case-cards');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const controls = document.querySelector('.use-case-controls');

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

for (const button of controls.querySelectorAll('button')) {
	button.addEventListener('click', () => move(Number(button.dataset.direction)));
}
controls.hidden = false;

track.addEventListener('keydown', event => {
	if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
		event.preventDefault();
		move(event.key === 'ArrowLeft' ? -1 : 1);
	}
});
