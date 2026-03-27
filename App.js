import React, { useState } from 'react';
import { 
  StyleSheet, Text, View, TextInput, TouchableOpacity, 
  FlatList, Image, KeyboardAvoidingView, Platform, Alert, Keyboard, Pressable 
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';

// Componente de Item com animação simples de feedback
const MovieCard = ({ item, onRemove }) => (
  <View style={styles.itemLista}>
    <Image 
      source={{ uri: item.imagem }} 
      style={styles.capaFilme} 
      resizeMode="cover"
    />
    <View style={styles.infoFilme}>
      <View>
        <Text style={styles.textoItem} numberOfLines={2}>{item.texto}</Text>
        <Text style={styles.dataAdicao}>Adicionado em {item.data}</Text>
      </View>
      
      <TouchableOpacity
        activeOpacity={0.6}
        style={styles.botaoRemover}
        onPress={() => onRemove(item.id, item.texto)}
      >
        <Text style={styles.textoBotaoRemover}>✕ Remover</Text>
      </TouchableOpacity>
    </View>
  </View>
);

export default function App() {
  const [novaFilmeSerie, setNovaFilmeSerie] = useState('');
  const [urlImagem, setUrlImagem] = useState('');
  const [imagemSelecionada, setImagemSelecionada] = useState(null);
  const [listaFilmeSerie, setListaFilmeSerie] = useState([]);

  const adicionarFilmeSerie = () => {
    if (novaFilmeSerie.trim() === '') {
      Alert.alert("Campo Vazio", "Por favor, digite o nome do título.");
      return;
    }

    const novoItem = {
      id: String(Date.now()),
      texto: novaFilmeSerie.trim(),
      // Usar imagem selecionada, ou URL, ou imagem padrão
      imagem: imagemSelecionada || (urlImagem.includes('http') 
        ? urlImagem.trim() 
        : 'https://images.unsplash.com/photo-1594908900066-3f47337549d8?q=80&w=300&auto=format&fit=crop'),
      data: new Date().toLocaleDateString('pt-BR'),
    };

    setListaFilmeSerie(prev => [novoItem, ...prev]);
    setNovaFilmeSerie('');
    setUrlImagem('');
    setImagemSelecionada(null);
    Keyboard.dismiss();
  };

  const removerFilmeSerie = (id, titulo) => {
    Alert.alert(
      "Remover do Catálogo",
      `Tem certeza que deseja excluir "${titulo}"?`,
      [
        { text: "Manter", style: "cancel" },
        { 
          text: "Excluir", 
          style: "destructive", 
          onPress: () => setListaFilmeSerie(prev => prev.filter(item => item.id !== id)) 
        }
      ]
    );
  };

  const selecionarImagem = async () => {
    // Solicitar permissões
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permissão necessária', 'Precisamos de acesso à galeria para selecionar imagens.');
      return;
    }

    // Abrir seletor de imagem
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [2, 3], // Proporção típica de capas de filme
      quality: 0.8,
    });

    if (!result.canceled) {
      setImagemSelecionada(result.assets[0].uri);
      setUrlImagem(''); // Limpar URL se imagem foi selecionada
    }
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
    >
      <View style={styles.header}>
        <Text style={styles.titulo}>Lume</Text>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{listaFilmeSerie.length} Títulos</Text>
        </View>
      </View>

      <View style={styles.inputArea}>
        <TextInput
          style={styles.input}
          placeholder="Título (ex: Interstellar)"
          placeholderTextColor="#555"
          value={novaFilmeSerie}
          onChangeText={setNovaFilmeSerie}
        />
        <TextInput
          style={styles.input}
          placeholder="URL da Capa (opcional)"
          placeholderTextColor="#555"
          value={urlImagem}
          onChangeText={setUrlImagem}
          autoCapitalize="none"
          keyboardType="url"
        />
        <TouchableOpacity 
          activeOpacity={0.8} 
          style={styles.botaoSelecionarImagem} 
          onPress={selecionarImagem}
        >
          <Text style={styles.textoBotaoSelecionarImagem}>
            📸 Selecionar Imagem da Galeria
          </Text>
        </TouchableOpacity>
        {imagemSelecionada && (
          <View style={styles.previewImagem}>
            <Image source={{ uri: imagemSelecionada }} style={styles.previewCapa} />
            <Text style={styles.textoPreview}>Imagem selecionada</Text>
          </View>
        )}
        <TouchableOpacity 
          activeOpacity={0.8} 
          style={styles.botaoAdicionar} 
          onPress={adicionarFilmeSerie}
        >
          <Text style={styles.textoBotaoAdicionar}>+ ADICIONAR À LISTA</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={listaFilmeSerie}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <MovieCard item={item} onRemove={removerFilmeSerie} />
        )}
        contentContainerStyle={{ paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={() => (
          <View style={styles.containerVazio}>
            <Text style={styles.emojiVazio}>🎬</Text>
            <Text style={styles.textoVazio}>Sua estante está vazia.</Text>
            <Text style={styles.subtextoVazio}>Comece adicionando seus favoritos!</Text>
          </View>
        )}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A0A',
    paddingHorizontal: 20,
  },
  header: {
    marginTop: 70,
    marginBottom: 30,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  titulo: {
    fontSize: 32,
    fontWeight: '900',
    color: '#FFF1B8',
    letterSpacing: -1,
  },
  badge: {
    backgroundColor: '#222',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  badgeText: {
    color: '#FFF1B8',
    fontSize: 12,
    fontWeight: 'bold',
  },
  inputArea: {
    marginBottom: 30,
  },
  input: {
    backgroundColor: '#161616',
    height: 58,
    borderRadius: 14,
    paddingHorizontal: 18,
    fontSize: 16,
    color: '#FFF',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#222',
  },
  botaoAdicionar: {
    backgroundColor: '#FFF1B8',
    height: 58,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
  },
  textoBotaoAdicionar: {
    color: '#000',
    fontWeight: '800',
    fontSize: 14,
    letterSpacing: 0.5,
  },
  botaoSelecionarImagem: {
    backgroundColor: '#333',
    height: 50,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#444',
  },
  textoBotaoSelecionarImagem: {
    color: '#FFF1B8',
    fontWeight: '600',
    fontSize: 14,
  },
  previewImagem: {
    alignItems: 'center',
    marginBottom: 12,
  },
  previewCapa: {
    width: 100,
    height: 150,
    borderRadius: 8,
    marginBottom: 8,
  },
  textoPreview: {
    color: '#AAA',
    fontSize: 12,
  },
  itemLista: {
    flexDirection: 'row',
    backgroundColor: '#161616',
    borderRadius: 18,
    marginBottom: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#262626',
    elevation: 4,
  },
  capaFilme: {
    width: 100,
    height: 140,
  },
  infoFilme: {
    flex: 1,
    padding: 16,
    justifyContent: 'space-between',
  },
  textoItem: {
    fontSize: 18,
    fontWeight: '700',
    color: '#F2F2F2',
    marginBottom: 4,
  },
  dataAdicao: {
    fontSize: 12,
    color: '#666',
  },
  botaoRemover: {
    alignSelf: 'flex-start',
  },
  textoBotaoRemover: {
    color: '#FF6B6B',
    fontSize: 13,
    fontWeight: '600',
  },
  containerVazio: {
    marginTop: 80,
    alignItems: 'center',
    opacity: 0.5,
  },
  emojiVazio: {
    fontSize: 50,
    marginBottom: 10,
  },
  textoVazio: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '600',
  },
  subtextoVazio: {
    color: '#888',
    fontSize: 14,
    marginTop: 5,
  },
});