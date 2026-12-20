(function () {
	const tabs = document.querySelectorAll('#level-tabs button');
	const searchInput = document.getElementById('courseSearch');
	const searchIcon = document.getElementById('searchIcon');
	const items = document.querySelectorAll('.course-item');
	const container = document.getElementById('courses-container');
	const noCourses = document.getElementById('no-courses');
	const initialPrompt = document.getElementById('initial-prompt');

	if (!tabs.length || !container) return;

	let currentLevel = '';
	let currentSearch = '';

	const clearEmptyState = () => {
		if (noCourses) noCourses.innerHTML = '';
	};

	const renderEmptyState = () => {
		if (!noCourses) return;
		noCourses.innerHTML = '';

		const wrap = document.createElement('div');
		wrap.className = 'py-24 text-center space-y-6';

		const icon = document.createElement('div');
		icon.className = 'text-6xl animate-bounce';
		icon.setAttribute('aria-hidden', 'true');
		icon.textContent = '🔍';

		const heading = document.createElement('h3');
		heading.className = 'text-2xl md:text-4xl font-black font-cairo text-foreground';
		heading.textContent = 'لم نجد ما تبحث عنه..';

		const msg = document.createElement('p');
		msg.className = 'text-muted-foreground font-bold text-lg';
		msg.textContent = 'جرب البحث بمصطلحات أخرى أو اختر مرحلة دراسية مختلفة.';

		const btn = document.createElement('button');
		btn.type = 'button';
		btn.className = 'px-10 h-14 rounded-full bg-primary text-white font-black text-lg shadow-xl shadow-primary/20 hover:scale-105 transition-all font-cairo';
		btn.textContent = 'عرض جميع الباقات';
		btn.addEventListener('click', () => {
			currentSearch = '';
			if (searchInput) searchInput.value = '';
			filterCourses();
		});

		wrap.append(icon, heading, msg, btn);
		noCourses.appendChild(wrap);
	};

	const filterCourses = () => {
		if (currentLevel === '') return;

		if (initialPrompt) initialPrompt.classList.add('hidden');
		if (searchInput) searchInput.classList.remove('hidden');
		if (searchIcon) searchIcon.classList.remove('hidden');

		let hasVisible = false;
		const term = currentSearch.trim().toLowerCase();

		items.forEach((item) => {
			const itemLevel = item.dataset.level;
			const itemTitle = (item.dataset.title || '').toLowerCase();

			const matchesLevel = itemLevel === currentLevel;
			const matchesSearch = !term || itemTitle.includes(term);

			if (matchesLevel && matchesSearch) {
				item.style.display = 'block';
				item.classList.remove('hidden');
				hasVisible = true;
			} else {
				item.style.display = 'none';
				item.classList.add('hidden');
			}
		});

		if (hasVisible) {
			container.classList.remove('hidden');
			container.classList.add('grid');
			clearEmptyState();
		} else {
			container.classList.add('hidden');
			container.classList.remove('grid');
			renderEmptyState();
		}
	};

	tabs.forEach((tab) => {
		tab.addEventListener('click', () => {
			currentLevel = tab.dataset.level || '';

			tabs.forEach((t) => {
				t.classList.remove('bg-primary', 'border-primary', 'text-white', 'shadow-xl', 'shadow-primary/20', 'active-tab');
				t.classList.add('bg-card', 'border-primary/5', 'text-muted-foreground');
			});
			tab.classList.add('bg-primary', 'border-primary', 'text-white', 'shadow-xl', 'shadow-primary/20', 'active-tab');
			tab.classList.remove('bg-card', 'border-primary/5', 'text-muted-foreground');

			filterCourses();
		});
	});

	if (searchInput) {
		searchInput.addEventListener('input', (e) => {
			currentSearch = e.target.value;
			filterCourses();
		});
	}
})();
