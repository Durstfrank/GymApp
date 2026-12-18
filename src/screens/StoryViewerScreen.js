import { useEffect, useState } from 'react';
import { Animated, Image, Pressable, Text, View } from 'react-native';
import { colors } from '../components/ui';

export default function StoryViewerScreen({ route, navigation }) {
  const stories = route.params?.userStories || [];
  const [index, setIndex] = useState(0);
  const [progress] = useState(() => new Animated.Value(0));
  const current = stories[index];

  useEffect(() => {
    if (!current) {
      navigation.goBack();
      return undefined;
    }
    progress.setValue(0);
    const animation = Animated.timing(progress, { toValue: 1, duration: 5000, useNativeDriver: false });
    animation.start(({ finished }) => {
      if (finished) setIndex((value) => value + 1);
    });
    return () => animation.stop();
  }, [current, navigation, progress]);

  if (!current) return null;
  return (
    <View style={{ flex: 1, backgroundColor: '#000' }}>
      <Image source={{ uri: current.media_url }} style={{ width: '100%', height: '100%' }} resizeMode="contain" />
      <View style={{ position: 'absolute', top: 45, left: 12, right: 12, flexDirection: 'row', gap: 4 }}>
        {stories.map((story, position) => (
          <View key={story.id} style={{ flex: 1, height: 3, backgroundColor: '#666', overflow: 'hidden' }}>
            <Animated.View style={{ width: position < index ? '100%' : position === index ? progress.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) : '0%', height: 3, backgroundColor: colors.text }} />
          </View>
        ))}
      </View>
      <Pressable onPress={() => navigation.goBack()} style={{ position: 'absolute', top: 55, right: 16, padding: 8 }}>
        <Text style={{ color: colors.text, fontSize: 24 }}>×</Text>
      </Pressable>
      <Pressable onPress={() => setIndex((value) => Math.max(0, value - 1))} style={{ position: 'absolute', left: 0, top: 100, bottom: 0, width: '40%' }} />
      <Pressable onPress={() => setIndex((value) => value + 1)} style={{ position: 'absolute', right: 0, top: 100, bottom: 0, width: '60%' }} />
    </View>
  );
}
