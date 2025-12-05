import React, { useState } from "react";
import { View, Text, TextInput, Button, StyleSheet } from "react-native";
import { api } from "../api";

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");

  async function login() {
    if (!email || !senha) {
      return alert("Preencha todos os campos!");
    }

    try {
      const users = await api.getUsuarios(); 

      console.log("USUÁRIOS RECEBIDOS:", users);

      const user = users.find(
        (u) => u.email === email && u.senha === senha
      );

      if (!user) {
        return alert("Email ou senha incorretos!");
      }

      alert("Login realizado com sucesso!");
      navigation.navigate("Inicial", { user });
    } catch (error) {
      console.log("ERRO LOGIN:", error);
      alert("Erro ao tentar logar!");
    }
  }




  return (
    <View style={styles.container}>
      <Text style={styles.title}>Login</Text>

      <TextInput
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        style={styles.input}
      />
      <TextInput
        placeholder="Senha"
        value={senha}
        onChangeText={setSenha}
        secureTextEntry
        style={styles.input}
      />

      <Button title="Entrar" onPress={login} />
      <View style={{ height: 10 }} />
      <Button title="Cadastrar" onPress={() => navigation.navigate("Cadastro")} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,                 
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
  },
  input: {
    width: "100%",
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 10,
    marginVertical: 5,
    borderRadius: 5,
  },
});
