const GITHUB_USER = 'icecoldvibe';

// 1. Typing animation
const phrases = [
  'Cybersecurity Technician & Software Developer',
  'Building live websites, software & Python tools',
  'Fixing broken code, Linux & network issues'
];
const typedEl = document.getElementById('typed-text');
let phraseIdx = 0;
let charIdx = 0;
let deleting = false;

function tickType() {
  const current = phrases[phraseIdx];
  typedEl.textContent = current.slice(0, charIdx);

  if (!deleting && charIdx < current.length) {
    charIdx++;
    setTimeout(tickType, 55);
  } else if (!deleting && charIdx === current.length) {
    deleting = true;
    setTimeout(tickType, 1600);
  } else if (deleting && charIdx > 0) {
    charIdx--;
    setTimeout(tickType, 30);
  } else {
    deleting = false;
    phraseIdx = (phraseIdx + 1) % phrases.length;
    setTimeout(tickType, 350);
  }
}
tickType();

// 2. Scroll reveal
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add('visible');
    });
  },
  { threshold: 0.12 }
);
document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));

// 3. Subtle animated starfield / particle canvas
const canvas = document.getElementById('bg-canvas');
const ctx = canvas.getContext('2d');
let particles = [];

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  particles = Array.from({ length: 55 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: Math.random() * 1.8 + 0.5,
    vx: (Math.random() - 0.5) * 0.35,
    vy: (Math.random() - 0.5) * 0.35
  }));
}

function drawParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = 'rgba(56, 189, 248, 0.55)';
  for (const p of particles) {
    p.x = (p.x + p.vx + canvas.width) % canvas.width;
    p.y = (p.y + p.vy + canvas.height) % canvas.height;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  requestAnimationFrame(drawParticles);
}

window.addEventListener('resize', resizeCanvas);
resizeCanvas();
drawParticles();

// 4. Live GitHub Profile & Repositories Sync
const fallbackProjects = [
  {
    name: `${GITHUB_USER}.github.io`,
    description: 'Personal developer portfolio with animated UI and live GitHub repository sync.',
    language: 'HTML / CSS / JS',
    html_url: `https://github.com/${GITHUB_USER}/${GITHUB_USER}.github.io`
  },
  {
    name: GITHUB_USER,
    description: 'Visual & animated GitHub profile README with stats, tech stack, and activity graph.',
    language: 'Markdown',
    html_url: `https://github.com/${GITHUB_USER}/${GITHUB_USER}`
  }
];

function renderProjects(repos) {
  const grid = document.getElementById('projects-grid');
  grid.innerHTML = repos
    .map(
      (repo) => `
      <article class="card glass project-card">
        <div>
          <h3>${repo.name}</h3>
          <p>${repo.description || 'No description provided yet.'}</p>
        </div>
        <div class="project-meta">
          <span>${repo.language || 'Code'}</span>
          <a class="project-link" href="${repo.html_url}" target="_blank" rel="noopener">View Repo &rarr;</a>
        </div>
      </article>
    `
    )
    .join('');
}

async function loadGitHubData() {
  const statusEl = document.getElementById('repo-status');
  try {
    const [userRes, reposRes] = await Promise.all([
      fetch(`https://api.github.com/users/${GITHUB_USER}`),
      fetch(`https://api.github.com/users/${GITHUB_USER}/repos?sort=updated&per_page=6`)
    ]);

    if (userRes.ok) {
      const user = await userRes.json();
      document.getElementById('stat-repos').textContent = user.public_repos ?? 0;
      document.getElementById('stat-followers').textContent = user.followers ?? 0;
      document.getElementById('stat-following').textContent = user.following ?? 0;
    }

    if (reposRes.ok) {
      const repos = await reposRes.json();
      if (Array.isArray(repos) && repos.length > 0) {
        renderProjects(repos);
        statusEl.textContent = `Showing ${repos.length} public repos`;
        return;
      }
    }

    renderProjects(fallbackProjects);
    statusEl.textContent = 'Starter showcase (auto-updates as you push repos)';
  } catch {
    renderProjects(fallbackProjects);
    statusEl.textContent = 'Starter showcase';
  }
}

loadGitHubData();
