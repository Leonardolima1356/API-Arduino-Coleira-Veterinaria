const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

app.post("/dados", (req, res) => {
    const { bpm, temperatura, acel, gyro } = req.body;

    // Insere no banco
    const query = `
        INSERT INTO sensores 
        (bpm, temperatura, ax, ay, az, gx, gy, gz) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const params = [
        bpm || null,
        temperatura || null,
        acel?.x || null,
        acel?.y || null,
        acel?.z || null,
        gyro?.x || null,
        gyro?.y || null,
        gyro?.z || null
    ];

    db.run(query, params, function(err) {
        if (err) {
            console.error("Erro ao salvar no banco:", err);
            return res.status(500).json({ erro: "Falha ao salvar dados" });
        }

        console.log("✔ Dados salvos! ID =", this.lastID);

        res.json({
            status: "ok",
            mensagem: "Dados recebidos e armazenados",
            id: this.lastID
        });
    });
});

app.get("/dados", (req, res) => {
    db.all("SELECT * FROM sensores ORDER BY id DESC LIMIT 20", [], (err, rows) => {
        if (err) return res.status(500).json({ erro: "Erro ao buscar dados" });
        res.json(rows);
    });
});

app.listen(PORT, () => {
    console.log(`🚀 API rodando em http://localhost:${PORT}`);
});