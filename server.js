const express = require("express");
const cors = require("cors");
const { createClient } = require("@supabase/supabase-js");

const app = express();
app.use(cors());
app.use(express.json());

// 🔥 CONFIG DO SUPABASE
const SUPABASE_URL = "https://tjzcqeactgfllckdhvjz.supabase.co";
const SUPABASE_ANON =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRqemNxZWFjdGdmbGxja2Rodmp6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjUyMDM5NDEsImV4cCI6MjA4MDc3OTk0MX0.bSatEPXuozxKviWhz8XQemTT_BiXAeGOuaS7MQnMc9c";

// Criar cliente Supabase
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON);

// =====================================================================
// 📌 LISTAR USUÁRIOS
// =====================================================================
app.get("/usuarios", async (req, res) => {
  const { data, error } = await supabase
    .from("usuarios")
    .select("*")
    .order("id", { ascending: true });

  if (error) {
    console.log("❌ ERRO AO LISTAR:", error);
    return res.status(400).json({ error });
  }

  res.json(data);
});

// =====================================================================
// 📌 CADASTRAR USUÁRIO
// =====================================================================
app.post("/usuarios", async (req, res) => {
  const { nome, email, senha, tokenExpo } = req.body;

  if (!nome || !email || !senha) {
    return res.status(400).json({ error: "Preencha todos os campos." });
  }

  const { data, error } = await supabase
    .from("usuarios")
    .insert([
      {
        nome,
        email,
        senha,
        tokenexpo: tokenExpo || null,
      },
    ])
    .select();

  if (error) {
    console.log("❌ ERRO AO SALVAR:", error);
    return res.status(400).json({ error });
  }

  res.json({
    sucesso: true,
    usuario: data[0],
  });
});

// =====================================================================
// 📌 SERVIDOR LOCAL
// =====================================================================
app.listen(3000, "0.0.0.0", () => {
  console.log("Servidor rodando em:");
  console.log("➡ PC: http://localhost:3001");
  console.log("➡ Celular: http://SEU_IP_LOCAL:3000");
});
