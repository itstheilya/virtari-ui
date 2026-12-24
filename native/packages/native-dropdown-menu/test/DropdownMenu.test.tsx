import { Button } from "@virtari-packages/native-button";
import { fireEvent, render, screen } from "@virtari-packages/native-test";
import {
  DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuItem, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSub, DropdownMenuSubContent,
  DropdownMenuSubTrigger, DropdownMenuTrigger,
} from "../src";

const trigger = <DropdownMenuTrigger asChild><Button>Actions</Button></DropdownMenuTrigger>;

test("opens from its trigger, runs the action and closes", async () => {
  const onSelect = jest.fn(), onOpenChange = jest.fn();
  await render(
    <DropdownMenu onOpenChange={onOpenChange}>
      {trigger}
      <DropdownMenuContent><DropdownMenuItem onSelect={onSelect}>Rename</DropdownMenuItem></DropdownMenuContent>
    </DropdownMenu>,
  );
  expect(screen.queryByText("Rename")).toBeNull();
  await fireEvent.press(screen.getByRole("button", { name: "Actions", expanded: false }));
  await fireEvent.press(screen.getByRole("menuitem", { name: "Rename" }));
  expect(onSelect).toHaveBeenCalledTimes(1);
  expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
});

test("the page behind an open menu is hidden from screen readers", async () => {
  await render(<DropdownMenu defaultOpen>{trigger}<DropdownMenuContent><DropdownMenuItem>Rename</DropdownMenuItem></DropdownMenuContent></DropdownMenu>);
  expect(screen.queryByRole("button", { name: "Actions" })).toBeNull();
  expect(screen.getByRole("menuitem", { name: "Rename" })).toBeTruthy();
});

test("a disabled item does nothing", async () => {
  const onSelect = jest.fn();
  await render(<DropdownMenu defaultOpen>{trigger}<DropdownMenuContent><DropdownMenuItem disabled onSelect={onSelect}>Archive</DropdownMenuItem></DropdownMenuContent></DropdownMenu>);
  await fireEvent.press(screen.getByRole("menuitem", { disabled: true }));
  expect(onSelect).not.toHaveBeenCalled();
});

test("checkbox and radio items report their state and the next value", async () => {
  const onCheckedChange = jest.fn(), onValueChange = jest.fn(), onOpenChange = jest.fn();
  await render(
    <DropdownMenu defaultOpen onOpenChange={onOpenChange}>
      {trigger}
      <DropdownMenuContent>
        <DropdownMenuCheckboxItem closeOnSelect={false} checked onCheckedChange={onCheckedChange}>Status</DropdownMenuCheckboxItem>
        <DropdownMenuRadioGroup value="name" onValueChange={onValueChange}>
          <DropdownMenuRadioItem closeOnSelect={false} value="name">Name</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="date">Date</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>,
  );
  await fireEvent.press(screen.getByRole("checkbox", { name: "Status", checked: true }));
  expect(onCheckedChange).toHaveBeenCalledWith(false);
  await fireEvent.press(screen.getByRole("radio", { name: "Name", checked: true }));
  expect(onValueChange).not.toHaveBeenCalled();
  expect(onOpenChange).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByRole("radio", { name: "Date", checked: false }));
  expect(onValueChange).toHaveBeenCalledWith("date");
  expect(onOpenChange).toHaveBeenCalledWith(false);
});

test("a submenu unfolds in place and its items work", async () => {
  const onSelect = jest.fn();
  await render(
    <DropdownMenu defaultOpen>
      {trigger}
      <DropdownMenuContent>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>Move to</DropdownMenuSubTrigger>
          <DropdownMenuSubContent><DropdownMenuItem onSelect={onSelect}>Finance</DropdownMenuItem></DropdownMenuSubContent>
        </DropdownMenuSub>
      </DropdownMenuContent>
    </DropdownMenu>,
  );
  expect(screen.queryByText("Finance")).toBeNull();
  await fireEvent.press(screen.getByRole("menuitem", { name: "Move to", expanded: false }));
  await fireEvent.press(screen.getByRole("menuitem", { name: "Finance" }));
  expect(onSelect).toHaveBeenCalled();
});
