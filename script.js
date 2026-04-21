const defaultCourses = [
  {
    id: 'c1',
    title: 'IAT Physics Foundations',
    category: 'Physics',
    thumbnail: 'https://images.unsplash.com/photo-1636466497217-26a8cbeaf0aa?auto=format&fit=crop&w=800&q=60',
    videos: [
      {
        title: 'Kinematics Masterclass',
        url: 'https://www.youtube.com/embed/mP2wK6D8P2A',
        note: 'Strong basics of vectors and relative velocity.',
        keyPoints: ['Motion in 1D', 'Graphs', 'Relative velocity'],
        reference: 'NCERT XI Ch. 3-4',
        pyq: 'https://iiseradmission.in'
      }
    ],
    mockTests: [{ name: 'Physics Mock 1', maxMarks: 60 }]
  },
  {
    id: 'c2',
    title: 'IAT Biology Sprint',
    category: 'Biology',
    thumbnail: 'https://images.unsplash.com/photo-1530210124550-912dc1381cb8?auto=format&fit=crop&w=800&q=60',
    videos: [
      {
        title: 'Cell Biology Essentials',
        url: 'https://www.youtube.com/embed/JqfH8yQx7vQ',
        note: 'Understand organelles, cycle, and transport.',
        keyPoints: ['Cell membrane', 'Organelle functions', 'Cycle phases'],
        reference: 'Campbell Biology',
        pyq: 'https://iiseradmission.in'
      }
    ],
    mockTests: [{ name: 'Biology Mock 1', maxMarks: 60 }]
  }
];

const STORAGE_KEY = 'aim_data_v1';
const STUDENT_KEY = 'aim_student';

const state = loadState();
let student = JSON.parse(localStorage.getItem(STUDENT_KEY) || 'null');

function loadState() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) return JSON.parse(stored);
  const seed = { courses: defaultCourses, enrollments: {}, ranks: [] };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
  return seed;
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function isStudentPage() {
  return document.getElementById('courseGrid');
}

function isAdminPage() {
  return document.getElementById('courseForm');
}

function renderStudentView() {
  const courseGrid = document.getElementById('courseGrid');
  const enrolledCourses = document.getElementById('enrolledCourses');
  const rankList = document.getElementById('rankList');
  const greeting = document.getElementById('studentGreeting');
  if (!courseGrid) return;

  if (student) greeting.textContent = `Welcome back, ${student.name}!`;

  courseGrid.innerHTML = state.courses.map(course => {
    const thumb = course.thumbnail || 'https://picsum.photos/seed/aim/800/500';
    return `
      <article class="course-card">
        <img src="${thumb}" alt="${course.title}" />
        <div class="course-body">
          <span class="badge">${course.category}</span>
          <h3>${course.title}</h3>
          <p class="muted">${course.videos.length} videos + notes + PYQ</p>
          <button class="btn primary" onclick="enroll('${course.id}')">Enroll Free</button>
          <button class="btn ghost" onclick="openCourse('${course.id}')">Open</button>
        </div>
      </article>`;
  }).join('');

  const sid = student?.email || 'guest';
  const enrolled = state.enrollments[sid] || {};
  const entries = Object.entries(enrolled);
  enrolledCourses.innerHTML = entries.length ? entries.map(([cid, progress]) => {
    const c = state.courses.find(x => x.id === cid);
    if (!c) return '';
    return `<div class="card">
      <h3>${c.title}</h3>
      <p class="muted">Progress: ${progress.completed}/${c.videos.length} videos</p>
      <div class="progress-wrap"><div class="progress-bar" style="width:${Math.round((progress.completed / c.videos.length) * 100)}%"></div></div>
      <button class="btn ghost" onclick="completeVideo('${cid}')">Mark Next Video Complete</button>
      <button class="btn primary" onclick="attemptMock('${cid}')">Attempt Mock Test</button>
    </div>`;
  }).join('') : '<p class="muted">No courses enrolled yet.</p>';

  rankList.innerHTML = state.ranks
    .sort((a, b) => b.score - a.score)
    .slice(0, 10)
    .map((r, i) => `<li>#${i + 1} ${r.name} — ${r.score}/${r.maxMarks} (${r.course})</li>`)
    .join('') || '<li>No mock test attempts yet.</li>';
}

function renderAdminView() {
  const adminCourses = document.getElementById('adminCourses');
  if (!adminCourses) return;
  adminCourses.innerHTML = state.courses.map(c => `
    <div class="card">
      <h3>${c.title}</h3>
      <p class="muted">${c.category} • ${c.videos.length} video(s) • ${c.mockTests.length} mock(s)</p>
      <ul>
        ${c.videos.map(v => `<li><b>${v.title}</b> — Note: ${v.note}</li>`).join('')}
      </ul>
    </div>`).join('');
}

window.enroll = function enroll(courseId) {
  if (!student) return alert('Please register as a student first.');
  const sid = student.email;
  state.enrollments[sid] = state.enrollments[sid] || {};
  if (!state.enrollments[sid][courseId]) state.enrollments[sid][courseId] = { completed: 0 };
  saveState();
  renderStudentView();
};

window.openCourse = function openCourse(courseId) {
  const c = state.courses.find(x => x.id === courseId);
  if (!c) return;
  const v = c.videos[0];
  alert(`${c.title}\n\nVideo: ${v.title}\nNote: ${v.note}\nKey points: ${v.keyPoints.join(', ')}\nReference: ${v.reference}\nPYQ: ${v.pyq}`);
};

