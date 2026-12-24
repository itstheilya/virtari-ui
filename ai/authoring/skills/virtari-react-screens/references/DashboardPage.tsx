import { useState } from "react";
import "../virtari/styles/index.css";
import { Main, Stack, Cluster, Row, Col } from "../virtari/components/layout";
import { Heading, Text } from "../virtari/components/text";
import { Button } from "../virtari/components/button";
import { Badge } from "../virtari/components/badge";
import { Card, CardContent } from "../virtari/components/card";
import { Input, InputWrapper, InputIcon } from "../virtari/components/input";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "../virtari/components/select";
import { DatePicker } from "../virtari/components/date-picker";
import {
  Sidebar,
  SidebarHeader,
  SidebarBody,
  SidebarFooter,
  SidebarTrigger,
  useSidebarOptional,
} from "../virtari/components/sidebar";
import { Header, HeaderMain, HeaderStart, HeaderEnd } from "../virtari/components/header";
import { Nav, NavList, NavItem } from "../virtari/components/nav";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "../virtari/components/table";
import {
  EmptyState,
  EmptyStateIcon,
  EmptyStateTitle,
  EmptyStateDescription,
  EmptyStateActions,
} from "../virtari/components/empty-state";
import {
  Drawer,
  DrawerTrigger,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerBody,
} from "../virtari/components/drawer";
import { Avatar } from "../virtari/components/avatar";
import {
  Icon,
  IconHome,
  IconShoppingCart,
  IconUsers,
  IconSettings,
  IconSearch,
  IconRefresh,
  IconTrendingUp,
  IconTrendingDown,
  IconInbox,
  IconMenu2,
} from "../virtari/components/icons";
import "./DashboardPage.css";

type OrderStatus = "paid" | "pending" | "refunded" | "failed";

interface Order {
  id: number;
  customer: string;
  date: string;
  total: string;
  status: OrderStatus;
}

const orders: Order[] = [
  { id: 1042, customer: "Ada Lovelace", date: "Dec 21, 2026", total: "$248.00", status: "paid" },
  { id: 1041, customer: "Alan Turing", date: "Dec 21, 2026", total: "$89.50", status: "pending" },
  { id: 1040, customer: "Grace Hopper", date: "Dec 20, 2026", total: "$1,204.00", status: "refunded" },
  { id: 1039, customer: "Linus Torvalds", date: "Dec 19, 2026", total: "$32.00", status: "failed" },
];

const statusColor = {
  paid: "success",
  pending: "warning",
  refunded: "info",
  failed: "danger",
} as const;

const statusLabel = {
  paid: "Paid",
  pending: "Pending",
  refunded: "Refunded",
  failed: "Failed",
} as const;

const stats = [
  { label: "Revenue", value: "$48,290", trend: "12.4%", up: true, good: true },
  { label: "Orders", value: "1,204", trend: "3.1%", up: true, good: true },
  { label: "Customers", value: "892", trend: "1.8%", up: false, good: false },
  { label: "Refund rate", value: "2.3%", trend: "0.4%", up: false, good: true },
];

function MainNav() {
  /* Inside the Sidebar this follows its collapsed state; inside the Drawer there is no Sidebar. */
  const sidebar = useSidebarOptional();
  return (
    <Nav currentPath="/orders" aria-label="Main" collapsed={sidebar?.collapsed ?? false}>
      <NavList>
        <NavItem href="/" label="Overview" icon={<Icon icon={IconHome} />} />
        <NavItem href="/orders" label="Orders" icon={<Icon icon={IconShoppingCart} />} />
        <NavItem href="/customers" label="Customers" icon={<Icon icon={IconUsers} />} />
        <NavItem href="/settings" label="Settings" icon={<Icon icon={IconSettings} />} />
      </NavList>
    </Nav>
  );
}

