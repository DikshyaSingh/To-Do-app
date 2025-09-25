import { useAuth } from '@/context/AuthContext';
import { useTracker } from '@/context/TrackerContext';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Button, Card, Dialog, Portal, Text, TextInput } from 'react-native-paper';
import { verticalScale } from 'react-native-size-matters';

export default function SettingsScreen() {
  const { goals, addGoal, deleteGoal, editGoal, clearProgress } = useTracker();
  const { signOutUser, deleteAccount } = useAuth();
  const [title, setTitle] = useState('New Goal');
  const [days, setDays] = useState('30');
  const [confirmVisible, setConfirmVisible] = useState(false);
  


  const onAddGoal = async () => {
    const parsed = Number(days);
    if (!Number.isFinite(parsed) || parsed <= 0) return;
    await addGoal(title, parsed);
    setTitle('New Goal');
    setDays('30');
  };

  return (
    <ScrollView style={styles.container}>
     
      <Card style={styles.card}>
        <Card.Title title="Create Goal" subtitle="Add a new learning goal" />
        <Card.Content>
          <TextInput label="Title" value={title} onChangeText={setTitle} />
          <TextInput label="Target Days" value={days} onChangeText={setDays} keyboardType="number-pad" />
          <Button mode="contained" style={styles.button} onPress={onAddGoal}>Add Goal</Button>
          {goals.map((g) => (
            <View key={g.id} style={{ marginTop: 8 }}>
              <Text>{g.title} — {g.targetDays} days</Text>
              <View style={{ flexDirection: 'row', gap: 8, marginTop: 4 }}>
                <Button onPress={() => editGoal(g.id, { title: g.title + ' ✏️' })}>Rename</Button>
                <Button onPress={() => deleteGoal(g.id)}>Delete</Button>
              </View>
            </View>
          ))}
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Title title="Danger Zone" subtitle="Reset all progress" />
        <Card.Content>
          <Button mode="contained-tonal" onPress={() => setConfirmVisible(true)}>
            Reset Progress
          </Button>
          <Text>Deletes completed days and notes.</Text>
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Title title="Account" />
        <Card.Content>
          <Button onPress={signOutUser}>Sign Out</Button>
          <Button textColor="red" onPress={deleteAccount}>Delete Account</Button>
        </Card.Content>
      </Card>

      <Portal>
        <Dialog visible={confirmVisible} onDismiss={() => setConfirmVisible(false)}>
          <Dialog.Title>Reset Progress?</Dialog.Title>
          <Dialog.Content>
            <Text>This will remove all completed days and notes. This action cannot be undone.</Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setConfirmVisible(false)}>Cancel</Button>
            <Button onPress={async () => { await clearProgress(); setConfirmVisible(false); }}>Confirm</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>

      <View  style={{height:verticalScale(60)}}/>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  card: {
    marginBottom: 16,
  },
  button: {
    marginTop: 12,
    marginBottom: 8,
  },
});


