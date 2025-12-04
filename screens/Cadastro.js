import React, { useState, useEffect } from "react";
import { View, Text, TextInput, Button, StyleSheet, ActivityIndicator } from "react-native";
import * as Notifications from "expo-notifications";
import { api } from "../api";

export default function RegisterScreen({ navigation }) {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [token, setToken] = useState("");
  const [loadingRegister, setLoadingRegister] = useState(false); 

  async function getToken() {
  if (!Device.isDevice) {
    alert("Você precisa testar em um dispositivo físico!");
    return;
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== "granted") {
    alert("Permissão de notificação negada!");
    return;
  }

  const tokenData = await Notifications.getExpoPushTokenAsync();
  console.log("Token obtido:", tokenData.data);
  setToken(tokenData.data);

  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("default", {
      name: "default",
      importance: Notifications.AndroidImportance.MAX,
    });
  }
}


  async function register() {
    if (!nome || !email || !senha || !token) {
      return alert("Preencha todos os campos e aguarde a geração do token!");
    }

    try {
      setLoadingRegister(true);
      await api.createUser({ name: nome, email, password: senha, token });
      alert("Usuário cadastrado!");
      navigation.navigate("Login");
    } catch (err) {
      alert(err.message);
    } finally {
      setLoadingRegister(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Cadastro de Usuário</Text>

      <TextInput placeholder="Nome" onChangeText={setNome} style={styles.input} />
      <TextInput placeholder="Email" onChangeText={setEmail} style={styles.input} />
      <TextInput placeholder="Senha" secureTextEntry onChangeText={setSenha} style={styles.input} />

      <Button 
        title={loadingRegister ? "Cadastrando..." : "Cadastrar"} 
        onPress={register} 
        disabled={loadingRegister} 
      />


      <View style={{ height: 10 }} />
      <Button title="Login" onPress={() => navigation.navigate("Login")} />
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
