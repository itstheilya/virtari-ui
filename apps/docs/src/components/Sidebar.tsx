import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { Drawer, DrawerContent, DrawerHeader, DrawerBody, DrawerTitle, DrawerDescription, DrawerClose } from "@virtari-packages/react-drawer";
import { Button } from "@virtari-packages/react-button";
import { IconX } from "@virtari-packages/react-icons";
import { NAV_ITEMS } from "./navigation";

type NavigationProps = {
  activePage: string;
  hrefFor: (page: string) => string;
};

/** Every page in one flat, readable list. The desktop rail and the mobile drawer share it. */
function NavigationTree({ activePage, hrefFor, onFollow }: NavigationProps & { onFollow?: () => void }) {
  const { t } = useTranslation();
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    /* Bring the current page into the rail without moving the document. */
    const rail = ref.current?.closest<HTMLElement>("[data-nav-scroll]");
    const link = ref.current?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!rail || !link) return;
    const box = rail.getBoundingClientRect();
    const item = link.getBoundingClientRect();
    if (item.top < box.top + 40 || item.bottom > box.bottom - 40) rail.scrollTop += item.top - box.top - box.height / 3;
  }, [activePage]);
  return (
    <nav ref={ref} className="docs-tree" aria-label={t("sidebar.ariaDocs")}>
      {NAV_ITEMS.map(group => (
        <section key={group.groupKey}>
          <h2>{t(group.groupKey)}</h2>
          <ul>{group.items.map(path => (
            <li key={path}><a href={hrefFor(path)} aria-current={path === activePage ? "page" : undefined} onClick={onFollow}>{t(`nav:${path}`, { defaultValue: path })}</a></li>
          ))}</ul>
        </section>
      ))}
    </nav>
  );
}

export function Sidebar(props: NavigationProps) {
  return <aside className="docs-rail" data-nav-scroll><NavigationTree {...props} /></aside>;
}

export function MobileSidebar({ open, onOpenChange, ...props }: NavigationProps & { open: boolean; onOpenChange: (open: boolean) => void }) {
  const { t } = useTranslation();
  return <Drawer direction="left" open={open} onOpenChange={onOpenChange} sizeMode="fixed" size="min(21rem, 90vw)">
    {/* The menu button lives in the header; without this, closing leaves focus on the page body. */}
    <DrawerContent className="docs-sidebar-drawer" onCloseAutoFocus={event => { event.preventDefault(); document.querySelector<HTMLElement>(".site-menu")?.focus({ preventScroll: true }); }}>
      <DrawerHeader>
        <DrawerTitle>{t("brand.wordmark")}</DrawerTitle>
        <DrawerDescription>{t("sidebar.mobileDescription")}</DrawerDescription>
        <DrawerClose asChild><Button className="docs-mobile-close" variant="ghost" color="contrast" size="xl" aria-label={t("sidebar.close")}><IconX size={18}/></Button></DrawerClose>
      </DrawerHeader>
      <DrawerBody data-nav-scroll><NavigationTree {...props} onFollow={() => onOpenChange(false)} /></DrawerBody>
    </DrawerContent>
  </Drawer>;
}
