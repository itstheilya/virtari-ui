/* A typical screen set: forms, a list, navigation and overlays. Measured by scripts/measure-bundle.mjs. */
import { registerRootComponent } from "expo";
import { VirtariProvider } from "@virtari-packages/native-core";
import { Avatar } from "@virtari-packages/native-avatar";
import { Badge } from "@virtari-packages/native-badge";
import { BottomNav } from "@virtari-packages/native-bottom-nav";
import { Button } from "@virtari-packages/native-button";
import { Card } from "@virtari-packages/native-card";
import { Checkbox } from "@virtari-packages/native-checkbox";
import { Dialog } from "@virtari-packages/native-dialog";
import { Drawer } from "@virtari-packages/native-drawer";
import { DropdownMenu } from "@virtari-packages/native-dropdown-menu";
import { Header } from "@virtari-packages/native-header";
import { Icon } from "@virtari-packages/native-icons";
import { Input } from "@virtari-packages/native-input";
import { Select } from "@virtari-packages/native-select";
import { Switch } from "@virtari-packages/native-switch";
import { Tabs } from "@virtari-packages/native-tabs";
import { Heading, Text } from "@virtari-packages/native-text";
import { Toaster } from "@virtari-packages/native-toast";

const used = [Avatar, Badge, BottomNav, Button, Card, Checkbox, Dialog, Drawer, DropdownMenu, Header, Icon, Input, Select, Switch, Tabs, Heading, Text, Toaster];

registerRootComponent(() => (
  <VirtariProvider>
    <Button onPress={() => {}}>{String(used.length)}</Button>
  </VirtariProvider>
));
