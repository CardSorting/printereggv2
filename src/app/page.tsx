'use client';

import { useUser } from "@stackframe/stack";
import LandingScreen from '@/components/LandingScreen';
import Dashboard from '@/components/Dashboard';

export default function Home() {
  const user = useUser();

  if (!user) {
    return <LandingScreen />;
  }

  return <Dashboard />;
}
