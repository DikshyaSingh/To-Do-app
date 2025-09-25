import { useTracker } from '@/context/TrackerContext';
import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Button, Dialog, List, Portal, Text, TextInput } from 'react-native-paper';
import { verticalScale } from 'react-native-size-matters';

export default function HistoryScreen() {
  const { goals, setNoteForDate } = useTracker();
  const [selected, setSelected] = useState<{ goalId: string; date: string } | null>(null);
  const [note, setNote] = useState('');

  const sortedByGoal = useMemo(
    () => goals.map((g) => ({ goal: g, dates: [...g.completedDates].sort().reverse() })),
    [goals]
  );

  return (
    <ScrollView style={styles.container}>
      {sortedByGoal.map(({ goal, dates }) => (
        <View key={goal.id} style={{ marginBottom: 16 }}>
          <Text variant="titleMedium" style={styles.header}>{goal.title}</Text>
          {dates.length > 0 ? (
            dates.map((date) => (
              <List.Item
                key={`${goal.id}-${date}`}
                title={date}
                description={goal.notesByDate[date] ? `Note: ${goal.notesByDate[date]}` : undefined}
                left={(props: any) => <List.Icon {...props} icon="check-circle" />}
                right={() => (
                  <Button onPress={() => { 
                    setSelected({ goalId: goal.id, date }); 
                    setNote(goal.notesByDate[date] ?? ''); 
                  }}>
                    Add/Edit Note
                  </Button>
                )}
              />
            ))
          ) : (
            <Text>No days logged yet for this goal.</Text>
          )}
        </View>
      ))}
      
      <Portal>
        <Dialog visible={!!selected} onDismiss={() => setSelected(null)}>
          <Dialog.Title>{selected?.date}</Dialog.Title>
          <Dialog.Content>
            <TextInput
              placeholder="Add a note for this day"
              value={note}
              onChangeText={setNote}
              multiline
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setSelected(null)}>Cancel</Button>
            <Button onPress={async () => { 
              if (selected) await setNoteForDate(selected.goalId, selected.date, note); 
              setSelected(null); 
            }}>
              Save
            </Button>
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
    marginTop: 30,
  },
  header: {
    marginBottom: 8,
  },
});