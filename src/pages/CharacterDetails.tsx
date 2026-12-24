import { useLoaderData, useLocation, useNavigate } from 'react-router';
import type { characterLoader } from '../router/loaders';

import { CharacterDetailMeta } from './CharacterDetailMeta';

export function CharacterDetails() {
  const character = useLoaderData<typeof characterLoader>();
  const navigate = useNavigate();
  const currentLocation = useLocation();
  const handleClose = () => {
    navigate({
      pathname: '/',
      search: currentLocation.search,
    });
  };
  return (
    <article>
      <header>
        <h2>{character.name}</h2>
        <button type="button" onClick={handleClose}>
          Close
        </button>
      </header>

      <CharacterDetailMeta character={character} />

      <img src={character.image} alt={character.name} />
    </article>
  );
}
