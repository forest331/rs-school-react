import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';

export function SearchForm() {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlSearch = searchParams.get('search') ?? '';
  const [state, setState] = useState(urlSearch);

  useEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect -- sync input draft with URL on external navigation (Back/Forward); effect is required to keep focus on submit
    setState(urlSearch);
  }, [urlSearch]);

  const handleSubmit = (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = state.trim();
    const newUrlSearch = new URLSearchParams(searchParams);
    if (trimmed) {
      newUrlSearch.set('search', trimmed);
    } else {
      newUrlSearch.delete('search');
    }
    newUrlSearch.set('page', '1');
    setSearchParams(newUrlSearch);
  };

  return (
    <search>
      <form onSubmit={handleSubmit}>
        <input
          type="search"
          aria-label="Search characters"
          placeholder="Search characters"
          value={state}
          onChange={(e) => setState(e.target.value)}
        />
        <button type="submit">Search</button>
      </form>
    </search>
  );
}
