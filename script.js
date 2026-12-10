// Глобальный массив, в котором будут храниться статьи
let allArticles = [];
let isLocalMode = false;
const postsContainer = document.getElementById('postsContainer');

const fallbackArticles = [
  {
    id: 1,
    title: "Закон Ома простыми словами",
    date: "5 ноября 2026",
    isoDate: "2026-11-05",
    text: "Закон Ома связывает три главные величины: напряжение, ток и сопротивление. Представьте себе водопроводную трубу: напряжение — это давление воды, ток — это количество воды, протекающей за секунду, а сопротивление — это ширина трубы. Чем шире труба (меньше сопротивление), тем больше воды (тока) пройдет через нее. Формула проста: I = U / R.",
    tags: "#законОма #напряжение #ток",
    likes: 0
  },
  {
    id: 2,
    title: "Почему провода греются? Закон Джоуля — Ленца",
    date: "8 ноября 2026",
    isoDate: "2026-11-08",
    text: "Вы когда-нибудь замечали, что блок питания ноутбука или зарядка телефона нагреваются? Это работает закон Джоуля-Ленца. Когда электрический ток проходит через проводник с сопротивлением, часть энергии тратится на нагрев. Именно поэтому нельзя включать в один удлинитель много мощных приборов (например, обогреватель и микроволновку) — провода могут перегреться и расплавиться, что приведет к короткому замыканию.",
    tags: "#ДжоульЛенц #нагрев #безопасность",
    likes: 0
  },
  {
    id: 3,
    title: "Как на самом деле движутся электроны в проводе?",
    date: "12 ноября 2026",
    isoDate: "2026-11-12",
    text: "Многие думают, что после нажатия выключателя электроны мчатся по медному проводу со скоростью света. На самом деле их направленная скорость (скорость дрейфа) составляет всего доли миллиметра в секунду! Свет загорается мгновенно потому, что по всей длине провода почти со скоростью света распространяется само электрическое поле, которое одновременно толкает все свободные электроны в цепи.",
    tags: "#электроны #ток #проводник #физика",
    likes: 0
  },
  {
    id: 4,
    title: "Постоянный и переменный ток: спор Эдисона и Теслы",
    date: "18 ноября 2026",
    isoDate: "2026-11-18",
    text: "В батарейках и аккумуляторах течёт постоянный ток (DC) — электроны движутся строго в одном направлении. А в наших розетках течёт переменный ток (AC), который меняет направление 50 раз в секунду (частота 50 Гц). Никола Тесла доказал, что переменный ток гораздо выгоднее передавать на большие расстояния через трансформаторы без огромных потерь на нагрев проводов.",
    tags: "#Тесла #Эдисон #переменныйток #розетка",
    likes: 0
  },
  {
    id: 5,
    title: "Зачем в щитке нужны автоматы и УЗО?",
    date: "25 ноября 2026",
    isoDate: "2026-11-25",
    text: "Автоматический выключатель защищает проводку от перегрузки и короткого замыкания: если ток резко вырастет, электромагнитный или тепловой расцепитель за доли секунды разомкнёт цепь. А устройство защитного отключения (УЗО) следит за утечкой тока: если человек случайно коснётся повреждённого провода, УЗО заметит разницу токов и мгновенно обесточит квартиру.",
    tags: "#электрика #безопасность #УЗО #физикавбыту",
    likes: 0
  }
];

// Функция отрисовки массива статей на странице
function renderArticles(articlesArray) {
  postsContainer.innerHTML = '';

  if (articlesArray.length === 0) {
    postsContainer.innerHTML = '<p>Статьи не найдены.</p>';
    return;
  }

  articlesArray.forEach(article => {
    const articleElement = document.createElement('article');

    articleElement.innerHTML = `
      <header>
        <h3>${article.title}</h3>
        <p><time datetime="${article.isoDate || ''}">${article.date}</time></p>
      </header>
      <p class="article-text short">${article.text}</p>
      <button class="readmore-btn" type="button">Читать далее</button>
      <footer>
        <span>${article.tags}</span>
        <button class="likebtn" type="button" data-id="${article.id}">⚡ <span class="likecount">${article.likes || 0}</span></button>
      </footer>
    `;

    postsContainer.appendChild(articleElement);
  });
}

