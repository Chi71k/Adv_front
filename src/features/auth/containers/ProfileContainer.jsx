import { useAuth } from '../hooks/useAuth';
import { ProfileCard } from '../components/ProfileCard';

export default function ProfileContainer() {
  const { user } = useAuth();
  return <ProfileCard user={user} />;
}
