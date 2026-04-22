const express = require("express");
const { Pool } = require("pg");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

const pool = new Pool({
  user: "nikolayuran",
  host: "localhost",
  database: "crm_db",
  password: "",
  port: 5432,
});

app.get("/", (req, res) => {
  res.send("CRM API працює 🚀");
});



// Додати клієнта
app.post("/clients", async (req, res) => {
  const { name, phone } = req.body;

  try {
    const result = await pool.query(
      "INSERT INTO clients (name, phone) VALUES ($1, $2) RETURNING *",
      [name, phone]
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).send("Помилка сервера");
  }
});

// Отримати всіх клієнтів
app.get("/clients", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM clients");
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).send("Помилка сервера");
  }
});

app.post("/orders", async (req, res) => {
  const { client_id, product_name, quantity, price } = req.body;

  try {
    const result = await pool.query(
      `INSERT INTO orders (client_id, product_name, quantity, price)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [client_id, product_name, quantity, price]
    );

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).send("Помилка сервера");
  }
});

app.get("/orders", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT orders.*, clients.name, clients.phone
      FROM orders
      JOIN clients ON orders.client_id = clients.id
      ORDER BY orders.created_at DESC
    `);

    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).send("Помилка сервера");
  }
});

// Оновити статус замовлення
app.put("/orders/:id/status", async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  try {
    const result = await pool.query(
      "UPDATE orders SET status = $1 WHERE id = $2 RETURNING *",
      [status, id]
    );

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).send("Помилка сервера");
  }
});

app.listen(5000, () => {
  console.log("Сервер запущено на http://localhost:5000");
});