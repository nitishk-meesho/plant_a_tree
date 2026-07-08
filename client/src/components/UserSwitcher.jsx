import { useUser } from '../context/UserContext';

export default function UserSwitcher() {
  const { userId, setUserId, users } = useUser();
  const current = users.find((u) => u.id === userId);

  return (
    <div className="user-switcher">
      <span className="user-switcher-avatar">{current?.avatar_emoji || '🧑'}</span>
      <select
        className="user-switcher-select"
        value={userId}
        onChange={(e) => setUserId(parseInt(e.target.value, 10))}
        aria-label="Switch sample user"
      >
        {users.map((u) => (
          <option key={u.id} value={u.id}>
            {u.avatar_emoji} {u.name}
          </option>
        ))}
      </select>
    </div>
  );
}
