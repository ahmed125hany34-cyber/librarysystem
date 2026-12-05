const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(__dirname));

const db = new sqlite3.Database(path.join(__dirname, 'library.db'), (err) => {
    if (err) console.error('DB Error:', err.message);
    else console.log('Connected to library.db');
});

db.run(`
    CREATE TABLE IF NOT EXISTS books (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        price REAL NOT NULL,
        quantity INTEGER NOT NULL,
        image TEXT
    )
`);

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/api/books', (req, res) => {
    db.all('SELECT * FROM books', [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.post('/api/books', (req, res) => {
    const { title, price, quantity, image } = req.body;
    db.run(
        'INSERT INTO books (title, price, quantity, image) VALUES (?, ?, ?, ?)',
        [title, Number(price), Number(quantity), image || ''],
        function (err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ id: this.lastID, title, price, quantity, image });
        }
    );
});

app.put('/api/books/:id', (req, res) => {
    const { title, price, quantity } = req.body;
    db.run(
        'UPDATE books SET title = ?, price = ?, quantity = ? WHERE id = ?',
        [title, Number(price), Number(quantity), req.params.id],
        function (err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ updated: this.changes });
        }
    );
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});