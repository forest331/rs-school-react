import type { CharacterDetail } from '../api/characters';

interface CharacterDetailMetaProps {
  character: CharacterDetail;
}

export function CharacterDetailMeta({ character }: CharacterDetailMetaProps) {
  const { status, species, gender, origin, location, episode } = character;
  return (
    <dl>
      <div>
        <dt>Status</dt>
        <dd>{status}</dd>
      </div>
      <div>
        <dt>Species</dt>
        <dd>{species}</dd>
      </div>
      <div>
        <dt>Gender</dt>
        <dd>{gender}</dd>
      </div>
      <div>
        <dt>Origin</dt>
        <dd>{origin.name}</dd>
      </div>
      <div>
        <dt>Location</dt>
        <dd>{location.name}</dd>
      </div>
      <div>
        <dt>Episodes</dt>
        <dd>{episode.length}</dd>
      </div>
    </dl>
  );
}
