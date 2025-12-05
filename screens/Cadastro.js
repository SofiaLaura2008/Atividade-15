import React, { useState, useEffect } from "react";
import { View, Text, TextInput, Button, StyleSheet, Platform, Alert } from "react-native";
import * as Notifications from "expo-notifications";
import * as Device from "expo-device";
import { api } from "../api";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export default function RegisterScreen({ navigation }) {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [token, setToken] = useState("");
  const [loadingRegister, setLoadingRegister] = useState(false);

  useEffect(() => {
    registerForPushNotificationsAsync();
  }, []);

  async function registerForPushNotificationsAsync() {
    let token;

    if (!Device.isDevice) {
      Alert.alert("Erro", "Você precisa testar em um dispositivo físico!");
      return;
    }

    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== "granted") {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== "granted") {
      Alert.alert("Erro", "Permissão de notificação negada!");
      return;
    }

    const tokenData = await Notifications.getExpoPushTokenAsync();
    token = tokenData.data;

    console.log("TOKEN OBTIDO:", token);
    Alert.alert("Token gerado:", token);

    setToken(token);

    if (Platform.OS === "android") {
      await Notifications.setNotificationChannelAsync("default", {
        name: "default",
        importance: Notifications.AndroidImportance.MAX,
      });
    }
  }

  async function register() {
    if (!nome || !email || !senha || !token) {
      return alert("Preencha todos os campos e permita notificações!");
    }

    try {
      setLoadingRegister(true);

      await api.createUser({
        name: nome,
        email,
        password: senha,
        token,
      });

      alert("Usuário cadastrado com sucesso!");
      navigation.navigate("Login");
    } catch (err) {
      alert("Erro ao cadastrar usuário");
      console.log(err);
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
