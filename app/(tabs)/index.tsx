import React, { useState } from 'react';
import { StyleSheet, View, TextInput, TouchableOpacity, ScrollView, Image, KeyboardAvoidingView, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context'; 

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useColorScheme } from '@/hooks/use-color-scheme';

// Компонент иконки в шапке
const HeaderIcon = ({ title }: { title: string }) => (
  <View style={styles.headerIconContainer}>
    <ThemedText style={styles.headerIconPlaceholder}>{title}</ThemedText>
  </View>
);

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme() ?? "light";

  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  // Исправленный тип массива (T[] вместо Array<T>), чтобы убрать желтое предупреждение
  const [messages, setMessages] = useState<{ text: string; sender: "user" | "ai" }[]>([]);

  const sendMessage = async () => {
    if (inputText.trim() === '' || isLoading) return;

    const userMessage = { text: inputText, sender: "user" as const };
    setMessages(prev => [...prev, userMessage]);
    
    const currentInput = inputText;
    setInputText('');
    setIsLoading(true);

    try {
      const apiKey = process.env.EXPO_PUBLIC_OPENROUTER_API_KEY;

      const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          "HTTP-Referer": "https://localhost:8081",
          "X-Title": "Qwen 3.6 App",
        },
        body: JSON.stringify({
          // Используем выбранную тобой новую модель
          "model": "qwen/qwen3.6-plus-preview:free", 
          "messages": [{ "role": "user", "content": currentInput }]
        })
      });
      
      const data = await response.json();

      if (data.choices && data.choices[0]) {
        const aiText = data.choices[0].message.content;
        setMessages(prev => [...prev, { text: aiText, sender: 'ai' as const }]);
      } else if (data.error) {
        throw new Error(data.error.message);
      } else {
        throw new Error("Empty response");
      }

    } catch (error: any) {
      console.error("API Error:", error.message);
      setMessages(prev => [...prev, { 
        text: `Ошибка: ${error.message || "Проверь ключ или сеть"}`, 
        sender: 'ai' as const 
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
      style={{ flex: 1 }}
    >
      <View style={{
          flex: 1,
          backgroundColor: colorScheme === "dark" ? "#0D0D0F" : "#F2F2F7",
          paddingTop: insets.top,
        }}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <HeaderIcon title="⚙️" />
            <HeaderIcon title="💬" />
          </View>
          <ThemedText type="defaultSemiBold" style={styles.headerTitle}>
            Qwen 3.6 Plus
          </ThemedText>
          <View style={styles.headerRight}>
            <HeaderIcon title="📝" />
          </View>
        </View>

        {/* Chat Content */}
        <ScrollView 
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {messages.length === 0 && (
            <View style={styles.emptyState}>
              <Image 
                source={{ uri: "https://img.icons8.com/color/96/robot-2.png" }} 
                style={styles.aiLogoLarge} 
              />
              <ThemedText type="title" style={styles.meetText}>Meet Qwen 3.6</ThemedText>
              <ThemedText type="default" style={styles.heroText}>
                The next-generation evolution of the Qwen series.
              </ThemedText>
            </View>
          )}

          {messages.map((msg, index) => (
            <ThemedView 
              key={index} 
              style={[
                styles.bubbleContainer, 
                msg.sender === "user" ? styles.bubbleUser : styles.bubbleAI
              ]}
            >
              <ThemedText style={[
                  styles.bubbleText, 
                  msg.sender === "user" && { color: "white" }
                ]}
              >
                {msg.text}
              </ThemedText>
            </ThemedView>
          ))}

          {isLoading && (
            <View style={[styles.bubbleContainer, styles.bubbleAI, { opacity: 0.6 }]}>
              <ThemedText style={styles.bubbleText}>Qwen печатает...</ThemedText>
            </View>
          )}
        </ScrollView>

        {/* Input Bar */}
        <View style={[
            styles.inputBar, 
            { paddingBottom: Math.max(insets.bottom, 10) }
          ]}
        >
          <TouchableOpacity style={styles.iconButton}>
            <ThemedText style={styles.plusIcon}>+</ThemedText>
          </TouchableOpacity>
          <TextInput
            style={[
              styles.textInput, 
              { color: colorScheme === "dark" ? "white" : "black" }
            ]}
            placeholder="Ask anything..."
            placeholderTextColor={colorScheme === "dark" ? "#8e8e93" : "#c7c7cc"}
            value={inputText}
            onChangeText={setInputText}
            multiline
          />
          <TouchableOpacity 
            style={styles.iconButton} 
            onPress={sendMessage}
            disabled={isLoading || inputText.trim() === ''}
          >
            <View style={[
                styles.sendButtonCircle, 
                { opacity: (inputText.length > 0 && !isLoading) ? 1 : 0.5 }
              ]}
            >
              <ThemedText style={styles.sendIcon}>↑</ThemedText>
            </View>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    height: 50,
  },
  headerLeft: {
    flexDirection: "row",
    gap: 12,
  },
  headerIconContainer: {
    padding: 6,
    backgroundColor: "#1C1C1E",
    borderRadius: 8,
  },
  headerIconPlaceholder: {
    fontSize: 16,
  },
  headerRight: {},
  headerTitle: {
    fontSize: 16,
  },
  scrollContent: {
    paddingTop: 40,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  emptyState: {
    alignItems: "center",
    gap: 20,
  },
  aiLogoLarge: {
    width: 80,
    height: 80,
    opacity: 0.8,
  },
  meetText: {
    fontSize: 34,
    lineHeight: 41,
    letterSpacing: 0.37,
  },
  heroText: {
    textAlign: "center",
    fontSize: 17,
    color: "#8E8E8E",
    lineHeight: 22,
    marginHorizontal: 10,
  },
  bubbleContainer: {
    maxWidth: "85%",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 18,
    marginVertical: 6,
  },
  bubbleUser: {
    alignSelf: "flex-end",
    backgroundColor: "#007AFF",
  },
  bubbleAI: {
    alignSelf: "flex-start",
    backgroundColor: "#1C1C1E",
  },
  bubbleText: {
    fontSize: 17,
    lineHeight: 22,
  },
  inputBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingTop: 10,
    backgroundColor: "#1C1C1E",
  },
  textInput: {
    flex: 1,
    fontSize: 17,
    backgroundColor: "#2C2C2E",
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginHorizontal: 10,
    maxHeight: 120,
  },
  iconButton: {
    padding: 4,
  },
  plusIcon: {
    fontSize: 28,
    color: "#8E8E93",
  },
  sendButtonCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#007AFF",
    justifyContent: "center",
    alignItems: "center",
  },
  sendIcon: {
    fontSize: 18,
    color: "white",
    fontWeight: "bold",
  },
});