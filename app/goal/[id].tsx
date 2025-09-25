import { useTracker } from '@/context/TrackerContext';
import { useLocalSearchParams } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Appbar, Button, Card, Divider, ProgressBar, Text, TextInput } from 'react-native-paper';

export default function GoalDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { goals, statsFor, markTodayCompleted, setNoteForDate, setGoalDays } = useTracker();
  const goal = useMemo(() => goals.find((g) => g.id === id), [goals, id]);
  const stats = useMemo(() => (goal ? statsFor(goal.id) : null), [goal, statsFor]);
  const [newTarget, setNewTarget] = useState(goal ? String(goal.targetDays) : '0');

  if (!goal || !stats) return null;

  return (
    <View style={styles.container}>
      
        <Text style={{fontSize:20, fontWeight:"bold",textAlign:"center"}} >{goal.title}</Text>
     
      <View style={styles.content}>
        <Card style={styles.card}>
          <Card.Title title="Progress" subtitle={`${stats.progressPercentage.toFixed(0)}% complete`} />
          <Card.Content>
            <Text>Target: {goal.targetDays} days</Text>
            <Text>Completed: {goal.completedDates.length} days</Text>
            <Text>Remaining: {stats.remainingDays} days</Text>
            <ProgressBar progress={stats.progressPercentage / 100} style={styles.progress} />
            <Divider style={styles.divider} />
            <Text>Streak: {stats.streakCount} days 🔥  Best: {stats.bestStreak}</Text>
          </Card.Content>
          <Card.Actions>
            <Button mode="contained" onPress={() => markTodayCompleted(goal.id)} disabled={stats.isTodayCompleted}>
              {stats.isTodayCompleted ? 'Today Completed' : 'Mark Today'}
            </Button>
          </Card.Actions>
        </Card>

        <Card style={styles.card}>
          <Card.Title title="Edit Target" />
          <Card.Content>
            <TextInput value={newTarget} onChangeText={setNewTarget} keyboardType="number-pad" />
            <Button style={{ marginTop: 8 }} onPress={() => setGoalDays(goal.id, Number(newTarget))}>Save Target</Button>
          </Card.Content>
        </Card>

        <Card style={styles.card}>
          <Card.Title title="Recent Notes" />
          <Card.Content>
            {goal.completedDates.slice(-7).reverse().map((iso) => (
              <View key={iso} style={{ marginBottom: 8 }}>
                <Text variant="titleSmall">{iso}</Text>
                <TextInput
                  value={goal.notesByDate[iso] ?? ''}
                  onChangeText={(t) => setNoteForDate(goal.id, iso, t)}
                  placeholder="Add note..." style={{margin:10}}
                />
              </View>
            ))}
          </Card.Content>
        </Card>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1,  marginTop:20 },
  content: { padding: 16 },
  card: { marginBottom: 16 ,marginTop:20 },
  progress: { marginTop: 15, height: 10, borderRadius: 8 },
  divider: { marginVertical: 12 },
});


