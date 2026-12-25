import { memo, useId, useMemo, useState } from "react";
import { Avatar } from "@virtari-packages/react-avatar";
import { Badge } from "@virtari-packages/react-badge";
import { BottomNav, BottomNavFab, BottomNavItem } from "@virtari-packages/react-bottom-nav";
import { Button } from "@virtari-packages/react-button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@virtari-packages/react-card";
import { CheckboxField } from "@virtari-packages/react-checkbox";
import { Input } from "@virtari-packages/react-input";
import { Label } from "@virtari-packages/react-label";
import { Nav, NavItem, NavList } from "@virtari-packages/react-nav";
import { Progress } from "@virtari-packages/react-progress";
import { SegmentedControl, SegmentedControlItem } from "@virtari-packages/react-segmented-control";
import { Slider } from "@virtari-packages/react-slider";
import { Switch } from "@virtari-packages/react-switch";
import { IconBell, IconBookmark, IconHome, IconMessageCircle, IconPlus, IconSearch, IconTicket, IconUser } from "@virtari-packages/react-icons";

const PACK: [id: string, en: string, fa: string][] = [
  ["passport", "Passport and tickets", "گذرنامه و بلیت‌ها"],
  ["charger", "Charger and adapter", "شارژر و مبدل"],
  ["book", "A book for the night", "کتابی برای شب"],
  ["breakfast", "Something for breakfast", "چیزی برای صبحانه"],
];
const PEOPLE: [initials: string, en: string, fa: string, going: boolean][] = [
  ["MK", "Mina Karimi", "مینا کریمی", true],
  ["LO", "Leo Ortega", "لئو اورتگا", false],
];
const NIGHTS = 3;
const stop = (event: { preventDefault: () => void }) => event.preventDefault();

export function useStageState() {
  const [tab, setTab] = useState("plan");
  const [place, setPlace] = useState("#trips");
  const [packed, setPacked] = useState(["passport"]);
  const [boarded, setBoarded] = useState(false);
  const [budget, setBudget] = useState(1240);
  const [unit, setUnit] = useState("trip");
  const [split, setSplit] = useState(true);
  const [live, setLive] = useState(false);
  const [email, setEmail] = useState("");
  return useMemo(() => ({ tab, setTab, place, setPlace, packed, setPacked, boarded, setBoarded, budget, setBudget, unit, setUnit, split, setSplit, live, setLive, email, setEmail }),
    [tab, place, packed, boarded, budget, unit, split, live, email]);
}
export type StageState = ReturnType<typeof useStageState>;

/** One small travel app. A phone screen when its frame is narrow, a sidebar app when it is wide.
 *  It knows nothing about surface modes: the frame around it sets them. What was typed or checked lives
 *  outside it, so the same app can stand in two modes at once while one is pulled over the other. */