async function loadArticlesFromServer() {
  try {
    const response = await fetch('/api/posts');
    if (!response.ok) throw new Error('Сервер недоступен');
    allArticles = await response.json();
    isLocalMode = false;
  } catch (error) {
    isLocalMode = true;
    const saved = localStorage.getItem('electricityArticles');
    allArticles = saved ? JSON.parse(saved) : fallbackArticles;
  }
  renderArticles(allArticles);
}

loadArticlesFromServer();

const searchInput = document.getElementById('searchInput');
if (searchInput) {
  searchInput.addEventListener('input', function(event) {
    const searchText = event.target.value.toLowerCase().trim();
    const filteredArticles = allArticles.filter(article => {
      const inTitle = article.title.toLowerCase().includes(searchText);
      const inText = article.text.toLowerCase().includes(searchText);
      const inTags = (article.tags || '').toLowerCase().includes(searchText);
      return inTitle || inText || inTags;
    });
    renderArticles(filteredArticles);
  });
}

const themeButton = document.getElementById('themeBtn');
if (themeButton) {
  themeButton.addEventListener('click', function() {
    document.body.classList.toggle('light-theme');
    if (document.body.classList.contains('light-theme')) {
      themeButton.textContent = '🌙 Темная тема';
    } else {
      themeButton.textContent = '☀ Светлая тема';
    }
  });
}

postsContainer.addEventListener('click', async function(event) {
  const likeBtn = event.target.closest('.likebtn');
  if (likeBtn) {
    const postId = likeBtn.dataset.id;
    const countSpan = likeBtn.querySelector('.likecount');
    let currentLikes = parseInt(countSpan.textContent);
    currentLikes++;
    countSpan.textContent = currentLikes;
    likeBtn.style.backgroundColor = '#ffd700';
    likeBtn.style.color = '#1a1a24';

    const articleObj = allArticles.find(a => a.id == postId);
    if (articleObj) articleObj.likes = currentLikes;

    if (isLocalMode) {
      localStorage.setItem('electricityArticles', JSON.stringify(allArticles));
    } else if (postId) {
      await fetch(`/api/posts/${postId}/like`, { method: 'PATCH' });
    }
    return;
  }

  const readMoreBtn = event.target.closest('.readmore-btn');
  if (readMoreBtn) {
    const textBlock = readMoreBtn.previousElementSibling;
    textBlock.classList.toggle('short');
    readMoreBtn.textContent = textBlock.classList.contains('short') ? 'Читать далее' : 'Свернуть';
  }
});

const addForm = document.getElementById('addArticleForm');
const postTitleInput = document.getElementById('postTitle');
const postTextInput = document.getElementById('postText');
const postTagsInput = document.getElementById('postTags');

addForm.addEventListener('submit', async function(event) {
  event.preventDefault();

  const titleValue = postTitleInput.value.trim();
  const textValue = postTextInput.value.trim();
  const tagsValue = postTagsInput.value.trim() || '#электричество';

  if (titleValue.length < 5 || textValue.length < 10) {
    alert('Пожалуйста, заполните заголовок (от 5 симв.) и текст (от 10 симв.)!');
    return;
  }

  const today = new Date();
  const formattedDate = today.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
  const isoDate = today.toISOString().split('T')[0];

  const articleData = {
    title: titleValue,
    date: formattedDate,
    isoDate: isoDate,
    text: textValue,
    tags: tagsValue
  };

  if (isLocalMode) {
    const newPost = { id: Date.now(), ...articleData, likes: 0 };
    allArticles.unshift(newPost);
    localStorage.setItem('electricityArticles', JSON.stringify(allArticles));
    renderArticles(allArticles);
    addForm.reset();
    return;
  }

  try {
    const response = await fetch('/api/posts', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(articleData)
    });

    if (response.ok) {
      const createdArticle = await response.json();
      allArticles.unshift(createdArticle);
      renderArticles(allArticles);
      addForm.reset();
    } else {
      alert('Ошибка при сохранении статьи на сервере.');
    }
  } catch (error) {
    console.error('Сетевая ошибка:', error);
  }
});