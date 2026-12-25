import { Logo } from "../components/branding/Logo";
import { useSite } from "./useSite";
import licenseUrl from "../../../../LICENSE?url";
import noticesUrl from "../../../../THIRD_PARTY_NOTICES.md?url";

export function SiteFooter() {
  const { say, href } = useSite();
  const columns: [string, [string, string][]][] = [
    [say("Start", "شروع"), [["installation", say("Install", "نصب")], ["introduction", say("Introduction", "معرفی")], ["guidelines", say("Guidelines", "راهنمای طراحی")]]],
    [say("Foundations", "پایه‌ها"), [["colors", say("Colors", "رنگ‌ها")], ["typography", say("Typography", "تایپوگرافی")], ["icons", say("Icons", "آیکون‌ها")]]],
    [say("Tools", "ابزارها"), [["color-generator", say("Color generator", "سازندهٔ رنگ")], ["gray-shade-maker", say("Gray shade maker", "سازندهٔ خاکستری")], ["ai-integration", say("AI tools", "ابزار هوش مصنوعی")]]],
  ];
  return (
    <footer className="site-footer">
      <div className="site-wrap">
        <div className="footer-brand"><Logo height={36} title="Virtari" /><p><a href={licenseUrl}>{say("Open source under the MIT license", "متن‌باز با مجوز MIT")}</a>. <a href="https://github.com/itstheilya/virtari-ui">GitHub</a></p><p>{say("Icons: Tabler Icons (MIT).", "آیکون‌ها: Tabler Icons با مجوز MIT.")} <a href={noticesUrl}>{say("Third-party licenses", "مجوزهای دیگران")}</a></p></div>
        {columns.map(([title, links]) => <nav key={title} aria-label={title}><h2>{title}</h2><ul>{links.map(([page, name]) => <li key={page}><a href={href(page)}>{name}</a></li>)}</ul></nav>)}
      </div>
    </footer>
  );
}
