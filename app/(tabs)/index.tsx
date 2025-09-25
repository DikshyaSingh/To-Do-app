import { useAuth } from '@/context/AuthContext';
import { useTracker } from '@/context/TrackerContext';
import { Link } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Appbar, Button, Card, Divider, ProgressBar, Text } from 'react-native-paper';
import { verticalScale } from 'react-native-size-matters';


export default function HomeScreen() {
  const { goals, statsFor, markTodayCompleted } = useTracker();
  const { user } = useAuth();

  return (
    <ScrollView style={styles.container}>
      
        <Appbar.Content title={`Hi, ${user?.username ?? 'Learner'}`} />
      
      {goals.map((g) => {
        const s = statsFor(g.id);
        return (
          <Card key={g.id} style={styles.card}>
            <Card.Title title={g.title} subtitle={`${s.progressPercentage.toFixed(0)}% complete`} />
            <Card.Content>
              <Text>Target: {g.targetDays} days</Text>
              <Text>Completed: {g.completedDates.length} days</Text>
              <Text>Remaining: {s.remainingDays} days</Text>
              <ProgressBar progress={s.progressPercentage / 100} style={styles.progress} />
              <Divider style={styles.divider} />
              <Text>Streak: {s.streakCount} days 🔥  Best: {s.bestStreak}</Text>
            </Card.Content>
            <Card.Actions>
              <Button mode="contained" onPress={() => markTodayCompleted(g.id)} disabled={s.isTodayCompleted}>
                {s.isTodayCompleted ? 'Today Completed' : 'Mark Today'}
              </Button>
              <Link href={`/goal/${g.id}` as any} asChild>
                <Button>Details</Button>
              </Link>
            </Card.Actions>
          </Card>
          
        );
      })}
      <View  style={{height:verticalScale(60)}}/>
      
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    marginTop:30,
    
  },
  card: {
    marginTop: 12,
    marginBottom:5,
  },
  progress: {
    marginTop: 12,
    height: 10,
    borderRadius: 8,
  },
  divider: { marginVertical: 12 },
});
