(() => {
  // 1) Navigation bar: handles mobile burger, closing on link click, and resetting on big screens
  const btn  = document.getElementById('navToggle');
  const menu = document.getElementById('navMenu');

  if (btn && menu) {
    // Toggle the mobile menu and keep aria-expanded in sync for screen readers
    const toggleMenu = () => {
      const open = menu.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    };

    btn.addEventListener('click', toggleMenu);

    // Close the menu when clicking anywhere else on the page 
    document.addEventListener('click', (e) => {
      const clickedOutside = !menu.contains(e.target) && !btn.contains(e.target);
      if (clickedOutside) {
        menu.classList.remove('open');
        btn.setAttribute('aria-expanded', 'false');
      }
    });

    // If the user rotates the device or resizes to desktop then it is reset
    window.addEventListener('resize', () => {
      if (window.innerWidth >= 1000) {
        menu.classList.remove('open');
        btn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* 2) Sliders, show arrows only when scrolling is possible,
  and scroll by about one viewport when an arrow is clicked. */
  const containers = document.querySelectorAll('.slider-container');

  containers.forEach((container) => {
    const slider   = container.querySelector('.slider');
    const btnLeft  = container.querySelector('.arrow-btn.left');
    const btnRight = container.querySelector('.arrow-btn.right');
    // if any of these are missing then skip to avoid errors
    if (!slider || !btnLeft || !btnRight) {
    return;
    }

    // easier way to show/hide
    const show = (el, on) => { el.style.display = on ? 'block' : 'none'; };

    // Decide which arrows should be visible based on current scroll position
    const updateArrows = () => {
      // If content fits fully then both are hidden
      const canScroll = slider.scrollWidth > slider.clientWidth + 1; // +1 to protect against rounding errors
      if (!canScroll) {
        show(btnLeft, false);
        show(btnRight, false);
        return;
      }

      const atStart = slider.scrollLeft <= 1;
      const atEnd   = slider.scrollLeft + slider.clientWidth >= slider.scrollWidth - 1;

      show(btnLeft,  !atStart);
      show(btnRight, !atEnd);
    };

    /* 80 percent is scrolled past but at least 300px. so small screens still move enough */
    const step = () => Math.max(300, Math.floor(slider.clientWidth * 0.8));

    btnLeft.addEventListener('click',  () => {
      slider.scrollBy({ left: -step(), behavior: 'smooth' });
    });

    btnRight.addEventListener('click', () => {
      slider.scrollBy({ left:  step(), behavior: 'smooth' });
    });

    // Keep arrow visibility in sync 
    slider.addEventListener('scroll', updateArrows, { passive: true });

    // activates if sliders size changes, prevents needing to manually resize 
    const ro = new ResizeObserver(updateArrows);
    ro.observe(slider);

    updateArrows();
  });

  /* 3) Like buttons
  Uses one click listener for all like buttons.
  Just changes the look and count instantly. */
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.like-btn');
    if (!btn) return;

    const countEl = btn.querySelector('.like-count');
    let count = parseInt(btn.dataset.likes || '0', 10);
    const pressed = btn.getAttribute('aria-pressed') === 'true';

    // Toggle state + count
    if (pressed) {
      count = Math.max(0, count - 1);
      btn.setAttribute('aria-pressed', 'false');
    } else {
      count = count + 1;
      btn.setAttribute('aria-pressed', 'true');
    }

    // Saves the new like number to the button's data attribute
    btn.dataset.likes = String(count);

    // Update the number shown next to the like button
    if (countEl) countEl.textContent = String(count);
  });

  // 4) Popular reviews layout
  // Switches between row and stacked layout depending on available space
  const GAP = 16; // gap between cards in px
  const row = document.getElementById('popularReviews');

  if (row) {
    const getTotalWidth = () => {
      const cards = Array.from(row.querySelectorAll('.review-card'));
      if (!cards.length) return 0;

      // all cards are same width
      const cardWidth = cards[0].getBoundingClientRect().width;

      // width of all cards + gaps between them
      return cards.length * cardWidth + (cards.length - 1) * GAP;
    };

    const updateLayout = () => {
      const totalWidth = getTotalWidth();    // width needed
      const available  = row.clientWidth;    // width there is
      const stacked    = available < totalWidth;

      // toggle the row
      row.classList.toggle('stacked', stacked);

      // toggle on the parent section too so titles/spacings can react
      const section = row.closest('.popular-reviews');
      if (section) section.classList.toggle('stacked', stacked);
    };

    // Recalculate if resizes
    window.addEventListener('resize', updateLayout);
   
    updateLayout();
  }

  /* 5) Game modal data
  All game info in one object. Each card just has data-game="slug"
  when clicked, slug is looked up here and modal is filled. */
  const GAMES = {
    "hades-2": {
      title: "Hades 2",
      cover: "hades2.webp",
      alt: "Hades 2 cover art",
      blurb: "Fast-paced roguelike with refined combat and new gods to defy.",
      metascore: 95,
      user: 8.9,
      platforms: ["PC","PS5","Xbox"],
      release: "2025-05-20",
      reviews: [
        {author:"Ava", ok:true,  text:"Tight combat and gorgeous art direction. Easy recommend."},
        {author:"Jin", ok:true,  text:"Co-op is a blast. Smart progression loop."}
      ]
    },
    "blue-prince": {
      title: "Blue Prince",
      cover: "blueprince.jpg",
      alt: "Blue Prince cover art",
      blurb: "Surreal puzzle exploration through an ever-shifting mansion.",
      metascore: 84,
      user: 8.1,
      platforms: ["PC"],
      release: "2025-06-02",
      reviews: [
        {author:"Marcus", ok:false, text:"Great premise but a bit repetitive in the midgame."}
      ]
    },
    "silksong": {
      title: "Hollow Knight: Silksong",
      cover: "silksong.avif",
      alt: "Hollow Knight: Silksong cover art",
      blurb: "Precision platforming and intricate world design return with Hornet.",
      metascore: 92,
      user: 8.0,
      platforms: ["PC","Switch","PS5","Xbox"],
      release: "TBA",
      reviews: []
    },
    "kcd2": {
      title: "Kingdom Come: Deliverance II",
      cover: "KCD2.avif",
      alt: "Kingdom Come Deliverance 2 cover art",
      blurb: "Historically grounded RPG with brutal combat and story reactivity.",
      metascore: 82,
      user: 7.9,
      platforms: ["PC","PS5","Xbox"],
      release: "2025-10-12",
      reviews: []
    },
    "monster-hunter-wilds": {
      title: "Monster Hunter Wilds",
      cover: "MHW.webp",
      alt: "Monster Hunter Wilds cover art",
      blurb: "Open biomes, new systems, and classic hunt mastery.",
      metascore: 88,
      user: 8.6,
      platforms: ["PC","PS5","Xbox"],
      release: "2025-09-05",
      reviews: []
    },
    "split-fiction": {
      title: "Split Fiction",
      cover: "split-fiction.webp",
      alt: "Split Fiction cover art",
      blurb: "A mind-bending narrative adventure that blurs fact and illusion across parallel storylines.",
      metascore: 83,
      user: 8.1,
      platforms: ["PC","PS5"],
      release: "2025-07-18",
      reviews: []
    },
    "rematch": {
      title: "Rematch",
      cover: "Rematch.webp",
      alt: "Rematch cover art",
      blurb: "A competitive action game redefining rivalries through intense multiplayer showdowns.",
      metascore: 79,
      user: 7.9,
      platforms: ["PC","Xbox"],
      release: "2025-05-22",
      reviews: []
    },
    "ghost-of-yotei": {
      title: "Ghost of Yotei",
      cover: "ghost-of-yotei.avif",
      alt: "Ghost of Yotei cover art",
      blurb: "Explore snowbound villages and haunting myths in this samurai epic set beneath Mount Yotei.",
      metascore: 91,
      user: 9.0,
      platforms: ["PS5","PC"],
      release: "2025-08-10",
      reviews: []
    },
    "battlefield6": {
      title: "Battlefield 6",
      cover: "Battlefield6.webp",
      alt: "Battlefield 6 cover art",
      blurb: "Massive all-out warfare returns with dynamic destruction and next-gen scale.",
      metascore: 85,
      user: 8.3,
      platforms: ["PC","PS5","Xbox"],
      release: "2025-03-14",
      reviews: []
    },
    "powerwash-simulator-2": {
      title: "PowerWash Simulator 2",
      cover: "powerwash-simulator-2.webp",
      alt: "PowerWash Simulator 2 cover art",
      blurb: "Wash away the world’s grime in this oddly satisfying and upgraded sequel.",
      metascore: 80,
      user: 8.7,
      platforms: ["PC","PS5","Xbox","Switch"],
      release: "2025-06-01",
      reviews: []
    },
    "digimon-story-time-stranger": {
      title: "Digimon Story: Time Stranger",
      cover: "digimon.webp",
      alt: "Digimon Story: Time Stranger cover art",
      blurb: "A new digital adventure mixing time travel, classic Digimon battles, and emotional storytelling.",
      metascore: 82,
      user: 8.4,
      platforms: ["Switch","PS5","PC"],
      release: "2025-11-12",
      reviews: []
    }
  };

  // Turns the reviews array in the data above into divs in the modal
  function renderReviews(el, list) {
    el.innerHTML = "";
    if (!list || !list.length) {
      el.innerHTML = `<p class="text-secondary mb-0">No reviews yet.</p>`;
      return;
    }
    list.forEach(r => {
      const item = document.createElement("div");
      item.className = "p-2 rounded";
      item.style.background = "rgba(255,255,255,0.04)";
      const badge = r.ok ? "✅ Recommended" : "❌ Not recommended";
      item.innerHTML = `
        <div class="small mb-1">${badge} - <strong>${r.author}</strong></div>
        <div>${r.text}</div>
      `;
      el.appendChild(item);
    });
  }

  // Fills the modal fields and shows it 
  function openGameModal(slug) {
    const g = GAMES[slug];
    if (!g) return;

    document.getElementById("GameTitle").textContent = g.title;

    const img = document.getElementById("GameCover");
    img.src = g.cover;
    img.alt = g.alt || `${g.title} cover art`;

    document.getElementById("GameBlurb").textContent    = g.blurb || "-";
    document.getElementById("GameScore").textContent    = g.metascore ?? "-";
    document.getElementById("GameRating").textContent   = g.user ?? "-";
    document.getElementById("GamePlatform").textContent = (g.platforms || []).join(", ") || "-";
    document.getElementById("GameRelease").textContent  = g.release || "-";

    renderReviews(document.getElementById("GameReviews"), g.reviews);

    new bootstrap.Modal(document.getElementById("GameModal")).show();
  }

  // Click any card to open the shared modal
  document.addEventListener("click", (e) => {
    const card = e.target.closest("[data-game]");
    if (!card) return;
    const slug = card.getAttribute("data-game");
    openGameModal(slug);
  });

  // 6) Login modal (localStorage login)
  // If username is saved then login button is replaced with a badge (the name)
  const loginBtn = document.getElementById('login');
  const form     = document.getElementById('loginForm');
  const modalEl  = document.getElementById('loginModal');

  if (loginBtn && form && modalEl) {
    const modal = bootstrap.Modal.getOrCreateInstance(modalEl);

    const showUser = (name) => {
      const badge = document.createElement('span');
      badge.className = 'user-badge';
      badge.textContent = name;
      loginBtn.replaceWith(badge);
    };

    const savedUser = localStorage.getItem('username');
    if (savedUser) {
      showUser(savedUser);
    } else {
      // If user submits they are logged in and name is saved
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const user = document.getElementById('username').value.trim();
        const pass = document.getElementById('password').value.trim();
        if (!user || !pass) return;
        localStorage.setItem('username', user);
        modal.hide();
        showUser(user);
      });
    }
  }
})();
