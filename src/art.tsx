import { Image, type ImageStyle } from 'react-native';
const art = {
  family: require('../assets/family-art.jpg'),
  notebook: require('../assets/notebook-art.jpg'),
  mascot: require('../assets/mascot-art.jpg'),
};
export function Art({ name, style }: { name: keyof typeof art; style: ImageStyle }) {
  return <Image accessible={false} source={art[name]} style={style} />;
}
