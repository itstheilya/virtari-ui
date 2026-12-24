import { useState } from "react";
import { TextInput, View } from "react-native";
import { useTheme } from "@virtari-packages/native-core";
import { Button } from "@virtari-packages/native-button";
import {
  Drawer, DrawerBody, DrawerClose, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle, DrawerTrigger,
  type DrawerDirection, type DrawerProps,
} from "@virtari-packages/native-drawer";
import { FieldFrame } from "@virtari-packages/native-primitives";
import { Text } from "@virtari-packages/native-text";
import { Demo, DemoRow } from "../Demo";

const ORDERS = Array.from({ length: 24 }, (_, i) => ({ id: 4120 - i, name: ["Oak desk", "Linen lamp", "Wool rug", "Walnut shelf"][i % 4]!, price: `€${120 + ((i * 37) % 260)}` }));

function Orders() {
  const theme = useTheme();
  return ORDERS.map(({ id, name, price }) => (
    <View key={id} style={{ flexDirection: "row", justifyContent: "space-between", paddingVertical: theme.space[3], borderBottomWidth: 1, borderBottomColor: theme.color.borderMuted }}>
      <View><Text weight="medium">{name}</Text><Text size="2" tone="muted">{`Order ${id}`}</Text></View>
      <Text>{price}</Text>
    </View>
  ));
}

function Note() {
  const theme = useTheme();
  const [focused, setFocused] = useState(false);
  return (
    <FieldFrame focused={focused}>
      <TextInput accessibilityLabel="Discount code" placeholder="Discount code" placeholderTextColor={theme.color.textPlaceholder} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} style={[theme.type("base"), { flex: 1, color: theme.color.text, lineHeight: undefined }]} />
    </FieldFrame>
  );
}

function Example({ label, title = label, ...props }: DrawerProps & { label: string; title?: string }) {
  return (
    <Drawer {...props}>
      <DrawerTrigger asChild><Button size="sm" variant="soft">{label}</Button></DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>{title}</DrawerTitle>
          <DrawerDescription>Drag it back to its edge, or tap outside.</DrawerDescription>
        </DrawerHeader>
        <DrawerBody><Text>Changes are saved as you make them.</Text></DrawerBody>
        <DrawerFooter><DrawerClose asChild><Button>Done</Button></DrawerClose></DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}

const SIDES: DrawerDirection[] = ["bottom", "top", "left", "right"];

export function DrawerPage() {
  const [playing, setPlaying] = useState(false);
  const [snap, setSnap] = useState(0.5);
  return (
    <>
      <Demo title="Checkout" description="Bottom is the default. It hugs its content and stays above the keyboard.">
        <Drawer>
          <DrawerTrigger asChild><Button>Review order</Button></DrawerTrigger>
          <DrawerContent>
            <DrawerHeader>
              <DrawerTitle>Review your order</DrawerTitle>
              <DrawerDescription>Two items, delivered on Friday.</DrawerDescription>
            </DrawerHeader>
            <DrawerBody contentContainerStyle={{ gap: 16 }}>
              <View style={{ flexDirection: "row", justifyContent: "space-between" }}><Text>Oak desk</Text><Text>€320</Text></View>
              <View style={{ flexDirection: "row", justifyContent: "space-between" }}><Text>Linen lamp</Text><Text>€85</Text></View>
              <Note />
            </DrawerBody>
            <DrawerFooter>
              <DrawerClose asChild><Button variant="ghost" color="contrast">Keep shopping</Button></DrawerClose>
              <DrawerClose asChild><Button>Pay €405</Button></DrawerClose>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      </Demo>
      <Demo title="Snap points" description="Pull it up, then keep pulling to scroll. The footer stays in view at every height.">
        <Drawer snapPoints={[0.5, 1]} activeSnapPoint={snap} onActiveSnapPointChange={setSnap}>
          <DrawerTrigger asChild><Button>Recent orders</Button></DrawerTrigger>
          <DrawerContent>
            <DrawerHeader><DrawerTitle>Recent orders</DrawerTitle></DrawerHeader>
            <DrawerBody><Orders /></DrawerBody>
            <DrawerFooter><DrawerClose asChild><Button>Done</Button></DrawerClose></DrawerFooter>
          </DrawerContent>
        </Drawer>
        <Text size="2" tone="muted">{`Resting at ${snap}`}</Text>
      </Demo>
      <Demo title="Now playing" description="Not modal, so the page behind stays usable.">
        <Button variant="outline" onPress={() => setPlaying(!playing)}>{playing ? "Stop" : "Play"}</Button>
        <Drawer open={playing} onOpenChange={setPlaying} modal={false} dismissible={false} snapPoints={[96, 0.6]} defaultSnapPoint={96}>
          <DrawerContent>
            <DrawerHeader><DrawerTitle>Slow mornings</DrawerTitle><DrawerDescription>Episode 12</DrawerDescription></DrawerHeader>
            <DrawerBody><Text>A talk about work that needs quiet, and how teams protect it.</Text></DrawerBody>
          </DrawerContent>
        </Drawer>
      </Demo>
      <Demo title="Sides" description="Left and right swap in right-to-left.">
        <DemoRow>{SIDES.map((side) => <Example key={side} label={side} title={`From the ${side}`} direction={side} />)}</DemoRow>
      </Demo>
      <Demo title="Sizes">
        <DemoRow>
          <Example label="Full" sizeMode="full" />
          <Example label="Fixed" sizeMode="fixed" size={420} />
          <Example label="Floating" offset={12} />
          <Example label="Floating side" direction="right" offset={12} />
        </DemoRow>
      </Demo>
      <Demo title="Handles">
        <DemoRow>
          <Example label="Outside" indicator="outside" />
          <Example label="Progress" indicator="progress" />
          <Example label="Hidden" indicator="hidden" />
          <Example label="Handle only" dragHandleOnly />
          <Example label="Must answer" dismissible={false} />
        </DemoRow>
      </Demo>
    </>
  );
}
