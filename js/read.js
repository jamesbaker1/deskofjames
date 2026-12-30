/* Reading helpers for blog posts: a progress bar along the top, a
   back-to-top button, and an "up next" card at the end of the post.
   Self-contained, no dependencies; each post includes it with
   <script src="/js/read.js" defer></script>. */
(function () {
	var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

	var css = document.createElement('style');
	css.textContent = [
		'.rd-bar{position:fixed;top:0;left:0;height:3px;width:100%;transform-origin:0 50%;transform:scaleX(0);',
		'background:#0f52ba;z-index:9999;pointer-events:none;will-change:transform}',
		'.rd-top{position:fixed;right:16px;bottom:calc(16px + env(safe-area-inset-bottom));width:48px;height:48px;',
		'border-radius:50%;border:1px solid rgba(26,25,23,.15);background:rgba(247,245,240,.92);color:#1a1917;',
		'-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);box-shadow:0 4px 18px rgba(0,0,0,.12);',
		'font:20px/1 system-ui,sans-serif;cursor:pointer;opacity:0;transform:translateY(12px);pointer-events:none;',
		'transition:opacity .25s,transform .25s;z-index:9998;-webkit-tap-highlight-color:transparent}',
		'.rd-top.on{opacity:1;transform:none;pointer-events:auto}',
		'.rd-top:active{transform:scale(.92)}',
		'.rd-next{display:block;margin:3.5rem 0 1rem;padding:1.1rem 1.25rem;border:1px solid rgba(26,25,23,.15);',
		'border-radius:14px;text-decoration:none;color:inherit;transition:border-color .15s,transform .15s;',
		'-webkit-tap-highlight-color:transparent}',
		'.rd-next:hover{border-color:#0f52ba}.rd-next:active{transform:scale(.985)}',
		'.rd-next small{display:block;font:400 12px ui-monospace,Menlo,monospace;letter-spacing:.12em;',
		'text-transform:uppercase;opacity:.6;margin-bottom:.35rem}',
		'.rd-next strong{display:block;font-weight:500;font-size:1.15em;line-height:1.35}',
		'.rd-next span{display:block;margin-top:.3rem;font-size:.9em;opacity:.7}'
	].join('');
	document.head.appendChild(css);

	var bar = document.createElement('div');
	bar.className = 'rd-bar';
	bar.setAttribute('aria-hidden', 'true');
	document.body.appendChild(bar);

	var top = document.createElement('button');
	top.className = 'rd-top';
	top.type = 'button';
	top.setAttribute('aria-label', 'Back to top');
	top.textContent = '↑';
	top.addEventListener('click', function () {
		window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
	});
	document.body.appendChild(top);

	var ticking = false;
	function update() {
		ticking = false;
		var doc = document.documentElement;
		var max = doc.scrollHeight - window.innerHeight;
		var p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
		bar.style.transform = 'scaleX(' + p + ')';
		top.classList.toggle('on', window.scrollY > window.innerHeight * 1.5);
	}
	function onScroll() {
		if (!ticking) { ticking = true; requestAnimationFrame(update); }
	}
	window.addEventListener('scroll', onScroll, { passive: true });
	window.addEventListener('resize', onScroll, { passive: true });
	update();

	// "Up next": the next-older post, or the newest one if this is the oldest.
	var m = location.pathname.match(/\/blog\/([^\/]+)\/?/);
	if (!m) return;
	var slug = m[1];
	fetch('/blog/posts.json')
		.then(function (r) { return r.ok ? r.json() : Promise.reject(); })
		.then(function (data) {
			var posts = (data.posts || []).filter(function (p) { return p.slug; })
				.sort(function (a, b) { return b.date.localeCompare(a.date); });
			var i = posts.findIndex(function (p) { return p.slug === slug; });
			if (i < 0 || posts.length < 2) return;
			var next = posts[(i + 1) % posts.length];

			var a = document.createElement('a');
			a.className = 'rd-next';
			a.href = '/blog/' + next.slug + '/';
			var s = document.createElement('small'); s.textContent = 'Up next →';
			var t = document.createElement('strong'); t.textContent = next.title;
			a.appendChild(s); a.appendChild(t);
			if (next.subtitle) {
				var sub = document.createElement('span'); sub.textContent = next.subtitle;
				a.appendChild(sub);
			}

			// put it at the end of the post body, before any site footer
			var host = document.querySelector('article') || document.querySelector('main') || document.body;
			host.appendChild(a);
			onScroll();
		})
		.catch(function () {});
})();