window.completeVideo = function completeVideo(courseId) {
  if (!student) return;
  const sid = student.email;
  const entry = state.enrollments[sid]?.[courseId];
  const c = state.courses.find(x => x.id === courseId);
  if (!entry || !c) return;
  entry.completed = Math.min(entry.completed + 1, c.videos.length);
  saveState();
  renderStudentView();
};

window.attemptMock = function attemptMock(courseId) {
  if (!student) return;
  const c = state.courses.find(x => x.id === courseId);
  if (!c || !c.mockTests.length) return alert('No mock test available yet.');
  const maxMarks = c.mockTests[0].maxMarks;
  const score = Number(prompt(`Enter your score out of ${maxMarks}`));
  if (Number.isNaN(score)) return;
  state.ranks.push({ name: student.name, score, maxMarks, course: c.title });
  saveState();
  renderStudentView();
};

function setupRegistration() {
  const form = document.getElementById('studentForm');
  if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    student = {
      name: document.getElementById('studentName').value.trim(),
      email: document.getElementById('studentEmail').value.trim()
    };
    localStorage.setItem(STUDENT_KEY, JSON.stringify(student));
    renderStudentView();
  });
}

function setupPreview() {
  const content = document.getElementById('previewContent');
  if (!content) return;
  const previews = {
    video: '<p><b>Video + Notes:</b> Watch a concept video and instantly read structured notes/key points under it.</p>',
    test: '<p><b>Mock Rank:</b> Submit your mock score and see your live rank on dashboard leaderboard.</p>',
    pyq: '<p><b>PYQ Library:</b> Access previous year IISER question papers from each lesson card.</p>'
  };
  content.innerHTML = previews.video;
  document.querySelectorAll('[data-preview]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-preview]').forEach(x => x.classList.remove('active'));
      btn.classList.add('active');
      content.innerHTML = previews[btn.dataset.preview];
    });
  });
}

function setupChatbot() {
  const form = document.getElementById('chatForm');
  const box = document.getElementById('chatMessages');
  if (!form || !box) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = document.getElementById('chatInput');
    const msg = input.value.trim();
    if (!msg) return;
    box.insertAdjacentHTML('beforeend', `<div class="user">${msg}</div>`);
    const reply = getBotReply(msg);
    box.insertAdjacentHTML('beforeend', `<div class="bot">${reply}</div>`);
    input.value = '';
    box.scrollTop = box.scrollHeight;
  });
}

function getBotReply(msg) {
  const text = msg.toLowerCase();
  if (text.includes('schedule') || text.includes('timetable')) return 'Try 3 blocks/day: Concepts, Practice, and Mock analysis.';
  if (text.includes('physics')) return 'Focus on mechanics + error analysis; revise formulas daily in short bursts.';
  if (text.includes('biology')) return 'Use active recall with diagrams and NCERT line-by-line notes.';
  if (text.includes('chemistry')) return 'Split into Physical/Inorganic/Organic and rotate topics every 2 days.';
  return 'Great question! Keep a weekly mock + revision loop for steady rank improvement.';
}

function setupAdminForms() {
  const courseForm = document.getElementById('courseForm');
  const mockForm = document.getElementById('mockForm');

  if (courseForm) {
    courseForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const file = document.getElementById('thumbFile').files[0];
      const url = document.getElementById('thumbUrl').value.trim();
      const addCourse = (thumbnail) => {
        const title = document.getElementById('courseTitle').value.trim();
        const category = document.getElementById('courseCategory').value.trim();
        const videoTitle = document.getElementById('videoTitle').value.trim();
        const videoUrl = document.getElementById('videoUrl').value.trim();
        const studyNote = document.getElementById('studyNote').value.trim();
        const keyPoints = document.getElementById('keyPoints').value.split(',').map(x => x.trim()).filter(Boolean);
        const reference = document.getElementById('reference').value.trim();
        const pyq = document.getElementById('pyq').value.trim();

        state.courses.push({
          id: `c${Date.now()}`,
          title,
          category,
          thumbnail: thumbnail || url,
          videos: [{ title: videoTitle, url: videoUrl, note: studyNote, keyPoints, reference, pyq }],
          mockTests: []
        });
        saveState();
        renderAdminView();
        courseForm.reset();
      };

      if (file) {
        const reader = new FileReader();
        reader.onload = () => addCourse(reader.result);
        reader.readAsDataURL(file);
      } else {
        addCourse('');
      }
    });
  }

  if (mockForm) {
    mockForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const courseTitle = document.getElementById('mockCourse').value.trim().toLowerCase();
      const name = document.getElementById('mockName').value.trim();
      const maxMarks = Number(document.getElementById('maxMarks').value);
      const course = state.courses.find(c => c.title.toLowerCase() === courseTitle);
      if (!course) return alert('Course not found. Use exact course title.');
      course.mockTests.push({ name, maxMarks });
      saveState();
      renderAdminView();
      mockForm.reset();
    });
  }
}

if (isStudentPage()) {
  setupRegistration();
  setupPreview();
  setupChatbot();
  renderStudentView();
}

if (isAdminPage()) {
  setupAdminForms();
  renderAdminView();
}