export function DashboardPage() {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");

  const visible = orders.filter(
    (o) =>
      (status === "all" || o.status === status) &&
      o.customer.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <div className="dashboard">
      <Sidebar size="md" bordered className="dashboard__sidebar">
        <SidebarHeader>
          <Text weight="semibold">Acme Store</Text>
        </SidebarHeader>
        <SidebarBody>
          <MainNav />
        </SidebarBody>
        <SidebarFooter>
          <SidebarTrigger />
        </SidebarFooter>
      </Sidebar>

      <div className="dashboard__main">
        <Header>
          <HeaderMain sticky="always" gutter="md">
            <HeaderStart>
              <Cluster gap="sm" align="center">
                <Drawer direction="left">
                  <DrawerTrigger asChild>
                    <Button
                      variant="ghost"
                      iconOnly
                      aria-label="Open navigation"
                      className="dashboard__menu"
                    >
                      <Icon icon={IconMenu2} size="sm" />
                    </Button>
                  </DrawerTrigger>
                  <DrawerContent>
                    <DrawerHeader>
                      <DrawerTitle>Acme Store</DrawerTitle>
                    </DrawerHeader>
                    <DrawerBody>
                      <MainNav />
                    </DrawerBody>
                  </DrawerContent>
                </Drawer>
                <Heading level={1} size="5">
                  Orders
                </Heading>
              </Cluster>
            </HeaderStart>
            <HeaderEnd>
              <Avatar fallback="AL" size="sm" />
            </HeaderEnd>
          </HeaderMain>
        </Header>

        <Main padding="xs" gutter="md" width="full">
          <Stack gap="lg">
            <Row gap="md">
              {stats.map((s) => (
                <Col key={s.label} span={12} spanSm={6} spanXl={3} className="dashboard__stat">
                  <Card className="dashboard__stat-card">
                    <CardContent>
                      <Stack gap="sm">
                        <Text tone="muted" size="2">
                          {s.label}
                        </Text>
                        <Text size="7" weight="semibold" leading="tight">
                          {s.value}
                        </Text>
                        <Cluster gap="xs" align="center">
                          <Icon
                            icon={s.up ? IconTrendingUp : IconTrendingDown}
                            size="sm"
                            color={s.good ? "success" : "danger"}
                          />
                          <Text as="span" size="2" tone={s.good ? "success" : "danger"}>
                            {s.up ? "Up" : "Down"} {s.trend}
                          </Text>
                          <Text as="span" size="2" tone="muted">
                            vs last month
                          </Text>
                        </Cluster>
                      </Stack>
                    </CardContent>
                  </Card>
                </Col>
              ))}
            </Row>

            <Cluster gap="md" align="center">
              <InputWrapper className="dashboard__search">
                <InputIcon side="start">
                  <Icon icon={IconSearch} size="sm" />
                </InputIcon>
                <Input
                  type="search"
                  aria-label="Search orders"
                  placeholder="Search orders"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </InputWrapper>
              <Select aria-label="Status" value={status} onValueChange={setStatus}>
                <SelectTrigger aria-label="Status">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All statuses</SelectItem>
                  <SelectItem value="paid">Paid</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="refunded">Refunded</SelectItem>
                  <SelectItem value="failed">Failed</SelectItem>
                </SelectContent>
              </Select>
              <DatePicker aria-label="Order date" />
              <Button variant="outline" iconOnly aria-label="Refresh orders">
                <Icon icon={IconRefresh} size="sm" />
              </Button>
            </Cluster>

            {visible.length === 0 ? (
              <EmptyState role="status">
                <EmptyStateIcon>
                  <Icon icon={IconInbox} size="xl" />
                </EmptyStateIcon>
                <EmptyStateTitle>No orders found</EmptyStateTitle>
                <EmptyStateDescription>
                  Try a different search or clear the filters.
                </EmptyStateDescription>
                <EmptyStateActions>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setQuery("");
                      setStatus("all");
                    }}
                  >
                    Clear filters
                  </Button>
                </EmptyStateActions>
              </EmptyState>
            ) : (
              <Table tableProps={{ "aria-label": "Orders" }}>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead numeric>Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {visible.map((o) => (
                    <TableRow key={o.id}>
                      <TableCell>No. {o.id}</TableCell>
                      <TableCell>{o.customer}</TableCell>
                      <TableCell>{o.date}</TableCell>
                      <TableCell>
                        <Badge color={statusColor[o.status]}>{statusLabel[o.status]}</Badge>
                      </TableCell>
                      <TableCell numeric>{o.total}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </Stack>
        </Main>
      </div>
    </div>
  );
}
