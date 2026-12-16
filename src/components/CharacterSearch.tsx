import { useState, type FormEvent } from 'react';
import catalog from './catalog.module.css';
import ui from '../styles/ui.module.css';

type CharacterSearchProps = {
  value: string;
  onSubmitSearch: (nextSearch: string) => void;
};

export function CharacterSearch({ value, onSubmitSearch }: CharacterSearchProps) {
  return <CharacterSearchForm key={value} initialValue={value} onSubmitSearch={onSubmitSearch} />;
}

type CharacterSearchFormProps = {
  initialValue: string;
  onSubmitSearch: (nextSearch: string) => void;
};

function CharacterSearchForm({ initialValue, onSubmitSearch }: CharacterSearchFormProps) {
  const [draft, setDraft] = useState(initialValue);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmitSearch(draft);
  }

  return (
    <search className={catalog.searchForm}>
      <form className={catalog.searchFields} onSubmit={handleSubmit}>
        <label className="visually-hidden" htmlFor="character-search">
          Search characters
        </label>
        <input
          id="character-search"
          className={ui.input}
          type="search"
          name="search"
          placeholder="Search by name"
          value={draft}
          onChange={(event) => {
            setDraft(event.target.value);
          }}
        />
        <button className={ui.button} type="submit">
          Search
        </button>
      </form>
    </search>
  );
}
