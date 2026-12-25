import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Input, InputIcon, InputWrapper } from "@virtari-packages/react-input";
import { IconSearch } from "@virtari-packages/react-icons";
import { CATALOG } from "./catalog";
import { SpecimenTile } from "./SpecimenTile";
import { NATIVE_ONLY } from "./platform";
import { useSite } from "./useSite";

export function ComponentsPage() {
  const { t } = useTranslation();
  const { say, href } = useSite();
  const [query, setQuery] = useState("");
  const needle = query.trim().toLocaleLowerCase();
  const groups = CATALOG.map(group => ({
    ...group,
    items: group.items.filter(id => `${id} ${t(`nav:${id}`, { defaultValue: id })} ${t(group.groupKey)}`.toLocaleLowerCase().includes(needle)),
  })).filter(group => group.items.length);
  const nativeOnly = [...NATIVE_ONLY].filter(id => `${id} ${t(`nav:${id}`)} ${t("groups.nativeOnly")}`.toLocaleLowerCase().includes(needle));
  return (
    <main id="main" tabIndex={-1} className="site-wrap gallery">
      <header className="gallery-head">
        <div className="docs-page-title">
          <h1>{say("Components", "کامپوننت‌ها")}</h1>
          <p className="docs-lead">{say("Every one opens with a live preview, its options and its source.", "هر کدام با پیش‌نمایش زنده، گزینه‌ها و کدش باز می‌شود.")}</p>
        </div>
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
      {nativeOnly.length > 0 && (
        <section aria-labelledby="groups.nativeOnly">
          <h2 id="groups.nativeOnly">{t("groups.nativeOnly")}</h2>
          <div className="native-only">{nativeOnly.map(id => (
            <a key={id} href={href(id)}><strong>{t(`nav:${id}`)}</strong><span>{t(`pageMeta:${id}.description`)}</span></a>
          ))}</div>
        </section>
      )}
      {!groups.length && !nativeOnly.length && <p role="status">{say(`No component matches “${query}”.`, `کامپوننتی با «${query}» پیدا نشد.`)}</p>}
    </main>
  );
}
