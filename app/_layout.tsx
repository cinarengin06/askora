import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Account } from '../src/account';
import { c } from '../src/ui';
import * as SplashScreen from 'expo-splash-screen';

void SplashScreen.preventAutoHideAsync();

export default function Layout() {
  return <Account><StatusBar style="dark" /><Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.background } }} /></Account>;
}