export const StageApp = memo(function StageApp({ persian, state }: { persian: boolean; state: StageState }) {
  const id = useId();
  const t = (en: string, fa: string) => (persian ? fa : en);
  const number = (value: number) => value.toLocaleString(persian ? "fa-IR" : "en-US");
  const { tab, setTab, place, setPlace, packed, setPacked, boarded, setBoarded, budget, setBudget, unit, setUnit, split, setSplit, live, setLive, email, setEmail } = state;
  const go = (href: string) => (event: { preventDefault: () => void }) => { event.preventDefault(); setPlace(href); };
  const shown = unit === "trip" ? budget : Math.round(budget / NIGHTS);
  return (
    <div className="app" data-tab={tab}>
      <aside className="app-side">
        <div className="app-me"><Avatar size="sm" fallback="SA" colorKey="sa" /><div><strong>{t("Sara Amini", "سارا امینی")}</strong><span>{t("Personal", "شخصی")}</span></div></div>
        <Nav aria-label={t("Sections", "بخش‌ها")} orientation="vertical" variant="filled" currentPath={place}>
          <NavList>
            <NavItem href="#trips" icon={<IconHome size={18} />} label={t("Trips", "سفرها")} onClick={go("#trips")} />
            <NavItem href="#tickets" icon={<IconTicket size={18} />} label={t("Tickets", "بلیت‌ها")} onClick={go("#tickets")} />
            <NavItem href="#saved" icon={<IconBookmark size={18} />} label={t("Saved", "ذخیره‌ها")} onClick={go("#saved")} />
            <NavItem href="#messages" icon={<IconMessageCircle size={18} />} label={t("Messages", "پیام‌ها")} onClick={go("#messages")} />
          </NavList>
        </Nav>
      </aside>
      <div className="app-main">
        <header className="app-top">
          <div><h3>{t("Lisbon", "لیسبون")}</h3><p>{t("12 to 15 March, 2 travellers", "۲۱ تا ۲۴ اسفند، ۲ مسافر")}</p></div>
          <Button variant="ghost" color="contrast" aria-label={t("Notifications", "اعلان‌ها")}><IconBell size={20} /></Button>
          <Avatar className="app-face" size="sm" fallback="SA" colorKey="sa" />
        </header>
        <SegmentedControl className="app-tabs" fullWidth value={tab} onValueChange={setTab} aria-label={t("View", "نما")}>
          <SegmentedControlItem value="plan">{t("Plan", "برنامه")}</SegmentedControlItem>
          <SegmentedControlItem value="budget">{t("Budget", "بودجه")}</SegmentedControlItem>
          <SegmentedControlItem value="people">{t("People", "همراهان")}</SegmentedControlItem>
        </SegmentedControl>
        <div className="app-panels">
          <div className="app-panel" data-panel="plan">
            <Card>
              <CardHeader>
                <div className="app-row"><CardTitle>{t("Night train to Lisbon", "قطار شبانه به لیسبون")}</CardTitle><Badge color={boarded ? "primary" : "success"}>{boarded ? t("Checked in", "پذیرش شد") : t("On time", "به‌موقع")}</Badge></div>
                <CardDescription>{t("Platform 4, coach 12, bed 31", "سکوی ۴، واگن ۱۲، تخت ۳۱")}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="app-route"><span><b>{t("21:40", "۲۱:۴۰")}</b>{t("Madrid", "مادرید")}</span><Progress value={boarded ? 100 : 35} size="sm" aria-label={t("Time until boarding", "زمان تا سوار شدن")} /><span><b>{t("07:30", "۰۷:۳۰")}</b>{t("Lisbon", "لیسبون")}</span></div>
                <Button fullWidth variant={boarded ? "soft" : "solid"} onClick={() => setBoarded(now => !now)}>{boarded ? t("Undo check-in", "لغو پذیرش") : t("Check in", "پذیرش")}</Button>
              </CardContent>
            </Card>
            <Card>
              <CardHeader><div className="app-row"><CardTitle>{t("To pack", "برای بستن")}</CardTitle><Badge variant="soft" color="neutral">{number(packed.length)} / {number(PACK.length)}</Badge></div></CardHeader>
              <CardContent>
                <ul className="app-list">{PACK.map(([key, en, fa]) => (
                  <li key={key}><CheckboxField label={t(en, fa)} checked={packed.includes(key)} onCheckedChange={on => setPacked(now => (on ? [...now, key] : now.filter(item => item !== key)))} /></li>
                ))}</ul>
              </CardContent>
            </Card>
          </div>
          <div className="app-panel" data-panel="budget">
            <Card>
              <CardHeader>
                <CardDescription>{unit === "trip" ? t("Budget for the trip", "بودجهٔ سفر") : t("Budget per night", "بودجهٔ هر شب")}</CardDescription>
                <p className="app-figure">{t("€", "")}{number(shown)}{t("", " یورو")}</p>
              </CardHeader>
              <CardContent>
                <Slider aria-label={t("Budget", "بودجه")} min={400} max={3000} step={20} value={[budget]} onValueChange={([value]) => setBudget(value)} />
                <SegmentedControl fullWidth size="sm" value={unit} onValueChange={setUnit} aria-label={t("Show budget as", "نمایش بودجه")}>
                  <SegmentedControlItem value="trip">{t("Whole trip", "کل سفر")}</SegmentedControlItem>
                  <SegmentedControlItem value="night">{t("Per night", "هر شب")}</SegmentedControlItem>
                </SegmentedControl>
                <div className="app-row"><Label htmlFor={`${id}-split`}>{t("Split with Mina", "تقسیم با مینا")}</Label><Switch id={`${id}-split`} checked={split} onCheckedChange={setSplit} /></div>
              </CardContent>
            </Card>
          </div>
          <div className="app-panel" data-panel="people">
            <Card>
              <CardHeader><CardTitle>{t("Travelling with", "همسفران")}</CardTitle></CardHeader>
              <CardContent>
                <ul className="app-list">{PEOPLE.map(([initials, en, fa, going]) => (
                  <li key={initials}><span className="app-person"><Avatar size="sm" fallback={initials} colorKey={initials.toLowerCase()} />{t(en, fa)}</span><Badge variant="soft" color={going ? "success" : "neutral"}>{going ? t("Going", "می‌آید") : t("Invited", "دعوت شد")}</Badge></li>
                ))}</ul>
                <form className="app-invite" onSubmit={stop}>
                  <Input type="email" aria-label={t("Invite by email", "دعوت با ایمیل")} placeholder="sara@example.com" value={email} onChange={event => setEmail(event.target.value)} />
                  <Button type="submit" variant="soft">{t("Invite", "دعوت")}</Button>
                </form>
                <div className="app-row"><Label htmlFor={`${id}-live`}>{t("Share live location", "اشتراک موقعیت زنده")}</Label><Switch id={`${id}-live`} checked={live} onCheckedChange={setLive} /></div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
      <BottomNav className="app-dock" position="static" safeArea={false} currentPath={place} aria-label={t("Sections", "بخش‌ها")}>
        <BottomNavItem href="#trips" icon={<IconHome size={22} />} label={t("Trips", "سفرها")} onClick={go("#trips")} />
        <BottomNavItem href="#search" icon={<IconSearch size={22} />} label={t("Search", "جست‌وجو")} onClick={go("#search")} />
        <BottomNavFab icon={<IconPlus size={24} />} label={t("New trip", "سفر تازه")} />
        <BottomNavItem href="#saved" icon={<IconBookmark size={22} />} label={t("Saved", "ذخیره‌ها")} onClick={go("#saved")} />
        <BottomNavItem href="#you" icon={<IconUser size={22} />} label={t("You", "شما")} onClick={go("#you")} />
      </BottomNav>
    </div>
  );
});
