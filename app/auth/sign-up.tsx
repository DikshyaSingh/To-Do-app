import { useAuth } from '@/context/AuthContext';
import { Link, Redirect } from 'expo-router';
import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Appbar, Avatar, Button, Card, Text, TextInput } from 'react-native-paper';

export default function SignUpScreen() {
  const { user, signUp } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (user) return <Redirect href="/(tabs)" />;

  const onSubmit = async () => {
    setError(null);
    setLoading(true);
    try {
      await signUp(email.trim(), password, username.trim());
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Appbar.Header>
        <Appbar.Content title="Sign Up" />
      </Appbar.Header>
      <Card style={styles.card}>
        <Card.Content>
          <View style={{ alignItems: 'center', marginBottom: 8 }}>
            <Avatar.Icon icon="account-plus" size={72} />
          </View>
          <TextInput style={{margin:10}} label="Username" value={username} onChangeText={setUsername} left={<TextInput.Icon icon="account" />} />
          <TextInput style={{margin:10}} label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" left={<TextInput.Icon icon="email" />} />
          <TextInput style={{margin:10}} label="Password" value={password} onChangeText={setPassword} secureTextEntry left={<TextInput.Icon icon="lock" />} />
          {error && <Text style={{ color: 'red', marginTop: 8 }}>{error}</Text>}
          <Button mode="contained" style={{ marginTop: 12 }} onPress={onSubmit} loading={loading}>
            Create Account
          </Button>
          <Link style={{marginTop:20,color:"white", textAlign:"center"}} href="/auth/sign-in">Already have an account? Sign In</Link>
        </Card.Content>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  card: { margin: 16 },
});


