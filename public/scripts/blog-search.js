(function () {
	const searchInput = document.getElementById('searchInput');
	const postsGrid = document.getElementById('postsGrid');
	const postCards = document.querySelectorAll('.post-card');
	const noResults = document.getElementById('noResults');

	if (!searchInput || !postsGrid) return;

	const clearClientEmpty = () => {
		if (noResults) noResults.innerHTML = '';
	};

	const renderClientEmpty = (term) => {
		if (!noResults) return;
		noResults.innerHTML = '';

		const wrap = document.createElement('div');
		wrap.className = 'py-20 text-center space-y-6';

		const icon = document.createElement('div');
		icon.className = 'text-6xl';
		icon.setAttribute('aria-hidden', 'true');
		icon.textContent = '🔍';

		const h = document.createElement('h2');
		h.className = 'text-2xl md:text-3xl font-black font-cairo';
		h.textContent = 'لم نجد ما تبحث عنه في هذه الصفحة..';

		const p = document.createElement('p');
		p.className = 'text-muted-foreground font-bold';
		p.textContent = 'اضغط Enter للبحث في جميع مقالات الأكاديمية، أو تصفح الكورسات المتاحة.';

		const actions = document.createElement('div');
		actions.className = 'flex flex-wrap justify-center gap-4';

		const searchAll = document.createElement('a');
		searchAll.href = '/blog?q=' + encodeURIComponent(term);
		searchAll.className = 'px-8 h-14 inline-flex items-center justify-center rounded-full bg-primary text-white font-black font-cairo';
		searchAll.textContent = 'ابحث في كل المقالات';

		const reset = document.createElement('button');
		reset.type = 'button';
		reset.className = 'px-8 h-14 inline-flex items-center justify-center rounded-full border-2 border-primary/20 text-foreground font-black font-cairo';
		reset.textContent = 'عرض الصفحة';
		reset.addEventListener('click', () => {
			searchInput.value = '';
			searchInput.dispatchEvent(new Event('input'));
		});

		actions.append(searchAll, reset);
		wrap.append(icon, h, p, actions);
		noResults.appendChild(wrap);
	};

	searchInput.addEventListener('input', (e) => {
		const term = (e.target.value || '').trim().toLowerCase();
		if (!term) {
			postCards.forEach((card) => {
				card.style.display = 'flex';
			});
			postsGrid.classList.remove('hidden');
			postsGrid.classList.add('grid');
			clearClientEmpty();
			return;
		}

		let found = false;
		postCards.forEach((card) => {
			const title = (card.dataset.title || '').toLowerCase();
			const desc = (card.dataset.desc || '').toLowerCase();
			if (title.includes(term) || desc.includes(term)) {
				card.style.display = 'flex';
				found = true;
			} else {
				card.style.display = 'none';
			}
		});

		if (found) {
			postsGrid.classList.remove('hidden');
			postsGrid.classList.add('grid');
			clearClientEmpty();
		} else {
			postsGrid.classList.add('hidden');
			postsGrid.classList.remove('grid');
			renderClientEmpty(term);
		}
	});
})();
