import { StyleSheet, View } from "react-native";
import { render, screen } from "@virtari-packages/native-test";
import { CornerInside, useCorner, useItemCorner, useRowCorner } from "../src";

function Part({ id, own }: { id: string; own: number }) {
  return <View testID={id} style={{ borderRadius: useCorner(own) }} />;
}
const corner = (id: string) => StyleSheet.flatten(screen.getByTestId(id).props.style).borderRadius;

test("a part keeps its role by itself and is never rounder than the surface around it allows", async () => {
  await render(
    <>
      <Part id="alone" own={20} />
      <CornerInside outer={24} gap={17}>
        <Part id="card" own={24} />
        <Part id="small" own={4} />
        <View><Part id="wrapped" own={9999} /></View>
        <CornerInside outer={7} gap={2}><Part id="deep" own={24} /></CornerInside>
      </CornerInside>
      <CornerInside outer={20} gap={40}><Part id="far" own={20} /></CornerInside>
    </>,
  );
  expect(["alone", "card", "small", "wrapped", "deep", "far"].map(corner)).toEqual([20, 7, 4, 7, 5, 4]);
});

test("an item that fills a list takes the corner of the surface around it less the gap", async () => {
  const Item = ({ id }: { id: string }) => <View testID={id} style={{ borderRadius: useItemCorner(6, 8) }} />;
  await render(
    <>
      <Item id="plain" />
      <CornerInside outer={28} gap={16}><Item id="sheet" /></CornerInside>
      <CornerInside outer={8} gap={16}><Item id="small" /></CornerInside>
    </>,
  );
  expect(["plain", "sheet", "small"].map(corner)).toEqual([8, 22, 4]);
});

test("a row keeps its own shape and is never squarer than its surface leaves it", async () => {
  const Row = ({ id, own }: { id: string; own: number }) => <View testID={id} style={{ borderRadius: useRowCorner(own) }} />;
  await render(
    <>
      <Row id="free" own={8} />
      <CornerInside outer={20} gap={8}><Row id="soft" own={8} /><Row id="capsule" own={9999} /></CornerInside>
    </>,
  );
  expect(["free", "soft", "capsule"].map(corner)).toEqual([8, 12, 9999]);
});
