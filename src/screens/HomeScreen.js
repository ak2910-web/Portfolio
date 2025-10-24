import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/MaterialIcons';

const HomeScreen = ({ navigation }) => {
  const handleLogout = () => {
    navigation.navigate('Login');
  };

  return (
    <LinearGradient
      colors={['#1a1a2e', '#16213e', '#0f3460']}
      style={styles.container}
    >
      <StatusBar barStyle="light-content" backgroundColor="#1a1a2e" />
      
      <View style={styles.header}>
        <View style={styles.logoContainer}>
          <Icon name="psychology" size={40} color="#e94560" />
          <Text style={styles.appName}>OldAi</Text>
        </View>
        <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
          <Icon name="logout" size={24} color="#e94560" />
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <Text style={styles.welcomeText}>Welcome to OldAi!</Text>
        <Text style={styles.subtitle}>You have successfully logged in.</Text>
        
        <View style={styles.featureCard}>
          <Icon name="smart-toy" size={30} color="#e94560" />
          <Text style={styles.featureTitle}>AI Assistant</Text>
          <Text style={styles.featureDescription}>
            Your intelligent companion for the modern world
          </Text>
        </View>

        <View style={styles.featureCard}>
          <Icon name="analytics" size={30} color="#e94560" />
          <Text style={styles.featureTitle}>Analytics</Text>
          <Text style={styles.featureDescription}>
            Deep insights and data visualization
          </Text>
        </View>

        <View style={styles.featureCard}>
          <Icon name="settings" size={30} color="#e94560" />
          <Text style={styles.featureTitle}>Settings</Text>
          <Text style={styles.featureDescription}>
            Customize your experience
          </Text>
        </View>
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 20,
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  appName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginLeft: 10,
    letterSpacing: 1,
  },
  logoutButton: {
    padding: 10,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  welcomeText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: '#ccc',
    textAlign: 'center',
    marginBottom: 40,
  },
  featureCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 15,
    padding: 20,
    marginBottom: 15,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  featureTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 10,
    marginBottom: 5,
  },
  featureDescription: {
    fontSize: 14,
    color: '#ccc',
    textAlign: 'center',
  },
});

export default HomeScreen;