import { useEffect, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { Button, colors, Heading, Screen } from '../components/ui';

export default function TimerScreen() {
  const [seconds, setSeconds] = useState(90);
  const [running, setRunning] = useState(false);
  const timer = useRef(null);

  useEffect(() => {
    if (running) {
      timer.current = setInterval(() => setSeconds((value) => {
        if (value <= 1) {
          clearInterval(timer.current);
          setRunning(false);
          return 0;
        }
        return value - 1;
      }), 1000);
    }
    return () => clearInterval(timer.current);
  }, [running]);

  const display = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
  return (
    <Screen style={{ alignItems: 'center', justifyContent: 'center' }}>
      <Heading>Temps de repos</Heading>
      <Text style={{ color: seconds === 0 ? colors.accent : colors.text, fontSize: 74, fontWeight: '800', marginVertical: 28 }}>{display}</Text>
      <View style={{ flexDirection: 'row', gap: 8, marginBottom: 18 }}>
        {[30, 60, 90, 120].map((value) => <Text key={value} onPress={() => { setRunning(false); setSeconds(value); }} style={{ color: colors.muted, padding: 10, backgroundColor: colors.card, borderRadius: 10 }}>+{value}s</Text>)}
      </View>
      <Button title={running ? 'Pause' : seconds === 0 ? 'Recommencer' : 'Démarrer'} onPress={() => {
        if (seconds === 0) setSeconds(90);
        else setRunning(!running);
      }} />
      <Button title="Réinitialiser" secondary onPress={() => { setRunning(false); setSeconds(90); }} />
    </Screen>
  );
}
