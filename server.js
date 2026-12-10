const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const app = express();
const PORT = 3000;

app.use(express.static('public'));
app.use(express.json());

const db = new sqlite3.Database('./blog.db', (err) => {
  if (err) {
    console.error('Ошибка подключения к базе данных:', err.message);
  } else {
    console.log('Успешное подключение к базе данных SQLite (blog.db).');
  }
});

db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS posts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    date TEXT NOT NULL,
    isoDate TEXT NOT NULL,
    text TEXT NOT NULL,
    tags TEXT DEFAULT '#электричество',
    likes INTEGER DEFAULT 0
  )`);

  db.get('SELECT COUNT(*) AS count FROM posts', (err, row) => {
    if (!err && row && row.count === 0) {
      const insert = 'INSERT INTO posts (title, date, isoDate, text, tags) VALUES (?, ?, ?, ?, ?)';
      const initialPosts = [
        [
          'Закон Ома простыми словами',
          '5 ноября 2026',
          '2026-11-05',
          'Закон Ома связывает три главные величины: напряжение, ток и сопротивление. Представьте себе водопроводную трубу: напряжение — это давление воды, ток — это количество воды, протекающей за секунду, а сопротивление — это ширина трубы. Чем шире труба (меньше сопротивление), тем больше воды (тока) пройдет через нее. Формула проста: I = U / R.',
          '#законОма #напряжение #ток'
        ],
        [
          'Почему провода греются? Закон Джоуля — Ленца',
          '8 ноября 2026',
          '2026-11-08',
          'Вы когда-нибудь замечали, что блок питания ноутбука или зарядка телефона нагреваются? Это работает закон Джоуля-Ленца. Когда электрический ток проходит через проводник с сопротивлением, часть энергии тратится на нагрев. Именно поэтому нельзя включать в один удлинитель много мощных приборов (например, обогреватель и микроволновку) — провода могут перегреться и расплавиться, что приведет к короткому замыканию.',
          '#ДжоульЛенц #нагрев #безопасность'
        ],
        [
          'Как на самом деле движутся электроны в проводе?',
          '12 ноября 2026',
          '2026-11-12',
          'Многие думают, что после нажатия выключателя электроны мчатся по медному проводу со скоростью света. На самом деле их направленная скорость (скорость дрейфа) составляет всего доли миллиметра в секунду! Свет загорается мгновенно потому, что по всей длине провода почти со скоростью света распространяется само электрическое поле, которое одновременно толкает все свободные электроны в цепи.',
          '#электроны #ток #проводник #физика'
        ],
        [
          'Постоянный и переменный ток: спор Эдисона и Теслы',
          '18 ноября 2026',
          '2026-11-18',
          'В батарейках и аккумуляторах течёт постоянный ток (DC) — электроны движутся строго в одном направлении. А в наших розетках течёт переменный ток (AC), который меняет направление 50 раз в секунду (частота 50 Гц). Никола Тесла доказал, что переменный ток гораздо выгоднее передавать на большие расстояния через трансформаторы без огромных потерь на нагрев проводов.',
          '#Тесла #Эдисон #переменныйток #розетка'
        ],
        [
          'Зачем в щитке нужны автоматы и УЗО?',
          '25 ноября 2026',
          '2026-11-25',
          'Автоматический выключатель защищает проводку от перегрузки и короткого замыкания: если ток резко вырастет, электромагнитный или тепловой расцепитель за доли секунды разомкнёт цепь. А устройство защитного отключения (УЗО) следит за утечкой тока: если человек случайно коснётся повреждённого провода, УЗО заметит разницу токов и мгновенно обесточит квартиру.',
          '#электрика #безопасность #УЗО #физикавбыту'
        ]
      ];

      initialPosts.forEach(post => db.run(insert, post));
      console.log('5 стартовых статей об электричестве добавлены в базу данных.');
    }
  });
});

app.get('/api/posts', (req, res) => {
  db.all('SELECT * FROM posts ORDER BY id DESC', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post('/api/posts', (req, res) => {
  const { title, date, isoDate, text, tags } = req.body;
  if (!title || !text) {
    return res.status(400).json({ error: 'Заголовок и текст статьи обязательны!' });
  }
  const finalTags = tags || '#электричество';
  db.run(
    'INSERT INTO posts (title, date, isoDate, text, tags) VALUES (?, ?, ?, ?, ?)',
    [title, date, isoDate, text, finalTags],
    function(err) {
      if (err) return res.status(500).json({ error: err.message });
      res.status(201).json({
        id: this.lastID,
        title,
        date,
        isoDate,
        text,
        tags: finalTags,
        likes: 0
      });
    }
  );
});

app.patch('/api/posts/:id/like', (req, res) => {
  const postId = Number(req.params.id);
  db.run('UPDATE posts SET likes = likes + 1 WHERE id = ?', [postId], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Лайк засчитан', changes: this.changes });
  });
});

app.listen(PORT, () => {
  console.log(`Сервер и API запущены: http://localhost:${PORT}`);
});