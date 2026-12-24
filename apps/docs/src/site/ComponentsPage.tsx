import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Input, InputIcon, InputWrapper } from "@virtari-packages/react-input";
import { IconSearch } from "@virtari-packages/react-icons";
import { CATALOG } from "./catalog";
import { SpecimenTile } from "./SpecimenTile";
import { useSite } from "./useSite";

export function ComponentsPage() {
  const { t } = useTranslation();
  const { say } = useSite();
  const [query, setQuery] = useState("");
  const needle = query.trim().toLocaleLowerCase();
  const groups = CATALOG.map(group => ({
    ...group,
    items: group.items.filter(id => `${id} ${t(`nav:${id}`, { defaultValue: id })} ${t(group.groupKey)}`.toLocaleLowerCase().includes(needle)),
  })).filter(group => group.items.length);
  return (
    <main id="main" tabIndex={-1} className="site-wrap gallery">
      <header className="gallery-head">
        <h1>{say("Components", "کامپوننت‌ها")}</h1>
        <InputWrapper className="gallery-search">
          <InputIcon><IconSearch size={18} /></InputIcon>
          <Input type="search" size="lg" value={query} onChange={event => setQuery(event.target.value)} aria-label={say("Filter components", "فیلتر کامپوننت‌ها")} placeholder={say("Filter components", "فیلتر کامپوننت‌ها")} />
        </InputWrapper>
      </header>
      {groups.map(group => (
        <section key={group.groupKey} aria-labelledby={group.groupKey}>
          <h2 id={group.groupKey}>{t(group.groupKey)}</h2>
          <div className="wall-grid">{group.items.map(id => <SpecimenTile key={id} id={id} />)}</div>
        </section>
      ))}
      {!groups.length && <p role="status">{say(`No component matches “${query}”.`, `کامپوننتی با «${query}» پیدا نشد.`)}</p>}
    </main>
  );
}
