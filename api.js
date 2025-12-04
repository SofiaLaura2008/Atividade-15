const API_URL = "https://atividade-15.onrender.com"; // URL do seu servidor no Render

export const api = {
  getUsuarios: async () => {
    const res = await fetch(`${API_URL}/usuarios`);
    if (!res.ok) throw new Error("Erro ao listar usuários");
    return res.json();
  },

  createUser: async ({ name, email, password, token }) => {
    const res = await fetch(`${API_URL}/usuarios`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ 
        nome: name, 
        email, 
        senha: password, 
        tokenExpo: token // envia o token para o backend
      }),
    });

    if (!res.ok) {
      const errorData = await res.json();
      throw new Error(errorData.error || "Erro ao cadastrar usuário");
    }

    return res.json();
  },
};
