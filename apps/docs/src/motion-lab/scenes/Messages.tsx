import { useState } from "react";
import { Avatar } from "@virtari-packages/react-avatar";
import { Badge } from "@virtari-packages/react-badge";
import { BottomNav, BottomNavItem } from "@virtari-packages/react-bottom-nav";
import { Button } from "@virtari-packages/react-button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@virtari-packages/react-dropdown-menu";
import { IconArchive, IconBellOff, IconDots, IconMessageCircle, IconPhone, IconPin, IconSettings, IconTrash, IconUsers } from "@virtari-packages/react-icons";
import { toast } from "@virtari-packages/react-toast";
import { Scene } from "./Scene";

const CHATS = [
  ["Mina Rad", "The venue said yes. Saturday is ours.", "9:41", 2],
  ["Studio team", "Jonas: pushed the new cover, have a look", "9:20", 5],
  ["Dara Okafor", "Can you send the invoice again?", "8:52", 0],
  ["Lea Fontaine", "Running ten minutes late, sorry", "Yesterday", 0],
  ["Family", "Dad: photos from the lake are up", "Yesterday", 1],
  ["Tomas Berg", "Great, see you at the station", "Monday", 0],
  ["Book club", "Next month: The Remains of the Day", "Monday", 0],
  ["Ines Castro", "Thank you for the flowers", "Sunday", 0],
  ["Landlord", "The plumber comes on Friday at ten", "Sunday", 0],
] as const;
const PLACES = [["Chats", IconMessageCircle], ["Calls", IconPhone], ["People", IconUsers], ["Settings", IconSettings]] as const;
const initials = (name: string) => name.split(" ").map((part) => part[0]).join("").slice(0, 2);

/** An inbox that scrolls under a glass bar, with a menu on every row. */
export function Messages() {
  const [place, setPlace] = useState("Chats");
  const [gone, setGone] = useState<string[]>([]);
  const archive = (name: string) => {
    setGone((now) => [...now, name]);
    toast.undo(`${name} archived`, "You can find it in the archive.", () => setGone((now) => now.filter((other) => other !== name)));
  };
  return (
    <Scene title="Inbox" hint="Scroll the list under the bar, or open a row's menu." layout="flip">
      <div className="lab-inbox">
        <ul className="lab-inbox__list" tabIndex={0} aria-label="Conversations">
          {CHATS.filter(([name]) => !gone.includes(name)).map(([name, last, time, unread]) => (
            <li key={name}>
              <Avatar fallback={initials(name)} alt={name} />
              <div className="lab-inbox__text"><strong>{name}</strong><span>{last}</span></div>
              <div className="lab-inbox__meta"><span>{time}</span>{unread > 0 && <Badge variant="solid">{unread}</Badge>}</div>
              <DropdownMenu>
                <DropdownMenuTrigger asChild><Button size="lg" variant="ghost" color="contrast" iconOnly aria-label={`More for ${name}`}><IconDots size={20} aria-hidden /></Button></DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem><IconPin size={18} />Pin to top</DropdownMenuItem>
                  <DropdownMenuItem><IconBellOff size={18} />Mute</DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => archive(name)}><IconArchive size={18} />Archive</DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem><IconTrash size={18} />Delete chat</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </li>
          ))}
        </ul>
        <BottomNav className="lab-inbox__nav" position="static" variant="floating" aria-label="Messages">
          {PLACES.map(([name, Icon]) => (
            <BottomNavItem key={name} href={`#${name}`} icon={<Icon size={22} />} label={name} active={place === name} onClick={(event) => { event.preventDefault(); setPlace(name); }} />
          ))}
        </BottomNav>
      </div>
    </Scene>
  );
}
