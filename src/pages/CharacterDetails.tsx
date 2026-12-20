import { useParams } from 'react-router';

export function CharacterDetails() {
  const { characterId } = useParams<{ characterId: string }>();
  return (
    <div>
      <h1>Character details</h1>
      <p>ID: {characterId}</p>
    </div>
  );
}
