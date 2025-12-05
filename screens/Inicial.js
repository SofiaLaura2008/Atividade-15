import React, { useState, useEffect, useRef } from "react";
import {StyleSheet, Text, View, Button, FlatList, Modal, TextInput, TouchableOpacity, Alert, Platform,} from "react-native";
import * as Notifications from "expo-notifications";
import { api } from "../api";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export default function Inicial({ navigation }) {
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [message, setMessage] = useState("");

  const notificationListener = useRef();
  const responseListener = useRef();

  useEffect(() => {
    loadUsers();

    notificationListener.current =
      Notifications.addNotificationReceivedListener((notification) =>
        console.log("Notificação recebida:", notification)
      );

    responseListener.current =
      Notifications.addNotificationResponseReceivedListener((response) =>
        console.log("Usuário clicou:", response)
      );

    return () => {
      if (notificationListener.current)
        notificationListener.current.remove();
      if (responseListener.current)
        responseListener.current.remove();
    };
  }, []);

  async function loadUsers() {
    try {
      const data = await api.getUsuarios();
      setUsers(data);
    } catch (err) {
      console.log("Erro ao carregar usuários:", err);
    }
  }

  async function sendNotification() {
    if (!message) return Alert.alert("Digite a mensagem!");
    if (!selectedUser) return;

    await fetch("https://exp.host/--/api/v2/push/send", {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Accept-encoding": "gzip, deflate",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        to: selectedUser.tokenexpo,
        sound: "default",
        title: `Mensagem para ${selectedUser.nome}`,
        body: message,
      }),
    });

    Alert.alert("Notificação enviada!");
    setModalVisible(false);
    setMessage("");
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Lista de Usuários</Text>

      <FlatList
        data={users}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.userItem}
            onPress={() => {
              setSelectedUser(item);
              setModalVisible(true);
            }}
          >
            <Text>{item.nome}</Text>
            <Text>{item.email}</Text>
          </TouchableOpacity>
        )}
      />

      <Button title="Sair" onPress={() => navigation.navigate("Login")} />

      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={{ fontWeight: "bold", marginBottom: 10 }}>
              Enviar notificação para {selectedUser?.nome}
            </Text>

            <TextInput
              placeholder="Mensagem"
              value={message}
              onChangeText={setMessage}
              style={styles.input}
            />

            <Button title="Enviar" onPress={sendNotification} />
            <View style={{ height: 10 }} />
            <Button title="Cancelar" onPress={() => setModalVisible(false)} />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#fff" },
  title: { fontSize: 22, fontWeight: "bold", marginBottom: 15 },
  userItem: { padding: 15, borderBottomWidth: 1, borderColor: "#ccc" },
  modalContainer: {
    flex: 1,
    justifyContent: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
    padding: 20,
  },
  modalContent: { backgroundColor: "#fff", padding: 20, borderRadius: 8 },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 10,
    marginBottom: 10,
    borderRadius: 5,
  },
});
