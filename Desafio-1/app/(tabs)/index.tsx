import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
  Platform,
} from "react-native";

type Joke = {
  id: number;
  type: string;
  setup?: string;
  delivery?: string;
  joke?: string;
};

const API_URL = "https://v2.jokeapi.dev/joke/Any?amount=10";

export default function App() {
  const [jokes, setJokes] = useState<Joke[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [query, setQuery] = useState("");

  
  async function load(isRefreshing = false) {
    if (isRefreshing) setRefreshing(true);
    else setLoading(true);

    try {
      const res = await fetch(API_URL);
      const data = await res.json();
      setJokes(data.jokes || [data]);
    } catch (err) {
      console.error("Erro ao buscar piadas:", err);
    } finally {
      if (isRefreshing) setRefreshing(false);
      else setLoading(false);
    }
  }

  
  useEffect(() => {
    load();
  }, []);

 
  const filtered = jokes.filter(
    (j) =>
      j.joke?.toLowerCase().includes(query.toLowerCase()) ||
      j.setup?.toLowerCase().includes(query.toLowerCase()) ||
      j.delivery?.toLowerCase().includes(query.toLowerCase())
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator size="large" color="#333" />
        <Text style={styles.muted}>Carregando piadas...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <TextInput
        placeholder="Buscar piada..."
        value={query}
        onChangeText={setQuery}
        style={styles.input}
      />

      <FlatList
        data={filtered}
        keyExtractor={(_, index) => String(index)}
        onRefresh={() => load(true)} // pull-to-refresh
        refreshing={refreshing}
        ListEmptyComponent={
          <Text style={styles.muted}>Nenhuma piada encontrada.</Text>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.cardType}>{item.type}</Text>
            {item.joke ? (
              <Text style={styles.cardJoke}>{item.joke}</Text>
            ) : (
              <>
                <Text style={styles.cardSetup}>{item.setup}</Text>
                <Text style={styles.cardDelivery}>{item.delivery}</Text>
              </>
            )}
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F7F8FA" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  muted: { color: "#666", marginTop: 8 },

  input: {
    margin: 16,
    backgroundColor: "#FFF",
    padding: 12,
    borderRadius: 10,
    borderColor: "#DDD",
    borderWidth: StyleSheet.hairlineWidth,
  },

  card: {
    backgroundColor: "#FFF",
    marginHorizontal: 16,
    marginVertical: 8,
    padding: 14,
    borderRadius: 10,
    borderColor: "#EEE",
    borderWidth: StyleSheet.hairlineWidth,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 3,
      },
      web: {
        boxShadow: "0px 2px 4px rgba(0,0,0,0.1)",
      },
    }),
  },

  cardType: {
    fontSize: 13,
    fontWeight: "600",
    color: "#333",
    marginBottom: 6,
  },
  cardJoke: { fontSize: 16, color: "#333" },
  cardSetup: { fontSize: 16, fontWeight: "600", color: "#222" },
  cardDelivery: { fontSize: 15, color: "#555", marginTop: 6 },
});
