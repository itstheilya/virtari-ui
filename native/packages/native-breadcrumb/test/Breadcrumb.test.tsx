import { fireEvent, render, screen } from "@virtari-packages/native-test";
import { Breadcrumb, type BreadcrumbItemData } from "../src";

const items: BreadcrumbItemData[] = [
  { label: "Home", href: "/" }, { label: "Projects", href: "/projects" }, { label: "Website", href: "/projects/web" }, { label: "Drafts" }, { label: "Settings", href: "/x" },
];

test("steps are links, the last one is the current page and cannot be pressed", async () => {
  const onNavigate = jest.fn();
  await render(<Breadcrumb items={items} onNavigate={onNavigate} />);
  expect(screen.getAllByRole("link").map((node) => node.props.accessibilityLabel ?? "")).toHaveLength(3);
  await fireEvent.press(screen.getByRole("link", { name: "Projects" }));
  expect(onNavigate).toHaveBeenCalledWith("/projects");
  expect(screen.getByLabelText("Settings, current page")).toBeTruthy();
  expect(screen.queryByRole("link", { name: "Settings" })).toBeNull();
});

test("a long trail folds its middle into a menu that navigates and closes", async () => {
  const onNavigate = jest.fn();
  await render(<Breadcrumb items={items} maxItems={3} onNavigate={onNavigate} ellipsisLabel="More steps" />);
  expect(screen.queryByText("Website")).toBeNull();
  await fireEvent.press(screen.getByRole("button", { name: "More steps", expanded: false }));
  expect(await screen.findByRole("menuitem", { name: "Drafts", disabled: true })).toBeTruthy();
  await fireEvent.press(screen.getByRole("menuitem", { name: "Website" }));
  expect(onNavigate).toHaveBeenCalledWith("/projects/web");
});

test("the current page always stays, whatever the numbers say", async () => {
  await render(<Breadcrumb items={items} maxItems={2} itemsBeforeCollapse={0} itemsAfterCollapse={0} />);
  expect(screen.getByText("Settings")).toBeTruthy();
});
