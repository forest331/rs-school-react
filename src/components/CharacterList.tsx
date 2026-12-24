import { Link, useLocation } from 'react-router';
import type { Character } from '../api/characters';

export function CharacterList({ items }: { items: Character[] }) {
  const location = useLocation();

  if (items.length === 0) return <p>No characters found</p>;

  return (
    <ul>
      {items.map((c) => (
        <li key={c.id}>
          <Link to={{ pathname: `/character/${c.id}`, search: location.search }}>
            <h2>{c.name}</h2>
            <span>{c.status}</span>
            <img src={c.image} alt={c.name} loading="lazy" />
            <span>{c.species}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
